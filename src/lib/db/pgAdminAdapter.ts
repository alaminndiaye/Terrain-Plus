import crypto from 'node:crypto';
import { and, count, eq, gt, gte, ilike, inArray, isNull, lt, lte, ne, or, type SQL } from 'drizzle-orm';
import { getTableColumns } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import { db } from '@/db/index.ts';
import * as schema from '@/db/schema.ts';
import { ensureCloudSqlSeeded } from '@/db/seed.ts';
import { getAppConfig } from '@/lib/config';
import {
  deriveAuthEmail,
  encryptText,
  hashPassword,
  signMockStorageToken,
  verifyPassword,
} from '@/lib/security/crypto';

export type DbRow = Record<string, unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TABLE_MAP: Record<string, PgTable<any>> = {
  profiles: schema.profiles,
  otp_verifications: schema.otpVerifications,
  rate_limits: schema.rateLimits,
  specialties: schema.specialties,
  athlete_profiles: schema.athleteProfiles,
  athlete_medical_records: schema.athleteMedicalRecords,
  athlete_medical_entries: schema.athleteMedicalEntries,
  training_logs: schema.trainingLogs,
  prevention_articles: schema.preventionArticles,
  return_to_sport_plans: schema.returnToSportPlans,
  return_to_sport_steps: schema.returnToSportSteps,
  doctor_profiles: schema.doctorProfiles,
  doctor_evidence: schema.doctorEvidence,
  availability_slots: schema.availabilitySlots,
  cases: schema.cases,
  case_messages: schema.caseMessages,
  case_attachments: schema.caseAttachments,
  appointments: schema.appointments,
  video_sessions: schema.videoSessions,
  doctor_payouts: schema.doctorPayouts,
  referrals: schema.referrals,
  payments: schema.payments,
  reviews: schema.reviews,
  review_reports: schema.reviewReports,
  consents: schema.consents,
  data_requests: schema.dataRequests,
  doctor_forum_topics: schema.doctorForumTopics,
  doctor_forum_posts: schema.doctorForumPosts,
  doctor_forum_reports: schema.doctorForumReports,
  doctor_dm_threads: schema.doctorDmThreads,
  doctor_dm_messages: schema.doctorDmMessages,
  exceptional_access_grants: schema.exceptionalAccessGrants,
  audit_logs: schema.auditLogs,
  notifications: schema.notifications,
  storage_objects: schema.storageObjects,
};

const DATE_ONLY_FIELDS = new Set(['birth_date', 'session_date']);
const PG_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/;

const pendingPasswordsKey = '__TERRAIN_PLUS_PENDING_PASSWORDS__';
function getPendingPasswords(): Map<string, string> {
  const g = globalThis as Record<string, unknown>;
  if (!g[pendingPasswordsKey]) {
    g[pendingPasswordsKey] = new Map<string, string>();
  }
  return g[pendingPasswordsKey] as Map<string, string>;
}

function normalizeRow(tableName: string, row: DbRow): DbRow {
  const out: DbRow = {};
  for (const [k, v] of Object.entries(row)) {
    if (tableName === 'profiles' && k === 'password_hash') {
      continue;
    }
    if (v instanceof Date) {
      out[k] = DATE_ONLY_FIELDS.has(k) ? v.toISOString().slice(0, 10) : v.toISOString();
    } else if (typeof v === 'string' && !DATE_ONLY_FIELDS.has(k) && PG_TIMESTAMP_RE.test(v)) {
      const parsed = new Date(v);
      out[k] = Number.isNaN(parsed.getTime()) ? v : parsed.toISOString();
    } else {
      out[k] = v;
    }
  }
  return out;
}

function filterPayloadToTable(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: PgTable<any>,
  payload: DbRow
): DbRow {
  const cols = getTableColumns(table);
  const out: DbRow = {};
  for (const key of Object.keys(cols)) {
    if (key in payload && payload[key] !== undefined) {
      out[key] = payload[key];
    }
  }
  return out;
}

function defaultConflictKey(table: string): string {
  if (table === 'athlete_profiles' || table === 'doctor_profiles') return 'user_id';
  if (table === 'athlete_medical_records') return 'athlete_id';
  if (table === 'athlete_medical_entries' || table === 'reviews') return 'case_id';
  if (table === 'rate_limits' || table === 'storage_objects') return 'key';
  return 'id';
}

function resolveField(row: DbRow, field: string): unknown {
  if (field in row) return row[field];
  if (field.includes('.')) {
    const parts = field.split('.');
    let cur: unknown = row;
    for (const part of parts) {
      if (cur && typeof cur === 'object' && part in (cur as DbRow)) {
        cur = (cur as DbRow)[part];
      } else {
        return undefined;
      }
    }
    return cur;
  }
  return undefined;
}

