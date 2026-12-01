'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  Lock,
  Moon,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MetricBubble } from '@/components/ui/MetricBubble';
import { PageHeader } from '@/components/ui/PageHeader';
import { SmoothTrendChart } from '@/components/ui/SmoothTrendChart';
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

  async function loadAll() {
    const [logsRes, folRes, artRes] = await Promise.all([
      apiFetch<{ logs: TrainingLog[]; signals: PreventionSignal[] }>('/api/athlete/training-logs'),
      apiFetch<FollowupPayload>('/api/athlete/followup'),
      apiFetch<{ articles: PreventionArticle[] }>('/api/public/prevention'),
    ]);
    setLogs(logsRes.logs || []);
    setSignals(logsRes.signals || []);
    setFollowup(folRes);
    setArticles(artRes.articles || []);
  }

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  async function handleAddLog(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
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
    } finally {
      setSaving(false);
    }
  }

  async function toggleStep(stepId: string, done: boolean) {
    await apiFetch('/api/athlete/return-to-sport', {
      method: 'POST',
      body: { stepId, done },
    });
    const folRes = await apiFetch<FollowupPayload>('/api/athlete/followup');
    setFollowup(folRes);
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
    if (!slice.length) return '—';
    const avg = slice.reduce((acc, l) => acc + l.rpe_intensity, 0) / slice.length;
    return avg.toFixed(1);
  }, [logs]);
  const avgSleep = useMemo(() => {
    const slice = logs.slice(0, 7);
    if (!slice.length) return '—';
    const avg = slice.reduce((acc, l) => acc + l.sleep_score, 0) / slice.length;
    return avg.toFixed(1);
  }, [logs]);

  return (
    <AppShell requireAuthRole="athlete">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Données strictement privées"
          title="Suivi & prévention"
          subtitle="Journal d’entraînement, courbes lissées, signaux de vigilance non diagnostiques, reprise après blessure et dossier médical."
          backHref="/sportif"
          rightSlot={
            <GlassLinkButton href="/medecins" variant="primary" size="md">
              Avis médical (10 000 FCFA)
            </GlassLinkButton>
          }
        />

        {/* Calendrier hebdomadaire avec jour actif en cyan + Bulles de métriques */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-semibold text-[var(--tp-accent-cyan)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Vous décidez quoi partager au médecin
              </span>
              <span className="font-mono tabular-nums text-[var(--tp-text-secondary)]">
                Date active : {formatDateFr(sessionDate)}
              </span>
            </div>
            <WeeklyCalendarStrip
              selectedDate={sessionDate}
              onSelectDate={setSessionDate}
              highlightedDates={highlightedDates}
            />
          </div>

          <div className="lg:col-span-6 grid grid-cols-3 gap-3 items-center">
            <MetricBubble
              icon={<Clock className="w-5 h-5" />}
              value={weeklyMinutes}
              unit="min"
              label="Volume récent"
            />
            <MetricBubble
              highlighted
              icon={<Flame className="w-5 h-5" />}
              value={avgRpe}
              unit="/10"
              label="Intensité RPE"
            />
            <MetricBubble
              icon={<Moon className="w-5 h-5" />}
              value={avgSleep}
              unit="/5"
              label="Sommeil moyen"
            />
          </div>
        </div>

        {/* Onglets pilules */}
        <GlassCard padding="sm">
          <div className="flex flex-wrap gap-2">
            {[
              ['journal', 'Journal d’entraînement'],
              ['trends', `Courbes & signaux (${signals.length})`],
              ['reprise', 'Retour après blessure'],
              ['dossier', 'Mon dossier médical'],
              ['library', 'Bibliothèque prévention'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveTab(k as typeof activeTab)}
                className={`min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-pill)] text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === k
                    ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] font-bold shadow-[var(--tp-shadow-cta)]'
                    : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Signaux de vigilance */}
        {signals.length > 0 && (
          <section className="space-y-3">
            {signals.map((sig) => (
              <GlassCard
                key={sig.id}
                variant="elevated"
                padding="sm"
                className={`space-y-2 ${
                  sig.severity === 'attention' ? 'border-[var(--tp-status-warning-border)]' : ''
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--tp-status-warning-text)]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{sig.title}</span>
                </div>
                <p className="text-sm text-[var(--tp-text-primary)]">{sig.message}</p>
                <p className="text-[11px] text-[var(--tp-text-muted)] italic">{sig.disclaimer}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <GlassButton type="button" variant="ghost" size="sm" onClick={() => setActiveTab('library')}>
                    Lire les conseils de prévention
                  </GlassButton>
                  <GlassLinkButton href="/medecins" variant="primary" size="sm">
                    Demander un avis à un médecin / kiné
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
                  <ClipboardList className="w-5 h-5 text-[var(--tp-accent-cyan)]" />
                  Saisir une séance / un match
                </h2>
                {msg && (
                  <div className="tp-badge-success rounded-[var(--tp-radius-inner)] p-3 text-xs font-medium">
                    {msg}
                  </div>
                )}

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

                <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--tp-text-primary)] cursor-pointer min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={hasDiscomfort}
                    onChange={(e) => setHasDiscomfort(e.target.checked)}
                    className="h-4 w-4 shrink-0"
                  />
                  <span>Signaler une douleur ou gêne pendant/après la séance</span>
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
                    Statistiques libres (ex. minutes jouées)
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
                Historique des séances ({logs.length})
              </h2>
              {logs.length === 0 ? (
                <GlassCard className="text-sm text-[var(--tp-text-secondary)]">
                  Aucune séance enregistrée. Saisissez votre premier entraînement pour suivre vos tendances.
                </GlassCard>
              ) : (
                logs.map((l) => (
                  <GlassCard key={l.id} padding="sm" className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-sm text-[var(--tp-text-primary)]">
                        {formatDateFr(l.session_date)} · {l.sport} ({l.session_type})
                      </strong>
                      <span className="tp-badge-cyan text-xs font-semibold px-3 py-1 font-mono tabular-nums">
                        {l.duration_minutes} min · RPE {l.rpe_intensity}/10
                      </span>
                    </div>
                    <p className="text-xs text-[var(--tp-text-secondary)]">
                      Fatigue {l.fatigue_score}/5 · Sommeil {l.sleep_score}/5 · Récupération {l.recovery_score}/5
                    </p>
                    {l.has_discomfort && (
                      <span className="tp-badge-warning inline-block text-xs font-semibold px-2.5 py-1">
                        Gêne signalée : {l.body_part?.replace(/_/g, ' ')} ({l.discomfort_level}/10)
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
          <GlassCard as="section" variant="elevated" className="space-y-4">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 text-[var(--tp-text-primary)]">
              <Activity className="w-5 h-5 text-[var(--tp-accent-cyan)]" />
              Évolution de la charge, fatigue et récupération
            </h2>
            {chartData.length < 2 ? (
              <p className="text-sm text-[var(--tp-text-secondary)]">
                Ajoutez au moins 2 séances dans le journal pour afficher vos courbes de tendance lissées.
              </p>
            ) : (
              <SmoothTrendChart data={chartData} />
            )}
            <p className="text-xs text-[var(--tp-text-muted)]">
              Rappel : ces tendances sont indicatives et restent strictement privées tant que vous ne les partagez pas
              explicitement lors d’une consultation médicale.
            </p>
          </GlassCard>
        )}

        {activeTab === 'reprise' && (
          <section className="space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
              Parcours de retour après blessure
            </h2>
            {!followup?.returnToSportPlans?.length ? (
              <GlassCard className="text-sm text-[var(--tp-text-secondary)]">
                Aucun plan de retour après blessure actif. Lors d’une consultation, votre médecin ou kinésithérapeute
                peut créer vos étapes progressives ici.
              </GlassCard>
            ) : (
              followup.returnToSportPlans.map((plan) => (
                <GlassCard key={plan.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">{plan.title}</h3>
                      <p className="text-xs text-[var(--tp-text-secondary)]">
                        Prescrit et supervisé par {plan.doctorName}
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
                  <GlassCard variant="subtle" padding="sm" className="text-xs text-[var(--tp-text-secondary)]">
                    {plan.disclaimer}
                  </GlassCard>
                  <div className="space-y-2">
                    {plan.steps.map((s) => (
                      <GlassCard
                        key={s.id}
                        variant="subtle"
                        padding="sm"
                        className="flex flex-wrap items-start justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[var(--tp-text-primary)]">
                            Étape {s.stepOrder} · {s.label}
                          </p>
                          {s.criteria && <p className="text-xs text-[var(--tp-text-secondary)]">{s.criteria}</p>}
                          <div className="flex flex-wrap gap-3 mt-1.5 text-[11px]">
                            <span
                              className={
                                s.athleteDoneAt
                                  ? 'text-[var(--tp-status-success-text)] font-semibold'
                                  : 'text-[var(--tp-text-muted)]'
                              }
                            >
                              {s.athleteDoneAt ? '✓ Effectuée par vous' : 'Non cochée'}
                            </span>
                            <span
                              className={
                                s.doctorValidatedAt
                                  ? 'text-[var(--tp-accent-cyan)] font-bold'
                                  : 'text-[var(--tp-status-warning-text)]'
                              }
                            >
                              {s.doctorValidatedAt ? '✓ Validée par le médecin' : 'En attente validation praticien'}
                            </span>
                          </div>
                        </div>
                        <GlassButton
                          type="button"
                          variant={s.athleteDoneAt ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => toggleStep(s.id, !s.athleteDoneAt)}
                        >
                          {s.athleteDoneAt ? 'Validé' : 'Marquer fait'}
                        </GlassButton>
                      </GlassCard>
                    ))}
                  </div>
                </GlassCard>
              ))
            )}
          </section>
        )}

        {activeTab === 'dossier' && (
          <section className="space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
              Dossier médical sportif longitudinal
            </h2>
            {followup?.medicalRecord ? (
              <GlassCard variant="elevated" className="space-y-2.5">
                <p className="text-xs text-[var(--tp-accent-cyan)]">
                  Dernière mise à jour par {followup.medicalRecord.lastUpdatedByDoctorName} ·{' '}
                  {formatDateFr(followup.medicalRecord.updatedAt)}
                </p>
                <p className="text-sm text-[var(--tp-text-primary)]">
                  <strong>Synthèse clinique :</strong> {followup.medicalRecord.clinicalSummary}
                </p>
                {followup.medicalRecord.contraindications && (
                  <p className="text-sm text-[var(--tp-status-warning-text)]">
                    <strong>Vigilances / restrictions :</strong> {followup.medicalRecord.contraindications}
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
              <GlassCard className="text-sm text-[var(--tp-text-secondary)]">
                Votre dossier médical longitudinal sera enrichi par les médecins à la clôture de chaque consultation.
              </GlassCard>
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
            {articles.map((art) => (
              <GlassCard as="article" key={art.id} className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
                  <BookOpen className="w-4 h-4" />
                  <span>{art.category}</span>
                </div>
                <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">{art.title}</h3>
                <p className="text-xs font-medium text-[var(--tp-text-primary)]">{art.summary}</p>
                <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{art.content}</p>
                <p className="text-[11px] text-[var(--tp-status-success-text)] flex items-center gap-1 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {art.reviewer_name}
                </p>
              </GlassCard>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}
