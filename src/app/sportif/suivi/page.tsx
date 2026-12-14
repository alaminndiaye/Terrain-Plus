'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  FolderHeart,
  Lock,
  Moon,
} from 'lucide-react';
import { formatBodyPartLabel, formatSessionType, formatSportLabel } from '@/lib/formatters';
import { AppShell } from '@/components/AppShell';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MetricBubble } from '@/components/ui/MetricBubble';
import { PageHeader } from '@/components/ui/PageHeader';
import { SmoothTrendChart } from '@/components/ui/SmoothTrendChart';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { WeeklyCalendarStrip } from '@/components/ui/WeeklyCalendarStrip';
import { apiFetch, formatDateFr } from '@/lib/apiClient';
import { BODY_PART_OPTIONS, SUPPORTED_SPORTS } from '@/lib/config';
import type { PreventionArticle, PreventionSignal, TrainingLog } from '@/lib/types';

interface FollowupPayload {
  medicalRecord: {
    lastUpdatedByDoctorName: string | null;
    clinicalSummary: string;
    contraindications: string;
    fitnessGuidance: string;
    nextFollowupAt: string | null;
    updatedAt: string;
  } | null;
  entries: Array<{
    id: string;
    doctorName: string;
    summary: string;
    recommendations: string;
    fitnessStatus: string;
    createdAt: string;
  }>;
  returnToSportPlans: Array<{
    id: string;
    title: string;
    status: string;
    doctorName: string;
    clearedAt: string | null;
    disclaimer: string;
    steps: Array<{
      id: string;
      stepOrder: number;
      label: string;
      criteria: string;
      athleteDoneAt: string | null;
      doctorValidatedAt: string | null;
    }>;
  }>;
}