async function enrichRows(tableName: string, rawRows: DbRow[]): Promise<DbRow[]> {
  if (rawRows.length === 0) return [];
  const rows = rawRows.map((r) => normalizeRow(tableName, r));

  if (tableName === 'doctor_profiles') {
    const specIds = Array.from(
      new Set(rows.map((r) => r.specialty_id).filter((v): v is string => typeof v === 'string'))
    );
    const userIds = Array.from(
      new Set(rows.map((r) => r.user_id).filter((v): v is string => typeof v === 'string'))
    );

    const [specList, profList] = await Promise.all([
      specIds.length
        ? db.select().from(schema.specialties).where(inArray(schema.specialties.id, specIds))
        : Promise.resolve([]),
      userIds.length
        ? db.select().from(schema.profiles).where(inArray(schema.profiles.id, userIds))
        : Promise.resolve([]),
    ]);

    const specMap = new Map(specList.map((s) => [s.id, normalizeRow('specialties', s as unknown as DbRow)]));
    const profMap = new Map(profList.map((p) => [p.id, normalizeRow('profiles', p as unknown as DbRow)]));

    return rows.map((r) => {
      const prof = (typeof r.user_id === 'string' && profMap.get(r.user_id)) || null;
      return {
        ...r,
        specialties: (typeof r.specialty_id === 'string' && specMap.get(r.specialty_id)) || null,
        profiles: prof,
        'profiles!doctor_profiles_user_id_fkey': prof,
      };
    });
  }

  if (tableName === 'cases') {
    const docIds = Array.from(
      new Set(rows.map((r) => r.doctor_id).filter((v): v is string => typeof v === 'string'))
    );
    const athIds = Array.from(
      new Set(rows.map((r) => r.athlete_id).filter((v): v is string => typeof v === 'string'))
    );

    const [rawDocs, rawAths] = await Promise.all([
      docIds.length
        ? db.select().from(schema.doctorProfiles).where(inArray(schema.doctorProfiles.user_id, docIds))
        : Promise.resolve([]),
      athIds.length
        ? db.select().from(schema.profiles).where(inArray(schema.profiles.id, athIds))
        : Promise.resolve([]),
    ]);

    const enrichedDocs = await enrichRows('doctor_profiles', rawDocs as unknown as DbRow[]);
    const docMap = new Map(enrichedDocs.map((d) => [String(d.user_id), d]));
    const athMap = new Map(
      rawAths.map((a) => [a.id, normalizeRow('profiles', a as unknown as DbRow)])
    );

    return rows.map((r) => {
      const dp = (typeof r.doctor_id === 'string' && docMap.get(r.doctor_id)) || null;
      const ath = (typeof r.athlete_id === 'string' && athMap.get(r.athlete_id)) || null;
      return {
        ...r,
        ...(dp ? { doctor_profiles: dp, 'doctor_profiles!cases_doctor_id_fkey': dp } : {}),
        profiles: ath,
        'profiles!cases_athlete_id_fkey': ath,
      };
    });
  }

  if (tableName === 'appointments') {
    const athIds = Array.from(
      new Set(rows.map((r) => r.athlete_id).filter((v): v is string => typeof v === 'string'))
    );
    const rawAths = athIds.length
      ? await db.select().from(schema.profiles).where(inArray(schema.profiles.id, athIds))
      : [];
    const athMap = new Map(
      rawAths.map((a) => [a.id, normalizeRow('profiles', a as unknown as DbRow)])
    );
    return rows.map((r) => {
      const ath = (typeof r.athlete_id === 'string' && athMap.get(r.athlete_id)) || null;
      return {
        ...r,
        profiles: ath,
        'profiles!appointments_athlete_id_fkey': ath,
      };
    });
  }

  if (tableName === 'return_to_sport_plans') {
    const planIds = rows.map((r) => String(r.id));
    const steps = await db
      .select()
      .from(schema.returnToSportSteps)
      .where(inArray(schema.returnToSportSteps.plan_id, planIds));
    const stepMap = new Map<string, DbRow[]>();
    for (const s of steps) {
      const list = stepMap.get(s.plan_id) || [];
      list.push(normalizeRow('return_to_sport_steps', s as unknown as DbRow));
      stepMap.set(s.plan_id, list);
    }
    return rows.map((r) => ({
      ...r,
      return_to_sport_steps: stepMap.get(String(r.id)) || [],
    }));
  }

  if (tableName === 'return_to_sport_steps') {
    const planIds = Array.from(
      new Set(rows.map((r) => r.plan_id).filter((v): v is string => typeof v === 'string'))
    );
    const plans = planIds.length
      ? await db
          .select()
          .from(schema.returnToSportPlans)
          .where(inArray(schema.returnToSportPlans.id, planIds))
      : [];
    const planMap = new Map(
      plans.map((p) => [p.id, normalizeRow('return_to_sport_plans', p as unknown as DbRow)])
    );
    return rows.map((r) => ({
      ...r,
      return_to_sport_plans: (typeof r.plan_id === 'string' && planMap.get(r.plan_id)) || null,
    }));
  }

  if (tableName === 'review_reports') {
    const revIds = Array.from(
      new Set(rows.map((r) => r.review_id).filter((v): v is string => typeof v === 'string'))
    );
    const revs = revIds.length
      ? await db.select().from(schema.reviews).where(inArray(schema.reviews.id, revIds))
      : [];
    const revMap = new Map(revs.map((rv) => [rv.id, normalizeRow('reviews', rv as unknown as DbRow)]));
    return rows.map((r) => ({
      ...r,
      reviews: (typeof r.review_id === 'string' && revMap.get(r.review_id)) || null,
    }));
  }

  if (tableName === 'doctor_forum_topics' || tableName === 'doctor_forum_posts') {
    const docIds = Array.from(
      new Set(
        rows.map((r) => r.author_doctor_id).filter((v): v is string => typeof v === 'string')
      )
    );
    const specIds = Array.from(
      new Set(rows.map((r) => r.specialty_id).filter((v): v is string => typeof v === 'string'))
    );
    const [rawDocs, specList] = await Promise.all([
      docIds.length
        ? db.select().from(schema.doctorProfiles).where(inArray(schema.doctorProfiles.user_id, docIds))
        : Promise.resolve([]),
      specIds.length
        ? db.select().from(schema.specialties).where(inArray(schema.specialties.id, specIds))
        : Promise.resolve([]),
    ]);
    const enrichedDocs = await enrichRows('doctor_profiles', rawDocs as unknown as DbRow[]);
    const docMap = new Map(enrichedDocs.map((d) => [String(d.user_id), d]));
    const specMap = new Map(specList.map((s) => [s.id, normalizeRow('specialties', s as unknown as DbRow)]));
    return rows.map((r) => ({
      ...r,
      doctor_profiles: (typeof r.author_doctor_id === 'string' && docMap.get(r.author_doctor_id)) || null,
      specialties: (typeof r.specialty_id === 'string' && specMap.get(r.specialty_id)) || null,
    }));
  }

  return rows;
}

