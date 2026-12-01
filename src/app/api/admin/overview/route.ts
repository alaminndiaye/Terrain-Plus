import { requireRole } from '@/lib/auth/session';
import { SUPPORTED_SPORTS } from '@/lib/config';
import { jsonError, jsonOk } from '@/lib/http/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const SPORT_LABEL_MAP = new Map<string, string>(SUPPORTED_SPORTS.map((s) => [s.code, s.label]));

const MONTH_SHORT_FR = ['Jan.', 'Fév.', 'Mar.', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
const MONTH_FULL_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

function parseDateSafe(raw: unknown, fallback: Date): Date {
  if (typeof raw !== 'string' || !raw) return fallback;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

export async function GET() {
  try {
    await requireRole('admin');
    const admin = getSupabaseAdmin();
    const now = new Date();
    const nowIso = now.toISOString();
    const cutoff48h = new Date(now.getTime() - 48 * 3600 * 1000).toISOString();
    const cutoff7dMs = now.getTime() - 7 * 86400 * 1000;
    const cutoff30dMs = now.getTime() - 30 * 86400 * 1000;

    const currentYear = now.getFullYear();
    const currentMonthKey = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const currentMonthLabel = `${MONTH_FULL_FR[now.getMonth()]} ${currentYear}`;

    const [
      { count: pendingVerifications },
      { count: overdueSla },
      { count: openReviewReports },
      { count: openForumReports },
      { count: staleCases48h },
      { data: succeededPayments },
      { data: doctorProfiles },
      { data: specialties },
      { data: allCases },
      { data: allProfiles },
      { data: athleteProfiles },
      { data: trainingLogs },
    ] = await Promise.all([
      admin
        .from('doctor_profiles')
        .select('user_id', { count: 'exact', head: true })
        .in('verification_status', ['pending', 'more_info_requested']),
      admin
        .from('doctor_profiles')
        .select('user_id', { count: 'exact', head: true })
        .eq('verification_status', 'pending')
        .lt('sla_due_at', nowIso),
      admin.from('review_reports').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      admin.from('doctor_forum_reports').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      admin
        .from('cases')
        .select('id', { count: 'exact', head: true })
        .eq('payment_unlocked', true)
        .eq('status', 'open')
        .lt('updated_at', cutoff48h),
      admin
        .from('payments')
        .select(
          'id, case_id, doctor_id, pricing_tier, gross_amount_fcfa, platform_commission_fcfa, doctor_net_fcfa, status, paid_at, created_at'
        )
        .eq('status', 'succeeded'),
      admin
        .from('doctor_profiles')
        .select('user_id, public_name, city, specialty_id, verification_status'),
      admin.from('specialties').select('id, name'),
      admin
        .from('cases')
        .select('id, athlete_id, doctor_id, mode, status, pricing_tier, payment_unlocked, sport_context, created_at'),
      admin.from('profiles').select('id, role, city, status, created_at'),
      admin.from('athlete_profiles').select('user_id, is_student, primary_sport'),
      admin.from('training_logs').select('id, sport, created_at'),
    ]);

    const paymentsList = succeededPayments || [];
    const doctorsList = doctorProfiles || [];
    const casesList = allCases || [];
    const profilesList = allProfiles || [];
    const athleteProfilesList = athleteProfiles || [];
    const trainingLogsList = trainingLogs || [];

    const specNameById = new Map<string, string>((specialties || []).map((s) => [String(s.id), String(s.name)]));

    // 1. Revenus globaux, par mois et par année
    type RevenueBucket = {
      consultationsCount: number;
      grossFcfa: number;
      commissionFcfa: number;
      doctorNetFcfa: number;
    };

    const monthlyMap = new Map<string, RevenueBucket & { year: number; monthIndex: number }>();
    const yearlyMap = new Map<string, RevenueBucket>();

    // Pré-remplir les 6 derniers mois (ordre chronologique) et l'année courante
    for (let offset = 5; offset >= 0; offset--) {
      const ref = new Date(currentYear, now.getMonth() - offset, 1);
      const y = ref.getFullYear();
      const m = ref.getMonth();
      const key = `${y}-${String(m + 1).padStart(2, '0')}`;
      monthlyMap.set(key, {
        year: y,
        monthIndex: m,
        consultationsCount: 0,
        grossFcfa: 0,
        commissionFcfa: 0,
        doctorNetFcfa: 0,
      });
    }
    yearlyMap.set(String(currentYear), {
      consultationsCount: 0,
      grossFcfa: 0,
      commissionFcfa: 0,
      doctorNetFcfa: 0,
    });

    let grossVolume = 0;
    let commissionVolume = 0;

    for (const p of paymentsList) {
      const gross = Number(p.gross_amount_fcfa || 0);
      const commission = Number(p.platform_commission_fcfa || 0);
      const net = Number(p.doctor_net_fcfa || 0);
      grossVolume += gross;
      commissionVolume += commission;

      const dt = parseDateSafe(p.paid_at || p.created_at, now);
      const y = dt.getFullYear();
      const m = dt.getMonth();
      const mKey = `${y}-${String(m + 1).padStart(2, '0')}`;
      const yKey = String(y);

      const mBucket = monthlyMap.get(mKey) || {
        year: y,
        monthIndex: m,
        consultationsCount: 0,
        grossFcfa: 0,
        commissionFcfa: 0,
        doctorNetFcfa: 0,
      };
      mBucket.consultationsCount += 1;
      mBucket.grossFcfa += gross;
      mBucket.commissionFcfa += commission;
      mBucket.doctorNetFcfa += net;
      monthlyMap.set(mKey, mBucket);

      const yBucket = yearlyMap.get(yKey) || {
        consultationsCount: 0,
        grossFcfa: 0,
        commissionFcfa: 0,
        doctorNetFcfa: 0,
      };
      yBucket.consultationsCount += 1;
      yBucket.grossFcfa += gross;
      yBucket.commissionFcfa += commission;
      yBucket.doctorNetFcfa += net;
      yearlyMap.set(yKey, yBucket);
    }

    const monthlyRevenue = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, v]) => ({
        monthKey,
        label: `${MONTH_SHORT_FR[v.monthIndex]} ${v.year}`,
        shortLabel: MONTH_SHORT_FR[v.monthIndex],
        consultationsCount: v.consultationsCount,
        grossFcfa: v.grossFcfa,
        commissionFcfa: v.commissionFcfa,
        doctorNetFcfa: v.doctorNetFcfa,
      }));

    const yearlyRevenue = Array.from(yearlyMap.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([year, v]) => ({
        year,
        consultationsCount: v.consultationsCount,
        grossFcfa: v.grossFcfa,
        commissionFcfa: v.commissionFcfa,
        doctorNetFcfa: v.doctorNetFcfa,
      }));

    const currentMonthBucket = monthlyMap.get(currentMonthKey) || {
      consultationsCount: 0,
      grossFcfa: 0,
      commissionFcfa: 0,
      doctorNetFcfa: 0,
    };
    const currentYearBucket = yearlyMap.get(String(currentYear)) || {
      consultationsCount: 0,
      grossFcfa: 0,
      commissionFcfa: 0,
      doctorNetFcfa: 0,
    };

    // 2. Activité et nombre de patients suivis par médecin
    const doctorStats = doctorsList
      .map((doc) => {
        const docId = String(doc.user_id);
        const docCases = casesList.filter((c) => String(c.doctor_id) === docId && c.status !== 'cancelled');
        const paidCases = docCases.filter((c) => Boolean(c.payment_unlocked));
        const uniquePaidPatients = new Set(paidCases.map((c) => String(c.athlete_id))).size;
        const uniqueTotalPatients = new Set(docCases.map((c) => String(c.athlete_id))).size;
        const activeCasesCount = paidCases.filter(
          (c) => c.status !== 'completed' && c.status !== 'transferred'
        ).length;
        const completedCasesCount = paidCases.filter((c) => c.status === 'completed').length;
        const awaitingPaymentCount = docCases.filter((c) => c.status === 'awaiting_payment').length;

        const docPayments = paymentsList.filter((p) => String(p.doctor_id) === docId);
        const grossGeneratedFcfa = docPayments.reduce((s, p) => s + Number(p.gross_amount_fcfa || 0), 0);
        const platformCommissionFcfa = docPayments.reduce(
          (s, p) => s + Number(p.platform_commission_fcfa || 0),
          0
        );
        const doctorNetFcfa = docPayments.reduce((s, p) => s + Number(p.doctor_net_fcfa || 0), 0);

        return {
          doctorId: docId,
          doctorName: String(doc.public_name || 'Médecin'),
          specialtyName: doc.specialty_id ? specNameById.get(String(doc.specialty_id)) || 'Médecine du sport' : 'Médecine du sport',
          city: String(doc.city || 'Dakar'),
          verificationStatus: String(doc.verification_status || 'pending'),
          patientsCount: uniquePaidPatients,
          interestedPatientsCount: uniqueTotalPatients,
          paidConsultationsCount: docPayments.length,
          activeCasesCount,
          completedCasesCount,
          awaitingPaymentCount,
          grossGeneratedFcfa,
          platformCommissionFcfa,
          doctorNetFcfa,
        };
      })
      .filter((d) => d.verificationStatus === 'verified' || d.interestedPatientsCount > 0 || d.paidConsultationsCount > 0)
      .sort(
        (a, b) =>
          b.patientsCount - a.patientsCount ||
          b.paidConsultationsCount - a.paidConsultationsCount ||
          b.interestedPatientsCount - a.interestedPatientsCount ||
          a.doctorName.localeCompare(b.doctorName)
      );

    // 3. Trafic et activité importante de la plateforme (sans jargon technique)
    const studentUserIds = new Set(
      athleteProfilesList.filter((ap) => Boolean(ap.is_student)).map((ap) => String(ap.user_id))
    );
    const activeAthletes = profilesList.filter((p) => p.role === 'athlete' && p.status === 'active');
    const studentsTotal = activeAthletes.filter((a) => studentUserIds.has(String(a.id))).length;
    const athletesTotal = activeAthletes.length;
    const standardAthletesTotal = Math.max(0, athletesTotal - studentsTotal);
    const verifiedDoctorsTotal = doctorsList.filter((d) => d.verification_status === 'verified').length;

    let newSignups7d = 0;
    let newSignups30d = 0;
    const cityCounts = new Map<string, number>();

    for (const prof of profilesList) {
      if (prof.role === 'admin') continue;
      const createdMs = parseDateSafe(prof.created_at, now).getTime();
      if (createdMs >= cutoff7dMs) newSignups7d += 1;
      if (createdMs >= cutoff30dMs) newSignups30d += 1;
      if (prof.status === 'active') {
        const city = String(prof.city || '').trim() || 'Dakar';
        cityCounts.set(city, (cityCounts.get(city) || 0) + 1);
      }
    }

    const nonCancelledCases = casesList.filter((c) => c.status !== 'cancelled');
    let casesLast7d = 0;
    let casesLast30d = 0;
    let paidCasesTotal = 0;
    let awaitingPaymentCases = 0;
    let completedCasesTotal = 0;
    let studentCasesTotal = 0;
    let standardCasesTotal = 0;
    const byMode = { video: 0, physical: 0, chat: 0 };

    for (const c of nonCancelledCases) {
      const createdMs = parseDateSafe(c.created_at, now).getTime();
      if (createdMs >= cutoff7dMs) casesLast7d += 1;
      if (createdMs >= cutoff30dMs) casesLast30d += 1;

      if (c.mode === 'video') byMode.video += 1;
      else if (c.mode === 'physical') byMode.physical += 1;
      else byMode.chat += 1;

      if (c.status === 'awaiting_payment') awaitingPaymentCases += 1;
      if (c.status === 'completed') completedCasesTotal += 1;

      if (c.payment_unlocked) {
        paidCasesTotal += 1;
        if (c.pricing_tier === 'student') studentCasesTotal += 1;
        else standardCasesTotal += 1;
      }
    }

    let trainingLogs7d = 0;
    let trainingLogs30d = 0;
    const sportCounts = new Map<string, number>();

    for (const ap of athleteProfilesList) {
      const sp = String(ap.primary_sport || '').trim();
      if (sp) sportCounts.set(sp, (sportCounts.get(sp) || 0) + 1);
    }
    for (const tl of trainingLogsList) {
      const createdMs = parseDateSafe(tl.created_at, now).getTime();
      if (createdMs >= cutoff7dMs) trainingLogs7d += 1;
      if (createdMs >= cutoff30dMs) trainingLogs30d += 1;
      const sp = String(tl.sport || '').trim();
      if (sp) sportCounts.set(sp, (sportCounts.get(sp) || 0) + 1);
    }

    const topCities = Array.from(cityCounts.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city))
      .slice(0, 5);

    const topSports = Array.from(sportCounts.entries())
      .map(([sport, count]) => ({
        sport,
        label: SPORT_LABEL_MAP.get(sport) || sport,
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 5);

    return jsonOk({
      metrics: {
        pendingVerifications: pendingVerifications || 0,
        overdueSla: overdueSla || 0,
        openReviewReports: openReviewReports || 0,
        openForumReports: openForumReports || 0,
        staleCases48h: staleCases48h || 0,
        succeededPaymentsCount: paymentsList.length,
        grossVolumeFcfa: grossVolume,
        commissionVolumeFcfa: commissionVolume,
        currentMonthGrossFcfa: currentMonthBucket.grossFcfa,
        currentMonthCommissionFcfa: currentMonthBucket.commissionFcfa,
        currentMonthPaymentsCount: currentMonthBucket.consultationsCount,
        currentYearGrossFcfa: currentYearBucket.grossFcfa,
        currentYearCommissionFcfa: currentYearBucket.commissionFcfa,
        currentYearPaymentsCount: currentYearBucket.consultationsCount,
      },
      revenue: {
        currentMonthLabel,
        currentYearLabel: String(currentYear),
        currentMonth: currentMonthBucket,
        currentYear: currentYearBucket,
        monthly: monthlyRevenue,
        yearly: yearlyRevenue,
      },
      doctorActivity: doctorStats,
      traffic: {
        athletesTotal,
        standardAthletesTotal,
        studentsTotal,
        verifiedDoctorsTotal,
        newSignups7d,
        newSignups30d,
        casesTotal: nonCancelledCases.length,
        casesLast7d,
        casesLast30d,
        paidCasesTotal,
        awaitingPaymentCases,
        completedCasesTotal,
        studentCasesTotal,
        standardCasesTotal,
        byMode,
        trainingLogs7d,
        trainingLogs30d,
        trainingLogsTotal: trainingLogsList.length,
        topCities,
        topSports,
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