export default function AthleteSuiviPreventionPage() {
  const [activeTab, setActiveTab] = useState<'journal' | 'trends' | 'reprise' | 'dossier' | 'library'>('journal');
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [signals, setSignals] = useState<PreventionSignal[]>([]);
  const [followup, setFollowup] = useState<FollowupPayload | null>(null);
  const [articles, setArticles] = useState<PreventionArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form & calendar states
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sport, setSport] = useState('basketball');
  const [sessionType, setSessionType] = useState<'training' | 'match' | 'conditioning' | 'recovery' | 'other'>('training');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [rpeIntensity, setRpeIntensity] = useState(6);
  const [fatigueScore, setFatigueScore] = useState(3);
  const [sleepScore, setSleepScore] = useState(4);
  const [recoveryScore, setRecoveryScore] = useState(4);
  const [hasDiscomfort, setHasDiscomfort] = useState(false);
  const [discomfortLevel, setDiscomfortLevel] = useState(3);
  const [bodyPart, setBodyPart] = useState('cheville_pied');
  const [minutesPlayed, setMinutesPlayed] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [logsRes, folRes, artRes] = await Promise.all([
        apiFetch<{ logs: TrainingLog[]; signals: PreventionSignal[] }>('/api/athlete/training-logs'),
        apiFetch<FollowupPayload>('/api/athlete/followup'),
        apiFetch<{ articles: PreventionArticle[] }>('/api/public/prevention'),
      ]);
      setLogs(logsRes.logs || []);
      setSignals(logsRes.signals || []);
      setFollowup(folRes);
      setArticles(artRes.articles || []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Impossible de charger vos données de suivi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAddLog(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setActionError(null);
    try {
      const perfStats: Record<string, string | number> = {};
      if (minutesPlayed) perfStats['Minutes jouées'] = Number(minutesPlayed);
      const res = await apiFetch<{ log: TrainingLog; signals: PreventionSignal[] }>('/api/athlete/training-logs', {
        method: 'POST',
        body: {
          sessionDate,
          sport,
          sessionType,
          durationMinutes: Number(durationMinutes),
          rpeIntensity: Number(rpeIntensity),
          fatigueScore: Number(fatigueScore),
          sleepScore: Number(sleepScore),
          recoveryScore: Number(recoveryScore),
          hasDiscomfort,
          discomfortLevel: hasDiscomfort ? Number(discomfortLevel) : 0,
          bodyPart: hasDiscomfort ? bodyPart : null,
          performanceStats: perfStats,
          notes,
        },
      });
      setLogs((prev) => [res.log, ...prev]);
      setSignals(res.signals || []);
      setNotes('');
      setMsg('Séance enregistrée dans votre journal privé.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Impossible d’enregistrer cette séance.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStep(stepId: string, done: boolean) {
    setActionError(null);
    try {
      await apiFetch('/api/athlete/return-to-sport', {
        method: 'POST',
        body: { stepId, done },
      });
      const folRes = await apiFetch<FollowupPayload>('/api/athlete/followup');
      setFollowup(folRes);
      setMsg(done ? 'Étape marquée comme effectuée.' : 'Étape remise en attente.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Impossible de mettre à jour cette étape.');
    }
  }

  const chartData = useMemo(
    () =>
      [...logs]
        .slice(0, 14)
        .reverse()
        .map((l) => ({
          date: l.session_date.slice(5),
          charge: Math.round((l.duration_minutes * l.rpe_intensity) / 10),
          fatigue: l.fatigue_score * 20,
          recuperation: l.recovery_score * 20,
        })),
    [logs]
  );

  const highlightedDates = useMemo(() => logs.map((l) => l.session_date.slice(0, 10)), [logs]);

  const weeklyMinutes = useMemo(
    () => logs.slice(0, 7).reduce((acc, l) => acc + (l.duration_minutes || 0), 0),
    [logs]
  );
  const avgRpe = useMemo(() => {
    const slice = logs.slice(0, 7);
    if (!slice.length) return '0.0';
    const avg = slice.reduce((acc, l) => acc + l.rpe_intensity, 0) / slice.length;
    return avg.toFixed(1);
  }, [logs]);
  const avgSleep = useMemo(() => {
    const slice = logs.slice(0, 7);
    if (!slice.length) return '0.0';
    const avg = slice.reduce((acc, l) => acc + l.sleep_score, 0) / slice.length;
    return avg.toFixed(1);
  }, [logs]);

  const latestCharge = useMemo(() => {
    if (!logs.length) return 0;
    return Math.round((logs[0].duration_minutes * logs[0].rpe_intensity) / 10);
  }, [logs]);

  return (
    <AppShell requireAuthRole="athlete">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Parcours du sportif · Journal privé"
          title="Suivi & prévention"
          subtitle="Enregistrez vos séances, observez votre charge hebdomadaire et suivez votre retour après blessure."
          backHref="/sportif"
          rightSlot={
            <GlassLinkButton href="/medecins" variant="secondary" size="md">
              Consulter un professionnel
            </GlassLinkButton>
          }
        />

        {/* 4.3 Avertissement médical explicite */}
        <div
          role="alert"
          className="rounded-[var(--tp-radius-inner)] bg-[var(--tp-status-warning-bg)] border border-[var(--tp-status-warning-border)] text-[var(--tp-status-warning-text)] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
          <p className="leading-relaxed">
            <strong>Cadre médical clair :</strong> cet outil organise votre suivi personnel mais n’établit aucun diagnostic automatique et ne délivre jamais d’autorisation de reprise sans validation d’un professionnel de santé.
          </p>
        </div>

        {loadError && <ErrorBanner message={loadError} onRetry={loadAll} />}
        {actionError && <ErrorBanner message={actionError} />}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SkeletonCard rows={3} />
            <SkeletonCard rows={3} />
          </div>
        ) : (
          <>
            {/* Screen 8 Top Calendar + 3 Circular Metric Rings (Center highlighted in Amber Gold) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-semibold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" strokeWidth={1.75} /> Données privées tant que non partagées
                  </span>
                  <span className="font-mono tabular-nums text-[var(--tp-text-secondary)]">
                    {formatDateFr(sessionDate)}
                  </span>
                </div>
                <WeeklyCalendarStrip
                  selectedDate={sessionDate}
                  onSelectDate={setSessionDate}
                  highlightedDates={highlightedDates}
                />
                <GlassCard padding="sm">
                  <TouchlineMarker
                    percent={Math.min(100, (weeklyMinutes / 360) * 100)}
                    label="Repère volume récent (7 dernières séances)"
                    valueLabel={`${weeklyMinutes} min`}
                    tone={weeklyMinutes > 420 ? 'amber' : 'emerald'}
                  />
                </GlassCard>
              </div>

              <div className="lg:col-span-6 flex items-center justify-center gap-1.5 sm:gap-5 py-2">
                <MetricBubble
                  variant="circle"
                  icon={<Clock className="w-3.5 h-3.5" strokeWidth={1.75} />}
                  value={weeklyMinutes}
                  unit="m"
                  label="Volume"
                />
                <MetricBubble
                  variant="circle"
                  highlighted
                  icon={<Flame className="w-4 h-4" strokeWidth={1.75} />}
                  value={avgRpe}
                  unit="/10"
                  label="Intensité"
                />
                <MetricBubble
                  variant="circle"
                  icon={<Moon className="w-3.5 h-3.5" strokeWidth={1.75} />}
                  value={avgSleep}
                  unit="/5"
                  label="Sommeil"
                />
              </div>
            </div>

            {/* Screen 8 Tracker Summary Header Card */}
            <GlassCard className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tp-text-secondary)]">
                    Tracker · Dernière charge enregistrée
                  </p>
                  <div className="mt-1 flex items-baseline gap-2 font-display tabular-nums">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[var(--tp-text-primary)]">
                      {latestCharge}
                    </span>
                    <span className="text-sm font-bold text-[var(--tp-accent-cyan)]">pts charge</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('trends')}
                  className="rounded-full bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border)] px-4 py-2 text-xs font-semibold text-[var(--tp-text-primary)] hover:border-[var(--tp-accent-gold)] min-h-[44px] cursor-pointer"
                >
                  7 dernières séances · Voir courbes
                </button>
              </div>
              {chartData.length >= 2 && activeTab !== 'trends' && <SmoothTrendChart data={chartData} />}
            </GlassCard>

            <div className="bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border)] rounded-[var(--tp-radius-card)] p-1.5 flex flex-wrap gap-1.5" role="tablist" aria-label="Sections du suivi">
              {[
                ['journal', 'Journal'],
                ['trends', `Courbes (${signals.length})`],
                ['reprise', 'Reprise terrain'],
                ['dossier', 'Dossier médical'],
                ['library', 'Guides'],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === k}
                  onClick={() => setActiveTab(k as typeof activeTab)}
                  className={`min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-inner)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === k
                      ? 'bg-[#053320] text-white font-semibold'
                      : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-base)] hover:text-[var(--tp-text-primary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {msg && <SuccessBanner message={msg} onDismiss={() => setMsg(null)} />}

            {signals.length > 0 && (
              <section className="space-y-3">
                {signals.map((sig) => (
                  <GlassCard
                    key={sig.id}
                    variant="default"
                    padding="sm"
                    className={`space-y-2 ${
                      sig.severity === 'attention' ? 'border-[var(--tp-status-warning-border)]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm text-[var(--tp-status-warning-text)]">
                      <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span>{sig.title}</span>
                    </div>
                    <p className="text-sm text-[var(--tp-text-primary)]">{sig.message}</p>
                    <p className="text-xs text-[var(--tp-text-muted)]">{sig.disclaimer}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <GlassButton type="button" variant="ghost" size="sm" onClick={() => setActiveTab('library')}>
                        Consulter les guides
                      </GlassButton>
                      <GlassLinkButton href="/medecins" variant="secondary" size="sm">
                        Demander un avis médical
                      </GlassLinkButton>
                    </div>
                  </GlassCard>
                ))}
              </section>
            )}

            {activeTab === 'journal' && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <GlassCard as="div" className="lg:col-span-2 h-fit">
                  <form onSubmit={handleAddLog} className="space-y-3.5">
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
                      <ClipboardList className="w-5 h-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      Enregistrer une séance
                    </h2>
                    {msg && <SuccessBanner message={msg} onDismiss={() => setMsg(null)} />}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">Date</label>
                        <input
                          type="date"
                          value={sessionDate}
                          onChange={(e) => setSessionDate(e.target.value)}
                          className="w-full px-3 py-2 text-sm min-h-[44px]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">Sport</label>
                        <select
                          value={sport}
                          onChange={(e) => setSport(e.target.value)}
                          className="w-full px-3 py-2 text-sm min-h-[44px]"
                        >
                          {SUPPORTED_SPORTS.map((s) => (
                            <option key={s.code} value={s.code}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Type de séance
                        </label>
                        <select
                          value={sessionType}
                          onChange={(e) => setSessionType(e.target.value as typeof sessionType)}
                          className="w-full px-3 py-2 text-sm min-h-[44px]"
                        >
                          <option value="training">Entraînement</option>
                          <option value="match">Match</option>
                          <option value="conditioning">Prépa physique</option>
                          <option value="recovery">Récupération</option>
                          <option value="other">Autre</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Durée (min)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={600}
                          value={durationMinutes}
                          onChange={(e) => setDurationMinutes(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums min-h-[44px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                        Intensité ressentie (RPE 1 à 10) :{' '}
                        <strong className="font-mono tabular-nums text-[var(--tp-accent-cyan)]">{rpeIntensity}/10</strong>
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={rpeIntensity}
                        onChange={(e) => setRpeIntensity(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Fatigue (1-5)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={fatigueScore}
                          onChange={(e) => setFatigueScore(Number(e.target.value))}
                          className="w-full px-2.5 py-2 text-sm font-mono tabular-nums min-h-[44px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Sommeil (1-5)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={sleepScore}
                          onChange={(e) => setSleepScore(Number(e.target.value))}
                          className="w-full px-2.5 py-2 text-sm font-mono tabular-nums min-h-[44px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Récup. (1-5)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={recoveryScore}
                          onChange={(e) => setRecoveryScore(Number(e.target.value))}
                          className="w-full px-2.5 py-2 text-sm font-mono tabular-nums min-h-[44px]"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--tp-text-primary)] cursor-pointer min-h-[44px]">
                      <input
                        type="checkbox"
                        checked={hasDiscomfort}
                        onChange={(e) => setHasDiscomfort(e.target.checked)}
                        className="h-4 w-4 shrink-0"
                      />
                      <span>Signaler une douleur ou gêne</span>
                    </label>

                    {hasDiscomfort && (
                      <GlassCard variant="subtle" padding="sm" className="space-y-2.5 border-[var(--tp-status-warning-border)]">
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Localisation
                          </label>
                          <select
                            value={bodyPart}
                            onChange={(e) => setBodyPart(e.target.value)}
                            className="w-full px-3 py-2 text-sm min-h-[44px]"
                          >
                            {BODY_PART_OPTIONS.map((b) => (
                              <option key={b.code} value={b.code}>
                                {b.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Gêne (1-10) : <span className="font-mono text-[var(--tp-accent-cyan)]">{discomfortLevel}/10</span>
                          </label>
                          <input
                            type="range"
                            min={1}
                            max={10}
                            value={discomfortLevel}
                            onChange={(e) => setDiscomfortLevel(Number(e.target.value))}
                            className="w-full"
                          />
                        </div>
                      </GlassCard>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                        Minutes jouées (facultatif)
                      </label>
                      <input
                        type="number"
                        placeholder="Ex. 28"
                        value={minutesPlayed}
                        onChange={(e) => setMinutesPlayed(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm font-mono tabular-nums min-h-[44px]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                        Notes personnelles
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Sensations, exercice réalisé..."
                        className="w-full px-3.5 py-2 text-sm"
                      />
                    </div>

                    <GlassButton type="submit" disabled={saving} variant="primary" fullWidth size="md">
                      {saving ? 'Enregistrement...' : 'Enregistrer la séance'}
                    </GlassButton>
                  </form>
                </GlassCard>

                <div className="lg:col-span-3 space-y-3">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Séances enregistrées ({logs.length})
                  </h2>
                  {logs.length === 0 ? (
                    <EmptyState
                      icon={<Activity className="h-5 w-5" strokeWidth={1.75} />}
                      title="Aucune séance dans votre journal"
                      description="Ajoutez votre première séance d’entraînement ou de match dans le formulaire pour suivre votre charge."
                    />
                  ) : (
                    logs.map((l) => (
                      <GlassCard key={l.id} padding="sm" className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-sm text-[var(--tp-text-primary)]">
                            {formatDateFr(l.session_date)} · {formatSportLabel(l.sport)} · {formatSessionType(l.session_type)}
                          </strong>
                          <span className="text-xs font-semibold text-[var(--tp-accent-cyan)] font-mono tabular-nums">
                            {l.duration_minutes} min · RPE {l.rpe_intensity}/10
                          </span>
                        </div>
                        <p className="text-xs text-[var(--tp-text-secondary)] tabular-nums">
                          Fatigue {l.fatigue_score}/5 · Sommeil {l.sleep_score}/5 · Récupération {l.recovery_score}/5
                        </p>
                        {l.has_discomfort && (
                          <span className="tp-badge-warning inline-block text-xs font-semibold px-2.5 py-1">
                            Gêne signalée : {formatBodyPartLabel(l.body_part)} ({l.discomfort_level}/10)
                          </span>
                        )}
                        {l.notes && <p className="text-xs text-[var(--tp-text-muted)]">{l.notes}</p>}
                      </GlassCard>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'trends' && (
              <GlassCard as="section" className="space-y-4">
                <h2 className="font-display font-bold text-lg flex items-center gap-2 text-[var(--tp-text-primary)]">
                  <Activity className="w-5 h-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  Charge, fatigue et récupération
                </h2>
                {chartData.length < 2 ? (
                  <EmptyState
                    icon={<Activity className="h-5 w-5" strokeWidth={1.75} />}
                    title="Pas assez de séances pour tracer une courbe"
                    description="Ajoutez au moins 2 séances dans l’onglet Journal pour afficher votre progression."
                    actionLabel="Ajouter une séance"
                    onAction={() => setActiveTab('journal')}
                  />
                ) : (
                  <SmoothTrendChart data={chartData} />
                )}
                <p className="text-xs text-[var(--tp-text-muted)]">
                  Ces tendances sont indicatives et restent privées tant que vous ne les partagez pas dans une consultation.
                </p>
              </GlassCard>
            )}

            {activeTab === 'reprise' && (
              <section className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  Parcours de retour après blessure
                </h2>
                {!followup?.returnToSportPlans?.length ? (
                  <EmptyState
                    icon={<ClipboardList className="h-5 w-5" strokeWidth={1.75} />}
                    title="Aucun plan de reprise actif"
                    description="Lors d’une consultation, votre médecin ou kinésithérapeute peut définir vos étapes de retour au terrain."
                    actionHref="/medecins"
                    actionLabel="Trouver un médecin ou kiné"
                  />
                ) : (
                  followup.returnToSportPlans.map((plan) => {
                    const doneCount = plan.steps.filter((s) => Boolean(s.doctorValidatedAt || s.athleteDoneAt)).length;
                    const progressPct = plan.steps.length ? (doneCount / plan.steps.length) * 100 : 0;
                    return (
                      <GlassCard key={plan.id} className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">{plan.title}</h3>
                            <p className="text-xs text-[var(--tp-text-secondary)]">
                              Supervisé par {plan.doctorName}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold px-3 py-1 ${
                              plan.status === 'medical_clearance_granted' ? 'tp-badge-success' : 'tp-badge-warning'
                            }`}
                          >
                            {plan.status === 'medical_clearance_granted'
                              ? 'Reprise validée par le médecin'
                              : 'Progression en cours'}
                          </span>
                        </div>

                        <TouchlineMarker
                          percent={progressPct}
                          label="Avancement du protocole"
                          valueLabel={`${doneCount} / ${plan.steps.length} étapes`}
                        />

                        <GlassCard variant="subtle" padding="sm" className="text-xs text-[var(--tp-text-secondary)]">
                          {plan.disclaimer}
                        </GlassCard>

                        <ol className="space-y-2.5">
                          {plan.steps.map((s) => {
                            const validated = Boolean(s.doctorValidatedAt);
                            const athleteDone = Boolean(s.athleteDoneAt);
                            return (
                              <li key={s.id}>
                                <GlassCard
                                  variant="subtle"
                                  padding="sm"
                                  className="flex flex-wrap items-start justify-between gap-3"
                                >
                                  <div className="flex items-start gap-3">
                                    <span
                                      className={`mt-0.5 h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                                        validated
                                          ? 'bg-[#053320] text-white'
                                          : athleteDone
                                          ? 'bg-[#A23F00] text-white'
                                          : 'bg-[var(--tp-surface-hover)] text-[var(--tp-text-secondary)] border border-[var(--tp-glass-border)]'
                                      }`}
                                    >
                                      {validated ? <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> : s.stepOrder}
                                    </span>
                                    <div>
                                      <p className="text-sm font-semibold text-[var(--tp-text-primary)]">
                                        Étape {s.stepOrder} · {s.label}
                                      </p>
                                      {s.criteria && <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5">{s.criteria}</p>}
                                      <div className="flex flex-wrap gap-3 mt-1.5 text-[11px]">
                                        <span
                                          className={`inline-flex items-center gap-1 ${
                                            athleteDone
                                              ? 'text-[var(--tp-status-success-text)] font-semibold'
                                              : 'text-[var(--tp-text-muted)]'
                                          }`}
                                        >
                                          {athleteDone && <Check className="h-3.5 w-3.5" strokeWidth={1.75} />}
                                          {athleteDone ? 'Effectuée par vous' : 'Non cochée'}
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-1 ${
                                            validated
                                              ? 'text-[#053320] font-bold'
                                              : 'text-[var(--tp-status-warning-text)]'
                                          }`}
                                        >
                                          {validated && <Check className="h-3.5 w-3.5" strokeWidth={1.75} />}
                                          {validated ? 'Validée par le médecin' : 'En attente de validation'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <GlassButton
                                    type="button"
                                    variant={athleteDone ? 'secondary' : 'ghost'}
                                    size="sm"
                                    onClick={() => toggleStep(s.id, !athleteDone)}
                                  >
                                    {athleteDone ? 'Effectuée' : 'Marquer effectuée'}
                                  </GlassButton>
                                </GlassCard>
                              </li>
                            );
                          })}
                        </ol>
                      </GlassCard>
                    );
                  })
                )}
              </section>
            )}

            {activeTab === 'dossier' && (
              <section className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  Dossier médical sportif longitudinal
                </h2>
                {followup?.medicalRecord ? (
                  <GlassCard className="space-y-2.5">
                    <p className="text-xs text-[var(--tp-accent-cyan)]">
                      Mis à jour par {followup.medicalRecord.lastUpdatedByDoctorName} ·{' '}
                      {formatDateFr(followup.medicalRecord.updatedAt)}
                    </p>
                    <p className="text-sm text-[var(--tp-text-primary)]">
                      <strong>Synthèse clinique :</strong> {followup.medicalRecord.clinicalSummary}
                    </p>
                    {followup.medicalRecord.contraindications && (
                      <p className="text-sm text-[var(--tp-status-warning-text)]">
                        <strong>Vigilances et restrictions :</strong> {followup.medicalRecord.contraindications}
                      </p>
                    )}
                    {followup.medicalRecord.fitnessGuidance && (
                      <p className="text-sm text-[var(--tp-text-secondary)]">
                        <strong className="text-[var(--tp-text-primary)]">Orientation pratique :</strong>{' '}
                        {followup.medicalRecord.fitnessGuidance}
                      </p>
                    )}
                  </GlassCard>
                ) : (
                  <EmptyState
                    icon={<FolderHeart className="h-5 w-5" strokeWidth={1.75} />}
                    title="Dossier médical vierge"
                    description="Votre dossier longitudinal se construit à la clôture de chaque consultation avec un médecin vérifié."
                    actionHref="/medecins"
                    actionLabel="Choisir un médecin"
                  />
                )}

                <div className="space-y-3">
                  {followup?.entries?.map((entry) => (
                    <GlassCard key={entry.id} padding="sm" className="space-y-1.5">
                      <div className="flex justify-between text-xs text-[var(--tp-text-muted)]">
                        <span className="font-bold text-[var(--tp-accent-cyan)]">{entry.doctorName}</span>
                        <span>{formatDateFr(entry.createdAt)}</span>
                      </div>
                      <p className="text-sm text-[var(--tp-text-primary)]">
                        <strong>Compte-rendu :</strong> {entry.summary}
                      </p>
                      <p className="text-sm text-[var(--tp-text-secondary)]">
                        <strong className="text-[var(--tp-text-primary)]">Recommandations :</strong> {entry.recommendations}
                      </p>
                    </GlassCard>
                  ))}
                </div>
              </section>
            )}

            {activeTab === 'library' && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {articles.length === 0 ? (
                  <div className="md:col-span-2">
                    <EmptyState
                      icon={<BookOpen className="h-5 w-5" strokeWidth={1.75} />}
                      title="Aucun guide disponible"
                      description="Les fiches de prévention apparaîtront ici dès leur publication."
                    />
                  </div>
                ) : (
                  articles.map((art) => (
                    <GlassCard as="article" key={art.id} className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
                        <BookOpen className="w-4 h-4" strokeWidth={1.75} />
                        <span>{art.category}</span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">{art.title}</h3>
                      <p className="text-xs font-medium text-[var(--tp-text-primary)]">{art.summary}</p>
                      <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{art.content}</p>
                      <p className="text-[11px] text-[var(--tp-status-success-text)] flex items-center gap-1 pt-1">
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} /> {art.reviewer_name}
                      </p>
                    </GlassCard>
                  ))
                )}
              </section>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