interface FilterDescriptor {
  kind: 'eq' | 'neq' | 'in' | 'is' | 'gt' | 'gte' | 'lt' | 'lte' | 'ilike' | 'or';
  col: string;
  val?: unknown;
  vals?: unknown[];
  expr?: string;
}

function formatPgError(err: unknown): { message: string; code?: string } {
  const anyErr = err as { code?: string; message?: string; cause?: { code?: string; message?: string } };
  const code = anyErr?.code || anyErr?.cause?.code;
  if (code === '23505') {
    return { message: 'Un enregistrement identique existe déjà.', code };
  }
  if (code === '23503') {
    return { message: 'Référence liée introuvable.', code };
  }
  return { message: 'Erreur de base de données. Veuillez réessayer.', code };
}

class PgQueryBuilder {
  private tableName: string;
  private mode: 'select' | 'insert' | 'upsert' | 'update' | 'delete' = 'select';
  private payload: DbRow | DbRow[] = {};
  private upsertOnConflict: string | null = null;
  private filters: FilterDescriptor[] = [];
  private innerRelations: string[] = [];
  private selectedColsRaw = '*';
  private requestedRelations = new Set<string>();
  private headOnly = false;
  private wantsCount = false;
  private orders: Array<{ col: string; asc: boolean; nullsFirst: boolean }> = [];
  private maxLimit: number | null = null;
  private expectSingle: 'none' | 'single' | 'maybe' = 'none';

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(cols?: string, opts?: { count?: string; head?: boolean }) {
    if (opts?.count === 'exact') this.wantsCount = true;
    if (opts?.head) this.headOnly = true;
    if (cols !== undefined) {
      this.selectedColsRaw = cols.trim() || '*';
      const innerMatches = cols.matchAll(/([a-zA-Z0-9_]+)(?:![a-zA-Z0-9_]+)?!inner\b/g);
      for (const m of innerMatches) {
        if (m[1]) {
          this.innerRelations.push(m[1]);
          this.requestedRelations.add(m[1]);
        }
      }
      const relMatches = cols.matchAll(
        /\b(specialties|profiles|doctor_profiles|return_to_sport_steps|return_to_sport_plans|reviews)\b/g
      );
      for (const m of relMatches) {
        if (m[1]) this.requestedRelations.add(m[1]);
      }
    }
    return this;
  }

  insert(rows: DbRow | DbRow[]) {
    this.mode = 'insert';
    this.payload = rows;
    return this;
  }

  upsert(rows: DbRow | DbRow[], opts?: { onConflict?: string }) {
    this.mode = 'upsert';
    this.payload = rows;
    this.upsertOnConflict = opts?.onConflict || null;
    return this;
  }

  update(patch: DbRow) {
    this.mode = 'update';
    this.payload = patch;
    return this;
  }

  delete() {
    this.mode = 'delete';
    return this;
  }

  eq(col: string, val: unknown) {
    this.filters.push({ kind: 'eq', col, val });
    return this;
  }

  neq(col: string, val: unknown) {
    this.filters.push({ kind: 'neq', col, val });
    return this;
  }

  in(col: string, vals: unknown[]) {
    this.filters.push({ kind: 'in', col, vals });
    return this;
  }

  is(col: string, val: null | boolean) {
    this.filters.push({ kind: 'is', col, val });
    return this;
  }

  gt(col: string, val: string | number) {
    this.filters.push({ kind: 'gt', col, val });
    return this;
  }

  gte(col: string, val: string | number) {
    this.filters.push({ kind: 'gte', col, val });
    return this;
  }

  lt(col: string, val: string | number) {
    this.filters.push({ kind: 'lt', col, val });
    return this;
  }

  lte(col: string, val: string | number) {
    this.filters.push({ kind: 'lte', col, val });
    return this;
  }

  ilike(col: string, pattern: string) {
    this.filters.push({ kind: 'ilike', col, val: pattern });
    return this;
  }

