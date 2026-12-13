'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, ArrowLeft, ArrowRight, GraduationCap, HeartPulse, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { OptionListItem } from '@/components/ui/OptionListItem';
import { ErrorBanner } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';
import { SENEGAL_UNIVERSITIES, SUPPORTED_SPORTS } from '@/lib/config';
import { getCachedSession, invalidateSessionCache } from '@/lib/sessionCache';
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
    icon: <Stethoscope className="h-5 w-5" strokeWidth={1.75} />,
  },
  {
    value: 'injury_advice',
    label: 'Avis sur une douleur ou blessure actuelle',
    description: 'Échange direct, partage de médias et rendez-vous Visio ou Cabinet.',
    icon: <HeartPulse className="h-5 w-5" strokeWidth={1.75} />,
  },
  {
    value: 'prevention',
    label: 'Prévention et gestion de la charge',
    description: 'Journal privé, sommeil, récupération et signaux non diagnostiques.',
    icon: <Activity className="h-5 w-5" strokeWidth={1.75} />,
  },
  {
    value: 'return_to_sport',
    label: 'Accompagnement de reprise après blessure',
    description: 'Parcours progressif supervisé et validé par votre médecin.',
    icon: <Sparkles className="h-5 w-5" strokeWidth={1.75} />,
  },
];

export default function AthleteOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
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
  const [needsBirthDate, setNeedsBirthDate] = useState(false);
  const [birthDate, setBirthDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCachedSession()
      .then((res) => {
        if (res.user?.email) setStudentEmail(res.user.email);
        if (res.user && !res.user.birthDate) {
          setNeedsBirthDate(true);
        }
        if (res.user?.isStudent) {
          setIsStudent(true);
          setPracticeLevel('scolaire_universitaire');
          if (res.user.studentInstitution) setStudentInstitution(res.user.studentInstitution);
        }
      })
      .catch(() => {});
  }, []);

  function selectSport(code: string) {
    setPrimarySport(code);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiFetch('/api/athlete/onboarding', {
        method: 'POST',
        body: {
          ...(needsBirthDate && birthDate ? { birthDate } : {}),
          sports: [primarySport],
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
      invalidateSessionCache();
      router.push('/sportif');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de valider votre configuration.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell requireAuthRole="athlete">
      <div className="max-w-xl mx-auto">
        <GlassCard variant="default" padding="none" className="overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-[var(--tp-divider)] space-y-4 text-center">
            <TouchlineMarker
              percent={(step / 4) * 100}
              label="Configuration du profil sportif"
              valueLabel={`Étape ${step} / 4`}
            />
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]">
                {step === 1
                  ? 'Quel est votre sport principal ?'
                  : step === 2
                  ? 'Votre rythme et votre profil'
                  : step === 3
                  ? 'Vos repères de santé sportive'
                  : 'Quel est votre objectif médical ?'}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] max-w-md mx-auto">
                {step === 1
                  ? 'Sélectionnez votre discipline et confirmez votre majorité (18 ans et plus).'
                  : step === 2
                  ? 'Précisez votre fréquence hebdomadaire et, si besoin, votre statut étudiant.'
                  : step === 3
                  ? 'Ces informations restent chiffrées et partagées uniquement avec le médecin consulté.'
                  : 'Choisissez les repères adaptés à votre pratique. Vous pourrez les ajuster à tout moment.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {error && <ErrorBanner message={error} />}

            {step === 1 && (
              <div className="space-y-4">
                <div className="text-center space-y-1">
                  <h2 id="onboarding-sport-label" className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                    1. Quel sport pratiquez-vous ?
                  </h2>
                  <p className="text-xs text-[var(--tp-text-secondary)]">
                    Sélectionnez votre discipline principale (réponse unique).
                  </p>
                </div>
                <div
                  role="radiogroup"
                  aria-labelledby="onboarding-sport-label"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                >
                  {SUPPORTED_SPORTS.map((sp) => {
                    const active = primarySport === sp.code;
                    return (
                      <button
                        key={sp.code}
                        type="button"
                        role="radio"
                        onClick={() => selectSport(sp.code)}
                        aria-checked={active}
                        className={`min-h-[48px] px-4 py-3 rounded-full text-xs font-bold text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] shadow-[var(--tp-shadow-cta)]'
                            : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    );
                  })}
                </div>
                {needsBirthDate && (
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Date de naissance (18 ans et plus obligatoire) *
                    </label>
                    <input
                      type="date"
                      required
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)] text-center">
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
                          <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} /> Je suis étudiant(e) avec un e-mail universitaire au Sénégal
                        </strong>
                        <span className="block text-[var(--tp-text-secondary)] mt-0.5">
                          Ex. UCAD (@univ-ucad.sn), UIDT (@univ-thies.sn), UGB (@ugb.edu.sn).
                        </span>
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
                            E-mail universitaire *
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
                <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)] text-center">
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
                <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)] text-center">
                  4. Priorité de suivi &amp; consentement
                </h2>

                <div className="space-y-3">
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
                    <ShieldCheck className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5" strokeWidth={1.75} />
                    <span>
                      Je consens distinctement au traitement sécurisé de mes données de santé et sportives par Terrain+ et
                      les médecins vérifiés que je consulterai. Ces données ne sont jamais partagées automatiquement aux
                      clubs ni aux entraîneurs.
                    </span>
                  </span>
                </label>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-center gap-3 pt-4 border-t border-[var(--tp-divider)]">
              {step > 1 && (
                <GlassButton
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => setStep((s) => s - 1)}
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  <span>Retour</span>
                </GlassButton>
              )}

              {step < 4 ? (
                <GlassButton
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    if (step === 1 && !primarySport) {
                      setError('Sélectionnez un sport.');
                      return;
                    }
                    if (step === 1 && needsBirthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
                      setError('Veuillez renseigner votre date de naissance (18 ans et plus requis).');
                      return;
                    }
                    if (step === 2 && !weeklyFrequency.trim()) {
                      setError('Indiquez votre fréquence d’entraînement hebdomadaire.');
                      return;
                    }
                    if (step === 2 && isStudent && (!studentInstitution.trim() || !studentEmail.trim())) {
                      setError('Renseignez votre établissement et votre e-mail universitaire.');
                      return;
                    }
                    setError(null);
                    setStep((s) => s + 1);
                  }}
                >
                  <span>Continuer</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </GlassButton>
              ) : (
                <GlassButton type="submit" disabled={saving} variant="primary" size="lg" fullWidth>
                  <span>{saving ? 'Enregistrement...' : 'Terminer la configuration'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </GlassButton>
              )}
            </div>
          </form>
        </GlassCard>
      </div>
    </AppShell>
  );
}
