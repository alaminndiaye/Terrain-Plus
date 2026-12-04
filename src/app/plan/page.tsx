'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Lock,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';
import { getCachedSession } from '@/lib/sessionCache';

interface DoctorOption {
  id: string;
  publicName: string;
  specialtyName: string;
  city: string;
}

interface AthleteCaseOption {
  id: string;
  reference: string;
  doctorId?: string;
  doctorName: string;
}

interface PlanStepItem {
  id: string;
  stepOrder: number;
  label: string;
  criteria: string;
  athleteDoneAt: string | null;
  athleteNote: string;
  doctorValidatedAt: string | null;
  doctorNote?: string;
}

interface PlanItem {
  id: string;
  title: string;
  status: string;
  doctorName: string;
  clearedAt?: string | null;
  steps: PlanStepItem[];
}

interface DraftStep {
  label: string;
  durationLabel: string;
  criteria: string;
}

interface PlanTemplate {
  id: string;
  label: string;
  summary: string;
  title: string;
  weeklyFrequency: string;
  objective: string;
  steps: DraftStep[];
}

const PLAN_TEMPLATES: PlanTemplate[] = [
  {
    id: 'cheville',
    label: 'Reprise entorse cheville',
    summary: '3 phases progressives · stabilité & appuis',
    title: 'Reprise progressive après entorse de cheville',
    weeklyFrequency: '3 séances / semaine',
    objective: 'Retrouver une cheville stable sans douleur ni gonflement avant la reprise collective.',
    steps: [
      {
        label: 'Mobilité cheville et appui unipodal doux',
        durationLabel: 'Semaine 1',
        criteria: '25 min max, zéro douleur à la marche',
      },
      {
        label: 'Proprioception et footing en ligne sur sol plat',
        durationLabel: 'Semaine 2',
        criteria: '35 min, aucune gêne le lendemain matin',
      },
      {
        label: 'Changements de direction contrôlés et reprise partielle',
        durationLabel: 'Semaine 3',
        criteria: 'Tests d’appuis validés avec le praticien',
      },
    ],
  },
  {
    id: 'course',
    label: 'Reprise course progressive',
    summary: 'Fractionnement doux & charge aérobie',
    title: 'Reprise progressive de la course à pied',
    weeklyFrequency: '3 séances / semaine',
    objective: 'Reconstruire le volume de course sans réveil tendineux ou articulaire.',
    steps: [
      {
        label: 'Alternance marche rapide et trot léger',
        durationLabel: 'Semaines 1–2',
        criteria: '30 min, RPE <= 4/10',
      },
      {
        label: 'Course continue en aisance respiratoire',
        durationLabel: 'Semaine 3',
        criteria: '40 min continues sans gêne',
      },
      {
        label: 'Intégration d’accélérations progressives',
        durationLabel: 'Semaine 4',
        criteria: 'Récupération complète sous 24 h',
      },
    ],
  },
  {
    id: 'genou',
    label: 'Renforcement genou',
    summary: 'Quadriceps, ischios & contrôle des sauts',
    title: 'Renforcement et reprise appuis genou',
    weeklyFrequency: '3 séances / semaine',
    objective: 'Sécuriser l’articulation du genou lors des décélérations et réceptions.',
    steps: [
      {
        label: 'Renforcement isométrique et vélo sans résistance',
        durationLabel: 'Semaines 1–2',
        criteria: '30 min, amplitude indolore',
      },
      {
        label: 'Squats contrôlés, fentes et travail excentrique',
        durationLabel: 'Semaines 3–4',
        criteria: 'Symétrie droite/gauche ressentie',
      },
      {
        label: 'Réceptions bipodales puis unipodales guidées',
        durationLabel: 'Semaine 5',
        criteria: 'Validation clinique avant opposition',
      },
    ],
  },
  {
    id: 'condition',
    label: 'Remise en condition générale',
    summary: 'Cardio, gainage & tolérance à l’effort',
    title: 'Remise en condition physique générale',
    weeklyFrequency: '4 séances / semaine',
    objective: 'Revenir au rythme d’entraînement habituel après une coupure prolongée.',
    steps: [
      {
        label: 'Endurance fondamentale et gainage de base',
        durationLabel: 'Semaine 1',
        criteria: '40 min, RPE 4–5/10',
      },
      {
        label: 'Montée en intensité technique spécifique',
        durationLabel: 'Semaine 2',
        criteria: '55 min, fatigue matinale <= 3/5',
      },
      {
        label: 'Séances complètes au rythme du groupe',
        durationLabel: 'Semaine 3',
        criteria: 'Tolérance validée sur 2 semaines',
      },
    ],
  },
];