  or(expr: string) {
    this.filters.push({ kind: 'or', col: '', expr });
    return this;
  }

  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({
      col,
      asc: opts?.ascending !== false,
      nullsFirst: opts?.nullsFirst ?? true,
    });
    return this;
  }

  limit(n: number) {
    this.maxLimit = n;
    return this;
  }

  single() {
    this.expectSingle = 'single';
    return this;
  }

  maybeSingle() {
    this.expectSingle = 'maybe';
    return this;
  }

  private buildSqlWhereAndJsFilters(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    table: PgTable<any>
  ): {
    sqlCondition: SQL | undefined;
    jsPredicates: Array<(row: DbRow) => boolean>;
    impossibleEmpty: boolean;
  } {
    const cols = getTableColumns(table) as Record<string, unknown>;
    const sqlConditions: SQL[] = [];
    const jsPredicates: Array<(row: DbRow) => boolean> = [];
    let impossibleEmpty = false;

    for (const f of this.filters) {
      if (f.kind === 'or' && f.expr) {
        const clauses = f.expr.split(',').map((c) => c.trim()).filter(Boolean);
        const orSql: SQL[] = [];
        let allSql = true;

        for (const clause of clauses) {
          const firstDot = clause.indexOf('.');
          const secondDot = firstDot === -1 ? -1 : clause.indexOf('.', firstDot + 1);
          if (firstDot === -1 || secondDot === -1) {
            allSql = false;
            break;
          }
          const colName = clause.slice(0, firstDot);
          const op = clause.slice(firstDot + 1, secondDot);
          const val = clause.slice(secondDot + 1);
          const column = colName ? cols[colName] : undefined;
          if (!column) {
            allSql = false;
            break;
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const c = column as any;
          if (op === 'eq') orSql.push(eq(c, val));
          else if (op === 'neq') orSql.push(ne(c, val));
          else if (op === 'is' && val === 'null') orSql.push(isNull(c));
          else {
            allSql = false;
            break;
          }
        }

        if (allSql && orSql.length > 0) {
          const combined = or(...orSql);
          if (combined) sqlConditions.push(combined);
        } else {
          jsPredicates.push((r) =>
            clauses.some((clause) => {
              const firstDot = clause.indexOf('.');
              const secondDot = firstDot === -1 ? -1 : clause.indexOf('.', firstDot + 1);
              if (firstDot === -1 || secondDot === -1) return false;
              const col = clause.slice(0, firstDot);
              const op = clause.slice(firstDot + 1, secondDot);
              const val = clause.slice(secondDot + 1);
              if (op === 'eq') return String(resolveField(r, col)) === val;
              if (op === 'neq') return String(resolveField(r, col)) !== val;
              if (op === 'is' && val === 'null') {
                const v = resolveField(r, col);
                return v === null || v === undefined;
              }
              return false;
            })
          );
        }
        continue;
      }

      const column = !f.col.includes('.') ? cols[f.col] : undefined;
      if (column) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const c = column as any;
        switch (f.kind) {
          case 'eq':
            sqlConditions.push(eq(c, f.val));
            continue;
          case 'neq':
            sqlConditions.push(ne(c, f.val));
            continue;
          case 'in': {
            const vals = f.vals || [];
            if (vals.length === 0) {
              impossibleEmpty = true;
            } else {
              sqlConditions.push(inArray(c, vals));
            }
            continue;
          }
          case 'is':
            if (f.val === null) sqlConditions.push(isNull(c));
            else sqlConditions.push(eq(c, f.val));
            continue;
          case 'gt':
            sqlConditions.push(gt(c, f.val));
            continue;
          case 'gte':
            sqlConditions.push(gte(c, f.val));
            continue;
          case 'lt':
            sqlConditions.push(lt(c, f.val));
            continue;
          case 'lte':
            sqlConditions.push(lte(c, f.val));
            continue;
          case 'ilike':
            sqlConditions.push(ilike(c, String(f.val ?? '')));
            continue;
        }
      }

      // Relation-dot or fallback JS filter
      jsPredicates.push((r) => {
        const rv = resolveField(r, f.col);
        switch (f.kind) {
          case 'eq':
            return rv === f.val;
          case 'neq':
            return rv !== f.val;
          case 'in':
            return (f.vals || []).includes(rv);
          case 'is':
            return f.val === null ? rv === null || rv === undefined : rv === f.val;
          case 'gt':
            return String(rv ?? '') > String(f.val ?? '');
          case 'gte':
            return String(rv ?? '') >= String(f.val ?? '');
          case 'lt':
            return rv !== null && rv !== undefined && String(rv) < String(f.val ?? '');
          case 'lte':
            return rv !== null && rv !== undefined && String(rv) <= String(f.val ?? '');
          case 'ilike': {
            const needle = String(f.val ?? '').replace(/%/g, '').toLowerCase();
            return String(rv ?? '').toLowerCase().includes(needle);
          }
          default:
            return true;
        }
      });
    }

    const sqlCondition =
      sqlConditions.length === 0
        ? undefined
        : sqlConditions.length === 1
        ? sqlConditions[0]
        : and(...sqlConditions);

    return { sqlCondition, jsPredicates, impossibleEmpty };
  }

  private async exec(): Promise<{
    data: unknown;
    error: { message: string; code?: string } | null;
    count?: number;
  }> {
    try {
      await ensureCloudSqlSeeded();
    } catch (err) {
      return { data: null, error: formatPgError(err) };
    }

    const table = TABLE_MAP[this.tableName];
    if (!table) {
      return { data: null, error: { message: `Unknown table ${this.tableName}` } };
    }

    const nowIso = new Date().toISOString();

    try {
      if (this.mode === 'insert') {
        const list = Array.isArray(this.payload) ? this.payload : [this.payload];
        const pendingPasswords = getPendingPasswords();

        const valuesToInsert = list.map((raw) => {
          const item = { ...raw };
          if (this.tableName === 'profiles' && typeof item.id === 'string') {
            const pendingHash = pendingPasswords.get(item.id);
            if (pendingHash) {
              item.password_hash = pendingHash;
              pendingPasswords.delete(item.id);
            }
          }
          const cols = getTableColumns(table);
          const withDefaults: DbRow = { ...item };
          if ('id' in cols && !withDefaults.id) withDefaults.id = crypto.randomUUID();
          if ('created_at' in cols && !withDefaults.created_at) withDefaults.created_at = nowIso;
          if ('updated_at' in cols && !withDefaults.updated_at) withDefaults.updated_at = nowIso;
          if ('uploaded_at' in cols && !withDefaults.uploaded_at) withDefaults.uploaded_at = nowIso;
          if ('last_activity_at' in cols && !withDefaults.last_activity_at)
            withDefaults.last_activity_at = nowIso;
          if ('last_message_at' in cols && !withDefaults.last_message_at)
            withDefaults.last_message_at = nowIso;
          return filterPayloadToTable(table, withDefaults);
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const inserted = (await db.insert(table).values(valuesToInsert as any).returning()) as DbRow[];
        const enriched = await enrichRows(this.tableName, inserted);
        if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
          return { data: enriched[0] ?? null, error: null };
        }
        return { data: enriched, error: null };
      }

      if (this.mode === 'upsert') {
        const list = Array.isArray(this.payload) ? this.payload : [this.payload];
        const keyColName = this.upsertOnConflict || defaultConflictKey(this.tableName);
        const cols = getTableColumns(table) as Record<string, unknown>;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const targetCol = (cols[keyColName] || cols.id) as any;

        const outRows: DbRow[] = [];
        for (const item of list) {
          const withDefaults: DbRow = { ...item };
          if ('id' in cols && !withDefaults.id) withDefaults.id = crypto.randomUUID();
          if ('created_at' in cols && !withDefaults.created_at) withDefaults.created_at = nowIso;
          if ('updated_at' in cols && !withDefaults.updated_at) withDefaults.updated_at = nowIso;
          const clean = filterPayloadToTable(table, withDefaults);
          const updateSet: DbRow = { ...clean };
          delete updateSet[keyColName];
          if ('updated_at' in cols) updateSet.updated_at = nowIso;

          const res = (await db
            .insert(table)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .values(clean as any)
            .onConflictDoUpdate({
              target: targetCol,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              set: updateSet as any,
            })
            .returning()) as DbRow[];
          if (res[0]) outRows.push(res[0]);
        }

        const enriched = await enrichRows(this.tableName, outRows);
        if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
          return { data: enriched[0] ?? null, error: null };
        }
        return { data: enriched, error: null };
      }

      const { sqlCondition, jsPredicates, impossibleEmpty } = this.buildSqlWhereAndJsFilters(table);
      if (impossibleEmpty) {
        if (this.headOnly) return { data: null, error: null, count: 0 };
        if (this.expectSingle === 'single') return { data: null, error: { message: 'Not found' } };
        if (this.expectSingle === 'maybe') return { data: null, error: null };
        return { data: [], error: null, ...(this.wantsCount ? { count: 0 } : {}) };
      }

      if (this.mode === 'select' && this.headOnly && this.innerRelations.length === 0 && jsPredicates.length === 0) {
        const countQuery = sqlCondition
          ? db.select({ value: count() }).from(table).where(sqlCondition)
          : db.select({ value: count() }).from(table);
        const countRes = await countQuery;
        return { data: null, error: null, count: Number(countRes[0]?.value ?? 0) };
      }

      const baseQuery = sqlCondition
        ? db.select().from(table).where(sqlCondition)
        : db.select().from(table);
      const fetchedRaw = (await baseQuery) as DbRow[];
      const hasDottedFilter = this.filters.some((f) => f.col.includes('.'));
      const needsEnrichment =
        this.mode !== 'select' ||
        this.selectedColsRaw === '*' ||
        this.requestedRelations.size > 0 ||
        this.innerRelations.length > 0 ||
        hasDottedFilter;
      const enrichedAll = needsEnrichment
        ? await enrichRows(this.tableName, fetchedRaw)
        : fetchedRaw.map((r) => normalizeRow(this.tableName, r));

      const matched = enrichedAll.filter((enriched) => {
        for (const rel of this.innerRelations) {
          if (!enriched[rel]) return false;
        }
        return jsPredicates.every((fn) => fn(enriched));
      });

      if (this.mode === 'update') {
        const cleanPatch = filterPayloadToTable(table, this.payload as DbRow);
        const cols = getTableColumns(table) as Record<string, unknown>;
        if ('updated_at' in cols && !('updated_at' in cleanPatch)) {
          cleanPatch.updated_at = new Date().toISOString();
        }
        if (matched.length === 0 || Object.keys(cleanPatch).length === 0) {
          if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
            return { data: matched[0] ?? null, error: null };
          }
          return { data: matched, error: null };
        }
        const pkColName = defaultConflictKey(this.tableName);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pkCol = (cols[pkColName] || cols.id) as any;
        const matchedKeys = matched.map((r) => r[pkColName]).filter((v) => v !== undefined);

        const updatedRaw = (await db
          .update(table)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .set(cleanPatch as any)
          .where(inArray(pkCol, matchedKeys))
          .returning()) as DbRow[];
        const updatedEnriched = await enrichRows(this.tableName, updatedRaw);
        if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
          return { data: updatedEnriched[0] ?? null, error: null };
        }
        return { data: updatedEnriched, error: null };
      }

      if (this.mode === 'delete') {
        if (matched.length === 0) {
          return { data: [], error: null };
        }
        const cols = getTableColumns(table) as Record<string, unknown>;
        const pkColName = defaultConflictKey(this.tableName);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pkCol = (cols[pkColName] || cols.id) as any;
        const matchedKeys = matched.map((r) => r[pkColName]).filter((v) => v !== undefined);
        await db.delete(table).where(inArray(pkCol, matchedKeys));
        return { data: matched, error: null };
      }

      // SELECT ordering & pagination
      let rows = [...matched];
      for (const ord of [...this.orders].reverse()) {
        rows.sort((a, b) => {
          const av = a[ord.col];
          const bv = b[ord.col];
          const aNull = av === null || av === undefined;
          const bNull = bv === null || bv === undefined;
          if (aNull && bNull) return 0;
          if (aNull) return ord.nullsFirst ? -1 : 1;
          if (bNull) return ord.nullsFirst ? 1 : -1;
          if (typeof av === 'boolean' && typeof bv === 'boolean') {
            const diff = Number(av) - Number(bv);
            return ord.asc ? diff : -diff;
          }
          if (typeof av === 'number' && typeof bv === 'number') {
            return ord.asc ? av - bv : bv - av;
          }
          const cmp = String(av).localeCompare(String(bv));
          return ord.asc ? cmp : -cmp;
        });
      }

      const totalCount = rows.length;
      if (this.maxLimit !== null) rows = rows.slice(0, this.maxLimit);

      if (this.headOnly) {
        return { data: null, error: null, count: totalCount };
      }
      if (this.expectSingle === 'single') {
        if (!rows[0]) return { data: null, error: { message: 'Not found' } };
        return { data: rows[0], error: null };
      }
      if (this.expectSingle === 'maybe') {
        return { data: rows[0] ?? null, error: null };
      }
      return { data: rows, error: null, ...(this.wantsCount ? { count: totalCount } : {}) };
    } catch (err) {
      console.error(`Database operation failed on ${this.tableName}:`, err);
      return { data: null, error: formatPgError(err) };
    }
  }

  then<TResult1 = unknown, TResult2 = never>(
    onfulfilled?:
      | ((value: {
          data: unknown;
          error: { message: string; code?: string } | null;
          count?: number;
        }) => TResult1 | PromiseLike<TResult1>)
      | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    return this.exec().then(onfulfilled, onrejected);
  }
}

