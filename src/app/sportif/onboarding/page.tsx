'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, ArrowLeft, ArrowRight, GraduationCap, HeartPulse, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { OptionListItem } from '@/components/ui/OptionListItem';
import { apiFetch } from '@/lib/apiClient';
import { SENEGAL_UNIVERSITIES, SUPPORTED_SPORTS } from '@/lib/config';
import type { MedicalGoal } from '@/lib/types';

const GOAL_OPTIONS: Array<{
  value: MedicalGoal;
  label: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    value: 'regular_followup',
    label: 'Suivi médical sportif régulier',
    description: 'Bilan périodique et dossier longitudinal avec un médecin vérifié.',
    icon: <Stethoscope className="h-5 w-5" />,
  },
  {
    value: 'injury_advice',
    label: 'Avis sur une douleur ou blessure actuelle',
    description: 'Échange direct, partage de médias et rendez-vous Visio ou Cabinet.',
    icon: <HeartPulse className="h-5 w-5" />,
  },
  {
    value: 'prevention',
    label: 'Prévention et gestion de la charge',
    description: 'Journal privé, sommeil, récupération et signaux non diagnostiques.',
    icon: <Activity className="h-5 w-5" />,
  },
  {
    value: 'return_to_sport',
    label: 'Accompagnement de reprise après blessure',
    description: 'Parcours progressif supervisé et validé par votre médecin.',
    icon: <Sparkles className="h-5 w-5" />,
  },
];