const INITIAL_STEPS: DraftStep[] = [
  {
    label: 'Mobilité et reprise douce sans douleur',
    durationLabel: 'Semaine 1',
    criteria: '30 min max, RPE <= 4/10',
  },
  {
    label: 'Renforcement progressif terrain',
    durationLabel: 'Semaine 2',
    criteria: '45 min, zéro gêne le lendemain',
  },
];

function getPlanStatusInfo(plan: PlanItem): { label: string; toneClass: string } {
  if (plan.status === 'medical_clearance_granted') {
    return { label: 'Reprise médicale validée', toneClass: 'tp-badge-success' };
  }
  if (plan.status === 'archived') {
    return { label: 'Proposition archivée', toneClass: 'tp-badge-danger' };
  }
  if (plan.title.startsWith('Approuvé médecin ·')) {
    return { label: 'Approuvé par le médecin', toneClass: 'tp-badge-success' };
  }
  if (plan.title.startsWith('Ajusté médecin ·')) {
    return { label: 'Ajusté par le médecin', toneClass: 'tp-badge-warning' };
  }
  return { label: 'En attente d’avis médical', toneClass: 'tp-badge-warning' };
}

function PlanPageContent() {
  const searchParams = useSearchParams();
  const initialViewParam = searchParams.get('vue');

  const [activeView, setActiveView] = useState<'all' | 'programme' | 'tarifs'>(
    initialViewParam === 'tarifs'
      ? 'tarifs'
      : initialViewParam === 'programme'
      ? 'programme'
      : 'all'
  );
  const [role, setRole] = useState<'athlete' | 'doctor' | 'admin' | null>(null);
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [cases, setCases] = useState<AthleteCaseOption[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState('');
  const [caseId, setCaseId] = useState('');
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('');
  const [weeklyFrequency, setWeeklyFrequency] = useState('3 séances / semaine');
  const [steps, setSteps] = useState<DraftStep[]>(INITIAL_STEPS);

  const [stepNotes, setStepNotes] = useState<Record<string, string>>({});
  const [togglingStepId, setTogglingStepId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sess = await getCachedSession();
      if (!sess.authenticated || !sess.user) {
        setRole(null);
        return;
      }
      setRole(sess.user.role);

      if (sess.user.role === 'athlete') {
        const [docRes, caseRes, followRes] = await Promise.all([
          apiFetch<{ doctors: DoctorOption[] }>('/api/public/doctors'),
          apiFetch<{ cases: AthleteCaseOption[] }>('/api/athlete/cases'),
          apiFetch<{ returnToSportPlans: PlanItem[] }>('/api/athlete/followup'),
        ]);
        const docList = docRes.doctors || [];
        setDoctors(docList);
        if (docList[0]?.id) {
          setDoctorId((prev) => prev || docList[0].id);
        }
        setCases(caseRes.cases || []);
        setPlans(followRes.returnToSportPlans || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function applyTemplate(template: PlanTemplate) {
    setSelectedTemplateId(template.id);
    setTitle(template.title);
    setWeeklyFrequency(template.weeklyFrequency);
    setObjective(template.objective);
    setSteps(template.steps.map((s) => ({ ...s })));
    setNotice(`Modèle « ${template.label} » appliqué. Vous pouvez l’ajuster avant envoi.`);
  }

  function resetBuilder() {
    setSelectedTemplateId(null);
    setTitle('');
    setObjective('');
    setWeeklyFrequency('3 séances / semaine');
    setSteps(INITIAL_STEPS.map((s) => ({ ...s })));
    setNotice(null);
  }

  function addStep() {
    if (steps.length >= 5) return;
    setSteps((prev) => [...prev, { label: '', durationLabel: `Semaine ${prev.length + 1}`, criteria: '' }]);
  }

  function removeStep(idx: number) {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateStep(idx: number, key: keyof DraftStep, value: string) {
    setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, [key]: value } : s)));
  }

  async function handlePropose(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const cleanSteps = steps
        .map((s) => ({
          label: s.label.trim(),
          durationLabel: s.durationLabel.trim(),
          criteria: s.criteria.trim(),
        }))
        .filter((s) => s.label.length >= 3);
      if (cleanSteps.length === 0) {
        throw new Error('Ajoutez au moins une étape de minimum 3 caractères.');
      }
      const res = await apiFetch<{ notice: string }>('/api/athlete/plans/propose', {
        method: 'POST',
        body: {
          doctorId,
          caseId: caseId || null,
          title,
          objective,
          weeklyFrequency,
          steps: cleanSteps,
        },
      });
      setNotice(res.notice);
      setSelectedTemplateId(null);
      setTitle('');
      setObjective('');
      setCaseId('');
      setSteps(INITIAL_STEPS.map((s) => ({ ...s })));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de soumettre votre proposition.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStep(step: PlanStepItem) {
    if (step.doctorValidatedAt) return;
    const nextDone = !step.athleteDoneAt;
    const note = (stepNotes[step.id] ?? step.athleteNote ?? '').trim();

    setTogglingStepId(step.id);
    setError(null);
    try {
      const res = await apiFetch<{ athleteDoneAt: string | null; notice: string }>(
        '/api/athlete/return-to-sport',
        {
          method: 'POST',
          body: {
            stepId: step.id,
            done: nextDone,
            note,
          },
        }
      );
      setPlans((prev) =>
        prev.map((plan) => ({
          ...plan,
          steps: plan.steps.map((st) =>
            st.id === step.id
              ? {
                  ...st,
                  athleteDoneAt: res.athleteDoneAt,
                  athleteNote: note,
                }
              : st
          ),
        }))
      );
      setNotice(
        nextDone
          ? 'Étape marquée comme réalisée. Votre médecin voit votre avancement.'
          : 'Étape remise en cours.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de mettre à jour cette étape.');
    } finally {
      setTogglingStepId(null);
    }
  }

  const showProgramme = activeView === 'all' || activeView === 'programme';
  const showTarifs = activeView === 'all' || activeView === 'tarifs';

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-6">
        <PageHeader
          backHref={role === 'athlete' ? '/sportif' : role === 'doctor' ? '/medecin' : '/presentation'}
          eyebrow="Programme sportif & formules"
          title="Plans Terrain+"
          subtitle="Deux outils distincts au même endroit : proposez un programme sportif structuré à votre médecin du sport, ou comparez les formules d’accès Terrain+."
          rightSlot={
            <div
              role="tablist"
              aria-label="Affichage de la page Plans"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[var(--tp-radius-btn)] bg-[var(--tp-glass-bg-subtle)] border border-[var(--tp-glass-border)]"
            >
              {(
                [
                  { id: 'all', label: 'Vue complète' },
                  { id: 'programme', label: 'Programme sportif' },
                  { id: 'tarifs', label: 'Formules & Tarifs' },
                ] as const
              ).map((tab) => {
                const active = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveView(tab.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-[var(--tp-radius-btn)] transition-colors cursor-pointer min-h-[36px] ${
                      active
                        ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)]'
                        : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          }
        />

        {error && <ErrorBanner message={error} onRetry={loadData} />}
        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

        {/* Section 1: Programme sportif proposé au médecin */}
        {showProgramme && (
          <section aria-label="Programme sportif proposé au médecin" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--tp-accent-cyan)]">
                  Volet 1 · Suivi collaboratif patient-médecin
                </p>
                <h2 className="font-display text-xl font-extrabold text-[var(--tp-text-primary)]">
                  Proposer un programme sportif à votre médecin
                </h2>
              </div>
              {activeView === 'programme' && (
                <button
                  type="button"
                  onClick={() => setActiveView('tarifs')}
                  className="text-xs font-bold text-[var(--tp-accent-cyan)] hover:underline cursor-pointer"
                >
                  Voir les formules &amp; tarifs (0 F / 5 000 F / 10 000 F) →
                </button>
              )}
            </div>

            {loading ? (
              <div className="space-y-4">
                <SkeletonCard rows={4} />
                <SkeletonCard rows={3} />
              </div>
            ) : role === 'athlete' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <GlassCard className="lg:col-span-7 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="h-10 w-10 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                        <ClipboardCheck className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <div>
                        <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                          Construire votre proposition
                        </h3>
                        <p className="text-xs text-[var(--tp-text-secondary)]">
                          Le praticien reçoit votre plan, peut l’ajuster et reste seul habilité à valider la reprise médicale.
                        </p>
                      </div>
                    </div>
                    {selectedTemplateId && (
                      <button
                        type="button"
                        onClick={resetBuilder}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Réinitialiser</span>
                      </button>
                    )}
                  </div>

                  {/* Modèles prêts à l'emploi en 1 clic */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--tp-text-secondary)]">
                      <Sparkles className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <span>Modèles prêts en 1 clic</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PLAN_TEMPLATES.map((tpl) => {
                        const isSelected = selectedTemplateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className={`text-left p-2.5 rounded-[var(--tp-radius-inner)] border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--tp-accent-primary-soft)] border-[var(--tp-glass-border-active)]'
                                : 'bg-[var(--tp-glass-bg-subtle)] border-[var(--tp-glass-border)] hover:border-[var(--tp-glass-border-active)]'
                            }`}
                          >
                            <p className="text-xs font-bold text-[var(--tp-text-primary)]">{tpl.label}</p>
                            <p className="text-[11px] text-[var(--tp-text-muted)] mt-0.5">{tpl.summary}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {doctors.length === 0 ? (
                    <EmptyState
                      icon={<ShieldCheck className="h-5 w-5" strokeWidth={1.75} />}
                      title="Aucun médecin vérifié disponible"
                      description="Dès qu’un praticien de l’Ordre National des Médecins du Sénégal (ONMSN) est actif, vous pourrez lui adresser une proposition de plan."
                    />
                  ) : (
                    <form onSubmit={handlePropose} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Médecin destinataire *
                          </label>
                          <select
                            required
                            value={doctorId}
                            onChange={(e) => setDoctorId(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                          >
                            {doctors.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.publicName} · {d.specialtyName} ({d.city})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Dossier lié (optionnel)
                          </label>
                          <select
                            value={caseId}
                            onChange={(e) => setCaseId(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                          >
                            <option value="">Aucun dossier spécifique</option>
                            {cases.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.reference} · {c.doctorName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Titre du plan proposé *
                          </label>
                          <input
                            required
                            minLength={5}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex. Reprise course après entorse"
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Rythme souhaité *
                          </label>
                          <input
                            required
                            minLength={2}
                            value={weeklyFrequency}
                            onChange={(e) => setWeeklyFrequency(e.target.value)}
                            placeholder="Ex. 3 séances / semaine"
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Objectif et contraintes terrain *
                        </label>
                        <textarea
                          required
                          minLength={5}
                          rows={2}
                          value={objective}
                          onChange={(e) => setObjective(e.target.value)}
                          placeholder="Ex. Reprendre l’entraînement collectif dans 3 semaines sans douleur à la cheville."
                          className="w-full px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-[var(--tp-text-muted)]">
                            Étapes proposées ({steps.length}/5)
                          </p>
                          {steps.length < 5 && (
                            <button
                              type="button"
                              onClick={addStep}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--tp-accent-cyan)] hover:underline min-h-[36px] px-2 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                              <span>Ajouter une étape</span>
                            </button>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          {steps.map((s, idx) => (
                            <div key={idx} className="tp-glass-subtle p-3 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[var(--tp-text-primary)]">
                                  Étape {idx + 1}
                                </span>
                                {steps.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeStep(idx)}
                                    aria-label={`Supprimer l’étape ${idx + 1}`}
                                    className="text-xs text-[var(--tp-status-danger-text)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    <span>Retirer</span>
                                  </button>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input
                                  required
                                  minLength={3}
                                  value={s.label}
                                  onChange={(e) => updateStep(idx, 'label', e.target.value)}
                                  placeholder="Libellé de l’étape *"
                                  className="sm:col-span-2 w-full min-h-[42px] px-3 py-2 text-sm"
                                />
                                <input
                                  value={s.durationLabel}
                                  onChange={(e) => updateStep(idx, 'durationLabel', e.target.value)}
                                  placeholder="Durée (ex. Semaine 1)"
                                  className="w-full min-h-[42px] px-3 py-2 text-xs"
                                />
                              </div>
                              <input
                                value={s.criteria}
                                onChange={(e) => updateStep(idx, 'criteria', e.target.value)}
                                placeholder="Critère ou repère (ex. 30 min max, zéro gêne le lendemain)"
                                className="w-full min-h-[40px] px-3 py-1.5 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <GlassButton type="submit" disabled={submitting} fullWidth size="lg" variant="primary">
                        <Send className="h-4 w-4" strokeWidth={1.75} />
                        <span>{submitting ? 'Transmission au médecin...' : 'Proposer ce plan au médecin'}</span>
                      </GlassButton>
                    </form>
                  )}
                </GlassCard>

                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                      Mes plans proposés &amp; suivis ({plans.length})
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--tp-text-muted)]">
                      Suivi direct
                    </span>
                  </div>

                  {plans.length === 0 ? (
                    <EmptyState
                      icon={<ClipboardCheck className="h-5 w-5" strokeWidth={1.75} />}
                      title="Aucun plan enregistré"
                      description="Choisissez un modèle ci-contre ou personnalisez vos étapes pour soumettre votre premier programme."
                    />
                  ) : (
                    plans.map((plan) => {
                      const doneCount = plan.steps.filter(
                        (st) => Boolean(st.doctorValidatedAt || st.athleteDoneAt)
                      ).length;
                      const pct = plan.steps.length ? Math.round((doneCount / plan.steps.length) * 100) : 0;
                      const statusInfo = getPlanStatusInfo(plan);
                      const doctorReviewNote = plan.steps.find((st) => st.doctorNote)?.doctorNote || '';
                      const isArchived = plan.status === 'archived';

                      return (
                        <GlassCard key={plan.id} padding="md" className="space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                                {plan.title}
                              </h4>
                              <p className="text-xs text-[var(--tp-text-secondary)]">
                                Praticien : {plan.doctorName}
                              </p>
                            </div>
                            <span className={`px-2.5 py-1 text-[11px] font-bold shrink-0 ${statusInfo.toneClass}`}>
                              {statusInfo.label}
                            </span>
                          </div>

                          {doctorReviewNote && (
                            <div className="p-2.5 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border-active)] text-xs space-y-0.5">
                              <p className="font-bold text-[var(--tp-accent-cyan)]">Avis du praticien</p>
                              <p className="text-[var(--tp-text-primary)] leading-relaxed">{doctorReviewNote}</p>
                            </div>
                          )}

                          <TouchlineMarker
                            percent={pct}
                            label="Avancement"
                            valueLabel={`${doneCount}/${plan.steps.length} étapes`}
                          />

                          <ul className="space-y-2 text-xs">
                            {plan.steps.map((st) => {
                              const isDoctorValidated = Boolean(st.doctorValidatedAt);
                              const isAthleteDone = Boolean(st.athleteDoneAt);
                              const busyStep = togglingStepId === st.id;

                              return (
                                <li key={st.id} className="tp-glass-subtle p-2.5 space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-start gap-2 min-w-0">
                                      {isDoctorValidated ? (
                                        <CheckCircle2
                                          className="h-4 w-4 shrink-0 mt-0.5 text-[var(--tp-status-success-text)]"
                                          strokeWidth={1.75}
                                        />
                                      ) : isAthleteDone ? (
                                        <CheckCircle2
                                          className="h-4 w-4 shrink-0 mt-0.5 text-[var(--tp-accent-cyan)]"
                                          strokeWidth={1.75}
                                        />
                                      ) : (
                                        <Circle
                                          className="h-4 w-4 shrink-0 mt-0.5 text-[var(--tp-text-muted)]"
                                          strokeWidth={1.75}
                                        />
                                      )}
                                      <div className="min-w-0">
                                        <p className="font-semibold text-[var(--tp-text-primary)]">
                                          {st.stepOrder}. {st.label}
                                        </p>
                                        {st.criteria && (
                                          <p className="text-[11px] text-[var(--tp-text-secondary)] mt-0.5">
                                            {st.criteria}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    {isDoctorValidated ? (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--tp-status-success-text)] shrink-0">
                                        <Lock className="h-3 w-3" strokeWidth={1.75} />
                                        <span>Validé médecin</span>
                                      </span>
                                    ) : !isArchived ? (
                                      <button
                                        type="button"
                                        disabled={busyStep}
                                        onClick={() => handleToggleStep(st)}
                                        className={`px-2.5 py-1 text-[11px] font-bold rounded-[var(--tp-radius-btn)] border shrink-0 transition-colors cursor-pointer min-h-[32px] ${
                                          isAthleteDone
                                            ? 'bg-[var(--tp-accent-primary-soft)] border-[var(--tp-glass-border-active)] text-[var(--tp-accent-cyan)]'
                                            : 'bg-[var(--tp-glass-bg)] border-[var(--tp-glass-border)] text-[var(--tp-text-primary)] hover:border-[var(--tp-glass-border-active)]'
                                        }`}
                                      >
                                        {busyStep
                                          ? 'Enregistrement...'
                                          : isAthleteDone
                                          ? 'Fait · annuler'
                                          : 'Marquer fait'}
                                      </button>
                                    ) : null}
                                  </div>

                                  {!isDoctorValidated && !isArchived && (
                                    <input
                                      type="text"
                                      value={stepNotes[st.id] ?? st.athleteNote ?? ''}
                                      onChange={(e) =>
                                        setStepNotes((prev) => ({ ...prev, [st.id]: e.target.value }))
                                      }
                                      placeholder="Ressenti / note rapide avant de cocher (optionnel)..."
                                      className="w-full min-h-[34px] px-2.5 py-1 text-[11px]"
                                    />
                                  )}
                                </li>
                              );
                            })}
                          </ul>

                          <p className="text-[11px] text-[var(--tp-text-muted)] pt-1 border-t border-[var(--tp-divider)]">
                            Votre coche informe le praticien ; seul le médecin vérifié ONMSN valide la reprise finale.
                          </p>
                        </GlassCard>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <GlassCard className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <h3 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      {role === 'doctor'
                        ? 'Espace praticien : acceptez, ajustez ou archivez les plans patients'
                        : 'Créez un compte sportif gratuit pour proposer votre programme'}
                    </h3>
                    <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                      {role === 'doctor'
                        ? 'Les programmes proposés par vos sportifs apparaissent dans leurs dossiers actifs et directement lorsque vous scannez leur QR passeport.'
                        : 'Utilisez nos 4 modèles prêts à l’emploi (cheville, course, genou, remise en condition) et transmettez votre plan à un médecin du sport vérifié de l’Ordre National des Médecins du Sénégal (ONMSN).'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {role === 'doctor' ? (
                      <>
                        <GlassLinkButton href="/medecin/scanner" variant="primary" size="md">
                          Scanner un patient
                        </GlassLinkButton>
                        <GlassLinkButton href="/medecin" variant="ghost" size="md">
                          Mes dossiers
                        </GlassLinkButton>
                      </>
                    ) : (
                      <>
                        <GlassLinkButton href="/auth?tab=register" variant="primary" size="md">
                          Créer un compte sportif
                        </GlassLinkButton>
                        <GlassLinkButton href="/auth?tab=login" variant="ghost" size="md">
                          Se connecter
                        </GlassLinkButton>
                      </>
                    )}
                  </div>
                </div>

                {role !== 'doctor' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--tp-divider)]">
                    {PLAN_TEMPLATES.map((tpl) => (
                      <div key={tpl.id} className="tp-glass-subtle p-3 space-y-1">
                        <p className="text-xs font-bold text-[var(--tp-text-primary)]">{tpl.label}</p>
                        <p className="text-[11px] text-[var(--tp-text-secondary)]">{tpl.summary}</p>
                        <p className="text-[11px] font-mono text-[var(--tp-accent-cyan)] inline-flex items-center gap-1 pt-0.5">
                          <Clock className="h-3 w-3" strokeWidth={1.75} />
                          <span>{tpl.weeklyFrequency}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            )}
          </section>
        )}

        {/* Section 2: Formules & Tarifs Terrain+ */}
        {showTarifs && (
          <section aria-label="Formules et Tarifs Terrain+" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--tp-accent-cyan)]">
                  Volet 2 · Tarifs transparents au Sénégal
                </p>
                <h2 className="font-display text-xl font-extrabold text-[var(--tp-text-primary)]">
                  Formules &amp; Tarifs d’accompagnement
                </h2>
              </div>
              {activeView === 'tarifs' && (
                <button
                  type="button"
                  onClick={() => setActiveView('programme')}
                  className="text-xs font-bold text-[var(--tp-accent-cyan)] hover:underline cursor-pointer"
                >
                  Proposer un programme sportif →
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <GlassCard padding="md" className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--tp-status-success-text)]">
                    <Activity className="h-4 w-4" strokeWidth={1.75} />
                    <span>Suivi &amp; Prévention</span>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    0 FCFA
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                    Journal d’entraînement, suivi charge/fatigue, QR passeport patient et proposition de plan gratuite.
                  </p>
                </div>
                <GlassLinkButton
                  href={role === 'athlete' ? '/sportif/suivi' : '/auth?tab=register'}
                  variant="secondary"
                  size="md"
                  fullWidth
                >
                  <span>{role === 'athlete' ? 'Ouvrir mon suivi gratuit' : 'Créer un compte gratuit'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </GlassLinkButton>
              </GlassCard>

              <GlassCard
                variant="elevated"
                padding="md"
                className="flex flex-col justify-between gap-4 border-[var(--tp-glass-border-active)]"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--tp-accent-cyan)]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                    <span>Consultation Sportif 18+</span>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    10 000 FCFA
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                    Téléconsultation vidéo ou rendez-vous cabinet avec un médecin du sport vérifié de l’Ordre National des Médecins du Sénégal (ONMSN).
                  </p>
                </div>
                <GlassLinkButton href="/medecins" variant="primary" size="md" fullWidth>
                  <span>Choisir un médecin</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </GlassLinkButton>
              </GlassCard>

              <GlassCard padding="md" className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--tp-accent-cyan)]">
                    <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
                    <span>Tarif Étudiant Campus</span>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    5 000 FCFA
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                    Demi-tarif automatique (-50 %) avec votre adresse e-mail universitaire sénégalaise, payable via SasPay, Wave ou Orange Money.
                  </p>
                </div>
                <GlassLinkButton
                  href={role === 'athlete' ? '/medecins' : '/auth?tab=register'}
                  variant="secondary"
                  size="md"
                  fullWidth
                >
                  <span>{role === 'athlete' ? 'Consulter à 5 000 FCFA' : 'Activer le tarif étudiant'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </GlassLinkButton>
              </GlassCard>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

export default function PlanPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="max-w-5xl mx-auto space-y-4">
            <SkeletonCard rows={3} />
            <SkeletonCard rows={4} />
          </div>
        </AppShell>
      }
    >
      <PlanPageContent />
    </Suspense>
  );
}