export async function writeCloudStorageObject(
  bucket: string,
  storagePath: string,
  buffer: Buffer,
  contentType: string
) {
  const key = `${bucket}:${storagePath}`;
  const nowIso = new Date().toISOString();
  try {
    await db
      .insert(schema.storageObjects)
      .values({
        key,
        bucket,
        storage_path: storagePath,
        content_type: contentType || 'application/octet-stream',
        data_base64: buffer.toString('base64'),
        created_at: nowIso,
      })
      .onConflictDoUpdate({
        target: schema.storageObjects.key,
        set: {
          content_type: contentType || 'application/octet-stream',
          data_base64: buffer.toString('base64'),
        },
      });
  } catch (error) {
    console.error('Database query failed in writeCloudStorageObject:', error);
    throw new Error('Impossible d’enregistrer le fichier.', { cause: error });
  }
}

export async function readCloudStorageObject(
  bucket: string,
  storagePath: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const key = `${bucket}:${storagePath}`;
  try {
    const rows = await db
      .select()
      .from(schema.storageObjects)
      .where(eq(schema.storageObjects.key, key))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      buffer: Buffer.from(row.data_base64, 'base64'),
      contentType: row.content_type,
    };
  } catch (error) {
    console.error('Database query failed in readCloudStorageObject:', error);
    throw new Error('Impossible de lire le fichier.', { cause: error });
  }
}