export default function AthleteOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [sports, setSports] = useState<string[]>(['football']);
  const [primarySport, setPrimarySport] = useState('football');
  const [practiceLevel, setPracticeLevel] = useState<'loisir' | 'scolaire_universitaire' | 'club' | 'competition'>('club');
  const [isStudent, setIsStudent] = useState(false);
  const [studentInstitution, setStudentInstitution] = useState<string>(SENEGAL_UNIVERSITIES[0]);
  const [studentEmail, setStudentEmail] = useState('');
  const [weeklyFrequency, setWeeklyFrequency] = useState('3 séances / semaine');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [dominantSide, setDominantSide] = useState('droite');
  const [priorInjuries, setPriorInjuries] = useState('');
  const [allergiesConditions, setAllergiesConditions] = useState('');
  const [medicalGoal, setMedicalGoal] = useState<MedicalGoal>('regular_followup');
  const [followupFrequency, setFollowupFrequency] = useState<'monthly' | 'quarterly' | 'as_needed'>('monthly');
  const [healthConsent, setHealthConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ user: { email?: string | null; isStudent?: boolean; studentInstitution?: string } | null }>('/api/auth/session')
      .then((res) => {
        if (res.user?.email) setStudentEmail(res.user.email);
        if (res.user?.isStudent) {
          setIsStudent(true);
          setPracticeLevel('scolaire_universitaire');
          if (res.user.studentInstitution) setStudentInstitution(res.user.studentInstitution);
        }
      })
      .catch(() => {});
  }, []);

  function toggleSport(code: string) {
    setSports((prev) => {
      const next = prev.includes(code) ? prev.filter((s) => s !== code) : [...prev, code];
      if (next.length > 0 && !next.includes(primarySport)) {
        setPrimarySport(next[0]);
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiFetch('/api/athlete/onboarding', {
        method: 'POST',
        body: {
          sports,
          primarySport,
          practiceLevel,
          weeklyFrequency,
          isStudent,
          studentInstitution: isStudent ? studentInstitution : '',
          studentEmail: isStudent ? studentEmail.trim() : '',
          heightCm: heightCm ? Number(heightCm) : null,
          weightKg: weightKg ? Number(weightKg) : null,
          dominantSide,
          priorInjuries,
          allergiesConditions,
          medicalGoal,
          followupFrequency,
          healthDataConsentAccepted: healthConsent,
        },
      });
      router.push('/sportif');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de valider votre onboarding.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell requireAuthRole="athlete">
      <div className="max-w-2xl mx-auto">
        <GlassCard variant="elevated" padding="none" className="overflow-hidden">
          <div className="p-6 border-b border-[var(--tp-divider)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="tp-badge-cyan px-3.5 py-1 text-xs font-bold tabular-nums">
                Première connexion · Étape {step} / 4
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((s) => (
                  <span
                    key={s}
                    className={`h-1.5 w-6 rounded-full transition-colors ${
                      s <= step ? 'bg-[var(--tp-accent-cyan)]' : 'bg-[var(--tp-glass-bg)]'
                    }`}
                  />
                ))}
              </div>
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)]">
              Configurons votre profil sportif
            </h1>
            <p className="text-sm text-[var(--tp-text-secondary)]">
              Ces réponses préparent votre dossier médical privé et votre espace Suivi &amp; Prévention.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {error && (
              <div className="tp-badge-danger rounded-[var(--tp-radius-inner)] p-3.5 text-sm">{error}</div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  1. Quel(s) sport(s) pratiquez-vous ?
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {SUPPORTED_SPORTS.map((sp) => {
                    const active = sports.includes(sp.code);
                    return (
                      <button
                        key={sp.code}
                        type="button"
                        onClick={() => toggleSport(sp.code)}
                        aria-pressed={active}
                        className={`min-h-[48px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border-active)] shadow-[var(--tp-shadow-halo)]'
                            : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    );
                  })}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Sport principal
                  </label>
                  <select
                    value={primarySport}
                    onChange={(e) => setPrimarySport(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                  >
                    {SUPPORTED_SPORTS.filter((s) => sports.includes(s.code)).map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  2. Niveau, campus &amp; rythme d’entraînement
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Niveau de pratique
                  </label>
                  <select
                    value={practiceLevel}
                    onChange={(e) => {
                      const v = e.target.value as typeof practiceLevel;
                      setPracticeLevel(v);
                      if (v === 'scolaire_universitaire') setIsStudent(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                  >
                    <option value="loisir">Loisir / Remise en forme</option>
                    <option value="scolaire_universitaire">Universitaire / Campus Sénégal</option>
                    <option value="club">Club / Navétanes / Amateur structuré</option>
                    <option value="competition">Compétition / Haut niveau</option>
                  </select>
                </div>

                <GlassCard variant="subtle" padding="sm" className="space-y-3">
                  <label className="flex items-start gap-2.5 text-xs text-[var(--tp-text-primary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isStudent}
                      onChange={(e) => setIsStudent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>
                      <strong className="text-[var(--tp-accent-cyan)] inline-flex items-center gap-1">
                        <GraduationCap className="h-3.5 w-3.5" /> Je suis étudiant(e) au Sénégal — activer le Forfait
                        Étudiant (5 000 FCFA au lieu de 10 000 FCFA)
                      </strong>
                    </span>
                  </label>

                  {isStudent && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Université / École supérieure *
                        </label>
                        <select
                          value={studentInstitution}
                          onChange={(e) => setStudentInstitution(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                        >
                          {SENEGAL_UNIVERSITIES.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                          Email étudiant *
                        </label>
                        <input
                          type="email"
                          required={isStudent}
                          value={studentEmail}
                          onChange={(e) => setStudentEmail(e.target.value)}
                          placeholder="prenom.nom@univ-thies.sn"
                          className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                        />
                      </div>
                    </div>
                  )}
                </GlassCard>

                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Fréquence hebdomadaire *
                  </label>
                  <input
                    required
                    value={weeklyFrequency}
                    onChange={(e) => setWeeklyFrequency(e.target.value)}
                    placeholder="Ex. 3 entraînements + 1 match par semaine"
                    className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Taille (cm)
                    </label>
                    <input
                      type="number"
                      min={120}
                      max={240}
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Poids (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={35}
                      max={200}
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Côté dominant
                    </label>
                    <select
                      value={dominantSide}
                      onChange={(e) => setDominantSide(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    >
                      <option value="droite">Droit</option>
                      <option value="gauche">Gauche</option>
                      <option value="ambidextre">Ambidextre</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  3. Repères médicaux &amp; antécédents
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Blessures ou douleurs antérieures (facultatif)
                  </label>
                  <textarea
                    rows={3}
                    value={priorInjuries}
                    onChange={(e) => setPriorInjuries(e.target.value)}
                    placeholder="Ex. Entorse cheville droite il y a 6 mois, tendinite genou..."
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Allergies ou traitements en cours (facultatif)
                  </label>
                  <textarea
                    rows={2}
                    value={allergiesConditions}
                    onChange={(e) => setAllergiesConditions(e.target.value)}
                    placeholder="Ex. Asthme d’effort, allergie..."
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  4. Objectif de suivi &amp; consentement
                </h2>

                <div className="space-y-2.5">
                  {GOAL_OPTIONS.map((opt) => (
                    <OptionListItem
                      key={opt.value}
                      icon={opt.icon}
                      label={opt.label}
                      description={opt.description}
                      selected={medicalGoal === opt.value}
                      onClick={() => setMedicalGoal(opt.value)}
                    />
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Rythme de bilan souhaité
                  </label>
                  <select
                    value={followupFrequency}
                    onChange={(e) => setFollowupFrequency(e.target.value as typeof followupFrequency)}
                    className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                  >
                    <option value="monthly">Mensuel</option>
                    <option value="quarterly">Trimestriel</option>
                    <option value="as_needed">Ponctuel selon le besoin</option>
                  </select>
                </div>

                <label className="flex items-start gap-3 tp-glass-subtle p-4 text-xs text-[var(--tp-text-primary)] cursor-pointer leading-relaxed">
                  <input
                    type="checkbox"
                    checked={healthConsent}
                    onChange={(e) => setHealthConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span className="flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5" />
                    <span>
                      Je consens distinctement au traitement sécurisé de mes données de santé et sportives par Terrain+ et
                      les médecins vérifiés que je consulterai. Ces données ne sont jamais partagées automatiquement aux
                      clubs ni aux entraîneurs.
                    </span>
                  </span>
                </label>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--tp-divider)]">
              {step > 1 ? (
                <GlassButton type="button" variant="ghost" size="md" onClick={() => setStep((s) => s - 1)}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Retour</span>
                </GlassButton>
              ) : (
                <span />
              )}

              {step < 4 ? (
                <GlassButton
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    if (step === 1 && sports.length === 0) {
                      setError('Sélectionnez au moins un sport.');
                      return;
                    }
                    setError(null);
                    setStep((s) => s + 1);
                  }}
                >
                  <span>Continuer</span>
                  <ArrowRight className="h-4 w-4" />
                </GlassButton>
              ) : (
                <GlassButton type="submit" disabled={saving} variant="primary" size="md">
                  <span>{saving ? 'Enregistrement...' : 'Entrer sur la plateforme'}</span>
                  <ArrowRight className="h-4 w-4" />
                </GlassButton>
              )}
            </div>
          </form>
        </GlassCard>
      </div>
    </AppShell>
  );
}