export async function verifyCloudSqlCredentials(
  email: string,
  password: string
): Promise<DbRow | null> {
  try {
    await ensureCloudSqlSeeded();
    const cleanEmail = email.trim().toLowerCase();

    let rows = await db
      .select()
      .from(schema.profiles)
      .where(eq(schema.profiles.email, cleanEmail))
      .limit(1);

    if (
      rows.length === 0 &&
      cleanEmail.startsWith('sportif_') &&
      cleanEmail.endsWith('@phone.terrainplus.local')
    ) {
      const digits = cleanEmail.slice('sportif_'.length, -'@phone.terrainplus.local'.length);
      rows = await db
        .select()
        .from(schema.profiles)
        .where(eq(schema.profiles.phone, `+${digits}`))
        .limit(1);
    }

    if (rows.length === 0) {
      const allProfiles = await db.select().from(schema.profiles);
      const matched = allProfiles.find((p) => {
        const derived = deriveAuthEmail(String(p.phone || ''), p.email || null);
        return (
          derived.toLowerCase() === cleanEmail ||
          String(p.email || '').toLowerCase() === cleanEmail
        );
      });
      if (matched) rows = [matched];
    }

    const profile = rows[0];
    if (!profile || !profile.password_hash) return null;
    if (!verifyPassword(password, profile.password_hash)) return null;
    return normalizeRow('profiles', profile as unknown as DbRow);
  } catch (error) {
    console.error('Database query failed in verifyCloudSqlCredentials:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export function getPgAdminClient() {
  return {
    from(table: string) {
      return new PgQueryBuilder(table);
    },
    auth: {
      admin: {
        async createUser(args: { email: string; password: string; user_metadata?: DbRow }) {
          const id = crypto.randomUUID();
          getPendingPasswords().set(id, hashPassword(args.password));
          return {
            data: { user: { id, email: args.email, user_metadata: args.user_metadata } },
            error: null,
          };
        },
        async deleteUser(id: string) {
          getPendingPasswords().delete(id);
          try {
            await db.delete(schema.profiles).where(eq(schema.profiles.id, id));
            return { data: {}, error: null };
          } catch (err) {
            return { data: {}, error: formatPgError(err) };
          }
        },
        async updateUserById(id: string, attrs: { password?: string }) {
          try {
            if (attrs.password) {
              await db
                .update(schema.profiles)
                .set({
                  password_hash: hashPassword(attrs.password),
                  updated_at: new Date().toISOString(),
                })
                .where(eq(schema.profiles.id, id));
            }
            return { data: { user: { id } }, error: null };
          } catch (err) {
            return { data: null, error: formatPgError(err) };
          }
        },
        async signOut() {
          return { error: null };
        },
      },
    },
    storage: {
      from(bucket: string) {
        return {
          async createSignedUploadUrl(storagePath: string) {
            const token = signMockStorageToken({
              op: 'upload',
              bucket,
              path: storagePath,
              expiresInSeconds: 300,
            });
            return {
              data: {
                signedUrl: `/api/mock-storage/${bucket}/${storagePath}?token=${encodeURIComponent(token)}`,
                token,
                path: storagePath,
              },
              error: null,
            };
          },
          async createSignedUrl(storagePath: string, expiresInSeconds = 60) {
            const token = signMockStorageToken({
              op: 'download',
              bucket,
              path: storagePath,
              expiresInSeconds,
            });
            return {
              data: {
                signedUrl: `/api/mock-storage/${bucket}/${storagePath}?token=${encodeURIComponent(token)}`,
              },
              error: null,
            };
          },
          async upload(
            storagePath: string,
            fileBody: Buffer | Uint8Array,
            options?: { contentType?: string }
          ) {
            try {
              const buf = Buffer.isBuffer(fileBody) ? fileBody : Buffer.from(fileBody);
              await writeCloudStorageObject(
                bucket,
                storagePath,
                buf,
                options?.contentType || 'application/octet-stream'
              );
              return { data: { path: storagePath }, error: null };
            } catch (err) {
              return { data: null, error: formatPgError(err) };
            }
          },
          async download(storagePath: string) {
            const entry = await readCloudStorageObject(bucket, storagePath);
            if (!entry) return { data: null, error: { message: 'Missing file' } };
            const buf = entry.buffer;
            return {
              data: {
                async arrayBuffer() {
                  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
                },
              },
              error: null,
            };
          },
          async remove(paths: string[]) {
            try {
              const keys = paths.map((p) => `${bucket}:${p}`);
              if (keys.length > 0) {
                await db.delete(schema.storageObjects).where(inArray(schema.storageObjects.key, keys));
              }
              return { data: {}, error: null };
            } catch (err) {
              return { data: {}, error: formatPgError(err) };
            }
          },
        };
      },
    },
    async rpc(fnName: string, args: DbRow) {
      try {
        await ensureCloudSqlSeeded();

        if (fnName === 'rpc_consume_rate_limit') {
          const key = String(args.p_key || '');
          const maxHits = Number(args.p_max_hits || 10);
          const windowSeconds = Number(args.p_window_seconds || 60);
          const now = Date.now();
          const nowIso = new Date(now).toISOString();
          const resetIso = new Date(now + windowSeconds * 1000).toISOString();

          const allowed = await db.transaction(async (tx) => {
            const rows = await tx
              .select()
              .from(schema.rateLimits)
              .where(eq(schema.rateLimits.key, key))
              .for('update');
            const existing = rows[0];
            if (!existing || new Date(existing.window_reset_at).getTime() <= now) {
              await tx
                .insert(schema.rateLimits)
                .values({
                  key,
                  hits: 1,
                  window_reset_at: resetIso,
                  updated_at: nowIso,
                })
                .onConflictDoUpdate({
                  target: schema.rateLimits.key,
                  set: {
                    hits: 1,
                    window_reset_at: resetIso,
                    updated_at: nowIso,
                  },
                });
              return true;
            }
            if (existing.hits >= maxHits) {
              return false;
            }
            await tx
              .update(schema.rateLimits)
              .set({ hits: existing.hits + 1, updated_at: nowIso })
              .where(eq(schema.rateLimits.key, key));
            return true;
          });
          return { data: allowed, error: null };
        }

        if (fnName === 'rpc_confirm_payment_and_unlock_case') {
          const paymentId = String(args.p_payment_id || '');
          const eventId = String(args.p_event_id || '');
          const outcome = String(args.p_outcome || '');

          const result = await db.transaction(async (tx) => {
            if (eventId) {
              const byEvent = await tx
                .select()
                .from(schema.payments)
                .where(eq(schema.payments.provider_event_id, eventId))
                .limit(1);
              if (byEvent[0]) {
                return {
                  data: {
                    idempotent_replay: true,
                    payment_id: byEvent[0].id,
                    status: byEvent[0].status,
                  },
                  error: null,
                };
              }
            }

            const payRows = await tx
              .select()
              .from(schema.payments)
              .where(eq(schema.payments.id, paymentId))
              .for('update');
            const pay = payRows[0];
            if (!pay) {
              return { data: null, error: { message: 'PAYMENT_NOT_FOUND' } };
            }
            if (pay.status === 'succeeded') {
              return {
                data: { idempotent_replay: true, payment_id: pay.id, status: 'succeeded' },
                error: null,
              };
            }

            const nowIso = new Date().toISOString();
            if (outcome === 'succeeded') {
              await tx
                .update(schema.payments)
                .set({
                  status: 'succeeded',
                  provider_event_id: eventId,
                  paid_at: nowIso,
                  updated_at: nowIso,
                })
                .where(eq(schema.payments.id, pay.id));

              const caseRows = await tx
                .select()
                .from(schema.cases)
                .where(eq(schema.cases.id, pay.case_id))
                .for('update');
              const c = caseRows[0];
              if (c) {
                const codeEnc =
                  c.chat_access_code_enc ||
                  encryptText(String(crypto.randomInt(100000, 1000000)), getAppConfig().encryptionKeyBuffer);
                await tx
                  .update(schema.cases)
                  .set({
                    payment_unlocked: true,
                    chat_access_code_enc: codeEnc,
                    chat_code_verified: c.chat_access_code_enc ? c.chat_code_verified : false,
                    status: c.status === 'awaiting_payment' ? 'open' : c.status,
                    updated_at: nowIso,
                  })
                  .where(eq(schema.cases.id, c.id));
              }
              return {
                data: { idempotent_replay: false, payment_id: pay.id, status: 'succeeded' },
                error: null,
              };
            }

            await tx
              .update(schema.payments)
              .set({
                status: outcome,
                provider_event_id: eventId,
                updated_at: nowIso,
              })
              .where(eq(schema.payments.id, pay.id));

            return {
              data: { idempotent_replay: false, payment_id: pay.id, status: outcome },
              error: null,
            };
          });
          return result;
        }

        if (fnName === 'rpc_accept_handoff_transfer') {
          const referralId = String(args.p_referral_id || '');
          const athleteId = String(args.p_athlete_id || '');
          const newCaseRef = String(args.p_new_case_ref || '');
          const newSummaryEnc = String(args.p_new_summary_enc || '');

          return await db.transaction(async (tx) => {
            const refRows = await tx
              .select()
              .from(schema.referrals)
              .where(eq(schema.referrals.id, referralId))
              .for('update');
            const ref = refRows[0];
            if (!ref || ref.status !== 'pending_consent') {
              return { data: null, error: { message: 'REFERRAL_INVALID_OR_DECIDED' } };
            }

            const srcRows = await tx
              .select()
              .from(schema.cases)
              .where(eq(schema.cases.id, ref.source_case_id))
              .for('update');
            const src = srcRows[0];
            if (!src || src.athlete_id !== athleteId) {
              return { data: null, error: { message: 'FORBIDDEN_CASE_ACCESS' } };
            }

            if (ref.referral_type === 'handoff_transfer') {
              const completedAppts = await tx
                .select()
                .from(schema.appointments)
                .where(
                  and(
                    eq(schema.appointments.case_id, src.id),
                    eq(schema.appointments.proposal_status, 'completed')
                  )
                );
              if (src.medical_record_updated || completedAppts.length > 0) {
                return { data: null, error: { message: 'CONSULTATION_ALREADY_PERFORMED' } };
              }
            }

            const targetDocs = await tx
              .select()
              .from(schema.doctorProfiles)
              .where(eq(schema.doctorProfiles.user_id, ref.to_doctor_id))
              .limit(1);
            const targetDoc = targetDocs[0];
            const nowIso = new Date().toISOString();
            const newCaseId = crypto.randomUUID();
            const isHandoff = ref.referral_type === 'handoff_transfer';

            await tx.insert(schema.cases).values({
              id: newCaseId,
              reference: newCaseRef,
              athlete_id: src.athlete_id,
              doctor_id: ref.to_doctor_id,
              specialty_id: targetDoc?.specialty_id || src.specialty_id,
              mode: src.mode,
              status: 'open',
              pricing_tier: src.pricing_tier,
              body_part: src.body_part,
              sport_context: src.sport_context,
              initial_reason_enc: newSummaryEnc,
              head_trauma_flagged: src.head_trauma_flagged,
              share_training_trends: src.share_training_trends,
              payment_unlocked: isHandoff,
              chat_access_code_enc: isHandoff ? src.chat_access_code_enc || null : null,
              chat_code_verified: isHandoff ? Boolean(src.chat_code_verified) : false,
              medical_record_updated: false,
              created_at: nowIso,
              updated_at: nowIso,
            });

            if (isHandoff) {
              await tx
                .update(schema.cases)
                .set({ status: 'transferred', updated_at: nowIso })
                .where(eq(schema.cases.id, src.id));
              await tx
                .update(schema.payments)
                .set({
                  doctor_id: ref.to_doctor_id,
                  case_id: newCaseId,
                  transfer_referral_id: ref.id,
                  transferred_at: nowIso,
                  updated_at: nowIso,
                })
                .where(
                  and(eq(schema.payments.case_id, src.id), eq(schema.payments.status, 'succeeded'))
                );
            } else {
              await tx
                .update(schema.cases)
                .set({ status: 'in_discussion', updated_at: nowIso })
                .where(eq(schema.cases.id, src.id));
            }

            await tx
              .update(schema.referrals)
              .set({
                status: 'accepted',
                target_case_id: newCaseId,
                decided_at: nowIso,
              })
              .where(eq(schema.referrals.id, ref.id));

            return {
              data: {
                target_case_id: newCaseId,
                referral_type: ref.referral_type,
                payment_reallocated: isHandoff,
              },
              error: null,
            };
          });
        }

        if (fnName === 'rpc_complete_case_with_record') {
          const caseId = String(args.p_case_id || '');
          const doctorId = String(args.p_doctor_id || '');

          return await db.transaction(async (tx) => {
            const caseRows = await tx
              .select()
              .from(schema.cases)
              .where(eq(schema.cases.id, caseId))
              .for('update');
            const c = caseRows[0];
            if (!c || c.doctor_id !== doctorId) {
              return { data: null, error: { message: 'FORBIDDEN_CASE_ACCESS' } };
            }
            if (!c.payment_unlocked) {
              return { data: null, error: { message: 'CASE_NOT_PAID' } };
            }
            if (['completed', 'transferred', 'cancelled'].includes(c.status)) {
              return { data: null, error: { message: 'CASE_ALREADY_CLOSED' } };
            }

            const nowIso = new Date().toISOString();
            const nextFollowupAt = (args.p_next_followup_at as string | null) ?? null;

            await tx
              .insert(schema.athleteMedicalEntries)
              .values({
                id: crypto.randomUUID(),
                athlete_id: c.athlete_id,
                case_id: c.id,
                doctor_id: doctorId,
                entry_summary_enc: String(args.p_entry_summary_enc || ''),
                recommendations_enc: String(args.p_recommendations_enc || ''),
                fitness_status: String(args.p_fitness_status || 'suivi_en_cours'),
                next_followup_at: nextFollowupAt,
                created_at: nowIso,
              })
              .onConflictDoUpdate({
                target: schema.athleteMedicalEntries.case_id,
                set: {
                  entry_summary_enc: String(args.p_entry_summary_enc || ''),
                  recommendations_enc: String(args.p_recommendations_enc || ''),
                  fitness_status: String(args.p_fitness_status || 'suivi_en_cours'),
                  next_followup_at: nextFollowupAt,
                },
              });

            await tx
              .insert(schema.athleteMedicalRecords)
              .values({
                athlete_id: c.athlete_id,
                last_updated_by_doctor_id: doctorId,
                clinical_summary_enc: String(args.p_clinical_summary_enc || ''),
                contraindications_enc: (args.p_contraindications_enc as string | null) ?? null,
                fitness_guidance_enc: (args.p_fitness_guidance_enc as string | null) ?? null,
                next_followup_at: nextFollowupAt,
                updated_at: nowIso,
              })
              .onConflictDoUpdate({
                target: schema.athleteMedicalRecords.athlete_id,
                set: {
                  last_updated_by_doctor_id: doctorId,
                  clinical_summary_enc: String(args.p_clinical_summary_enc || ''),
                  contraindications_enc: (args.p_contraindications_enc as string | null) ?? null,
                  fitness_guidance_enc: (args.p_fitness_guidance_enc as string | null) ?? null,
                  next_followup_at: nextFollowupAt,
                  updated_at: nowIso,
                },
              });

            await tx
              .update(schema.cases)
              .set({
                status: 'completed',
                medical_record_updated: true,
                completed_at: nowIso,
                updated_at: nowIso,
              })
              .where(eq(schema.cases.id, c.id));

            await tx
              .update(schema.appointments)
              .set({ proposal_status: 'completed', updated_at: nowIso })
              .where(
                and(
                  eq(schema.appointments.case_id, c.id),
                  eq(schema.appointments.proposal_status, 'confirmed')
                )
              );

            return { data: { status: 'completed', completed_at: nowIso }, error: null };
          });
        }

        return { data: null, error: { message: `Unknown RPC ${fnName}` } };
      } catch (err) {
        console.error(`RPC ${fnName} failed:`, err);
        return { data: null, error: formatPgError(err) };
      }
    },
  };
}
