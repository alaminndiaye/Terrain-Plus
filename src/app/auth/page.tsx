'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  KeyRound,
  LogIn,
  MailCheck,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import footballImg from '@/assets/images/senegal_football_1796087660405.jpg';
import basketballImg from '@/assets/images/senegal_basketball_1796087661277.jpg';
import lutteImg from '@/assets/images/senegal_lutte_1796087661801.jpg';
import athletismeImg from '@/assets/images/senegal_athletisme_1796087662063.jpg';
import sportsDoctorImg from '@/assets/images/senegal_sports_doctor_1796087661919.jpg';
import heroStadiumImg from '@/assets/images/senegal_hero_stadium_1796087661068.jpg';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { apiFetch, formatFcfa } from '@/lib/apiClient';
import {
  CONSULTATION_PRICE_FCFA,
  SENEGAL_CITIES,
  SENEGAL_UNIVERSITIES,
  STUDENT_CONSULTATION_PRICE_FCFA,
} from '@/lib/config';

interface SpecialtyOption {
  id: string;
  name: string;
}

type AuthView = 'welcome' | 'login' | 'register' | 'otp' | 'forgot';
type AccountChoice = 'athlete_student' | 'athlete_standard' | 'doctor';

const SPORTS_GALLERY = [
  {
    src: footballImg.src,
    alt: 'Football au Sénégal',
    label: 'Football',
  },
  {
    src: basketballImg.src,
    alt: 'Basketball sénégalais',
    label: 'Basketball',
  },
  {
    src: lutteImg.src,
    alt: 'Lutte sénégalaise',
    label: 'Lutte',
  },
  {
    src: athletismeImg.src,
    alt: 'Athlétisme à Dakar',
    label: 'Athlétisme',
  },
  {
    src: heroStadiumImg.src,
    alt: 'Sport universitaire au Sénégal',
    label: 'Campus · 5 000 F',
  },
  {
    src: sportsDoctorImg.src,
    alt: 'Médecin du sport ONMSN',
    label: 'Médecins ONMSN',
  },
];

function AuthPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paramStep = searchParams.get('step');
  const paramTab = searchParams.get('tab');
  const initialView: AuthView =
    paramStep === 'otp'
      ? 'otp'
      : paramTab === 'login'
      ? 'login'
      : paramTab === 'register'
      ? 'register'
      : 'welcome';

  const initialPlanStudent = searchParams.get('plan') === 'student';

  const [view, setView] = useState<AuthView>(initialView);
  const [accountChoice, setAccountChoice] = useState<AccountChoice>(
    initialPlanStudent ? 'athlete_student' : 'athlete_standard'
  );
  const [specialties, setSpecialties] = useState<SpecialtyOption[]>([]);
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [sandboxOtpHint, setSandboxOtpHint] = useState<string | null>(null);
  const [otpTargetEmail, setOtpTargetEmail] = useState<string | null>(null);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('+221');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState<string>(SENEGAL_CITIES[0]);
  const [birthDate, setBirthDate] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentInstitution, setStudentInstitution] = useState<string>(SENEGAL_UNIVERSITIES[0]);
  const [studentEmail, setStudentEmail] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // OTP fields
  const [otpCode, setOtpCode] = useState('');

  // Reset password fields
  const [resetEmail, setResetEmail] = useState('');
  const [resetRequested, setResetRequested] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [resetPassword, setResetPassword] = useState('');

  const role: 'athlete' | 'doctor' = accountChoice === 'doctor' ? 'doctor' : 'athlete';
  const isStudent = accountChoice === 'athlete_student';

  useEffect(() => {
    const step = searchParams.get('step');
    const tab = searchParams.get('tab');
    if (step === 'otp') setView('otp');
    else if (tab === 'login') setView('login');
    else if (tab === 'register') setView('register');
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      apiFetch<{ specialties: SpecialtyOption[] }>('/api/public/specialties').catch(() => ({ specialties: [] })),
      apiFetch<{ demoMode?: boolean }>('/api/auth/session').catch(() => ({ demoMode: false })),
    ]).then(([spRes, sessRes]) => {
      setSpecialties(spRes.specialties || []);
      if (spRes.specialties?.[0]?.id) setSpecialtyId(spRes.specialties[0].id);
      setDemoMode(Boolean(sessRes?.demoMode));
    });
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{
        user: { role: string; email?: string | null; phoneVerified: boolean; onboardingCompleted: boolean };
      }>('/api/auth/login', {
        method: 'POST',
        body: { identifier, password: loginPassword },
      });
      if (!res.user.phoneVerified) {
        if (res.user.email) setOtpTargetEmail(res.user.email);
        setView('otp');
        setFeedback({ type: 'err', msg: 'Votre compte n’est pas encore vérifié par code OTP e-mail.' });
        return;
      }
      if (res.user.role === 'athlete') {
        router.push(res.user.onboardingCompleted ? '/sportif' : '/sportif/onboarding');
      } else if (res.user.role === 'doctor') {
        router.push('/medecin');
      } else {
        router.push('/admin');
      }
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Échec de connexion.' });
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    const effectiveEmail = (isStudent ? studentEmail : email).trim();
    try {
      const res = await apiFetch<{ sandboxOtpCode?: string; otpTargetEmail?: string }>('/api/auth/register', {
        method: 'POST',
        body: {
          role,
          firstName,
          lastName,
          phone,
          address,
          city,
          birthDate,
          email: effectiveEmail,
          password,
          acceptTerms,
          ...(role === 'athlete'
            ? {
                isStudent,
                studentInstitution: isStudent ? studentInstitution : '',
                studentEmail: isStudent ? studentEmail.trim() : '',
              }
            : { specialtyId, orderNumber, facilityName }),
        },
      });
      if (res.sandboxOtpCode) {
        setSandboxOtpHint(res.sandboxOtpCode);
      }
      setOtpTargetEmail(res.otpTargetEmail || effectiveEmail);
      setView('otp');
      setFeedback({
        type: 'ok',
        msg: 'Compte créé ! Saisissez le code OTP envoyé par e-mail pour activer votre accès.',
      });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Erreur d’inscription.' });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{ role: string; onboardingCompleted: boolean }>('/api/auth/verify-otp', {
        method: 'POST',
        body: { code: otpCode },
      });
      if (res.role === 'athlete') {
        router.push(res.onboardingCompleted ? '/sportif' : '/sportif/onboarding');
      } else if (res.role === 'doctor') {
        router.push('/medecin/verification');
      } else {
        router.push('/admin');
      }
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Code invalide.' });
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setFeedback(null);
    try {
      const res = await apiFetch<{ sandboxOtpCode?: string; otpTargetEmail?: string }>('/api/auth/resend-otp', {
        method: 'POST',
        body: {},
      });
      if (res.sandboxOtpCode) setSandboxOtpHint(res.sandboxOtpCode);
      if (res.otpTargetEmail) setOtpTargetEmail(res.otpTargetEmail);
      setFeedback({ type: 'ok', msg: 'Un nouveau code OTP vient d’être envoyé par e-mail.' });
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Impossible de renvoyer le code.' });
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      if (!resetRequested) {
        const res = await apiFetch<{ message: string; sandboxOtpCode?: string }>('/api/auth/reset-password', {
          method: 'POST',
          body: { email: resetEmail.trim() },
        });
        if (res.sandboxOtpCode) setSandboxOtpHint(res.sandboxOtpCode);
        setResetRequested(true);
        setFeedback({ type: 'ok', msg: res.message });
      } else {
        const res = await apiFetch<{ message: string }>('/api/auth/reset-password', {
          method: 'POST',
          body: { email: resetEmail.trim(), code: resetCode, newPassword: resetPassword },
        });
        setFeedback({ type: 'ok', msg: res.message });
        setResetRequested(false);
        setView('login');
      }
    } catch (err) {
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Erreur réinitialisation.' });
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount(demoId: string, demoPwd: string) {
    setView('login');
    setIdentifier(demoId);
    setLoginPassword(demoPwd);
    setFeedback({ type: 'ok', msg: `Identifiants pré-remplis (${demoId}).` });
  }

  return (
    <main className="min-h-screen tp-ambient flex items-center justify-center px-4 py-8">
      {/* VUE 1 DE PAGE 3 : 1 seul bloc avec photos de sport + titre + description + 2 boutons */}
      {view === 'welcome' && (
        <GlassCard variant="elevated" padding="none" className="w-full max-w-xl overflow-hidden">
          <div className="p-4 sm:p-5 bg-[var(--tp-glass-bg-subtle)] border-b border-[var(--tp-divider)]">
            <div className="grid grid-cols-3 gap-2.5">
              {SPORTS_GALLERY.map((item) => (
                <div
                  key={item.label}
                  className="relative aspect-[16/10] overflow-hidden rounded-[var(--tp-radius-inner)] border border-[var(--tp-glass-border)]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 tp-media-scrim" aria-hidden="true" />
                  <span className="absolute bottom-1.5 left-2 right-2 text-[10px] sm:text-[11px] font-bold text-[var(--tp-text-primary)] truncate">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <BrandLockup size="sm" />
              <span className="font-mono text-[11px] font-semibold text-[var(--tp-accent-cyan)]">
                Étape 3 / 3
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-[var(--tp-text-primary)]">
                Rejoignez Terrain+ Sénégal
              </h1>
              <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                Créez votre compte pour suivre vos entraînements gratuitement et consulter un médecin du sport ONMSN à{' '}
                <strong className="text-[var(--tp-text-primary)] font-mono">
                  {formatFcfa(CONSULTATION_PRICE_FCFA)}
                </strong>{' '}
                ou{' '}
                <strong className="text-[var(--tp-accent-cyan)] font-mono">
                  {formatFcfa(STUDENT_CONSULTATION_PRICE_FCFA)} en forfait étudiant
                </strong>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <GlassButton
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => {
                  setFeedback(null);
                  setView('register');
                }}
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>Créer un compte</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </GlassButton>

              <GlassButton
                type="button"
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => {
                  setFeedback(null);
                  setView('login');
                }}
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>Se connecter</span>
              </GlassButton>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--tp-text-muted)] pt-1">
              <Link href="/presentation" className="hover:text-[var(--tp-accent-cyan)] font-semibold">
                ← Retour présentation
              </Link>
              <span>Adultes 18+ · OTP par e-mail</span>
            </div>
          </div>
        </GlassCard>
      )}

      {/* VUE CONNEXION : 1 seul bloc centré */}
      {view === 'login' && (
        <GlassCard variant="elevated" padding="lg" className="w-full max-w-md space-y-5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setView('welcome');
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour</span>
            </button>
            <BrandLockup size="sm" />
          </div>

          <div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)]">
              Se connecter
            </h1>
            <p className="text-sm text-[var(--tp-text-secondary)] mt-1">
              Saisissez votre e-mail (ou téléphone) et votre mot de passe.
            </p>
          </div>

          {feedback && (
            <div
              className={`rounded-[var(--tp-radius-inner)] p-3 text-sm font-medium ${
                feedback.type === 'ok' ? 'tp-badge-success' : 'tp-badge-danger'
              }`}
            >
              {feedback.msg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                E-mail ou téléphone (+221...) *
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="nom@exemple.sn ou +221771111111"
                className="w-full px-4 py-3 text-sm min-h-[46px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                Mot de passe *
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-3 text-sm min-h-[46px]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setView('forgot');
                }}
                className="text-[var(--tp-accent-cyan)] hover:underline font-semibold cursor-pointer min-h-[36px]"
              >
                Mot de passe oublié ?
              </button>
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setView('register');
                }}
                className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] font-semibold cursor-pointer min-h-[36px]"
              >
                Créer un compte →
              </button>
            </div>

            <GlassButton type="submit" disabled={loading} fullWidth size="lg" variant="primary">
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </GlassButton>
          </form>

          {demoMode && (
            <div className="pt-3 border-t border-[var(--tp-divider)] space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--tp-accent-cyan)]">
                Comptes démo (sandbox)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('etudiant@terrainplus.sn', 'Demo1234!')}
                  className="min-h-[38px] px-2.5 py-1.5 tp-glass-subtle hover:bg-[var(--tp-glass-bg-hover)] text-left text-[11px] cursor-pointer"
                >
                  <strong className="block text-[var(--tp-accent-cyan)]">Étudiant (5 000 F)</strong>
                  <span className="text-[var(--tp-text-muted)] font-mono">UIDT Thiès</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('sportif@terrainplus.sn', 'Demo1234!')}
                  className="min-h-[38px] px-2.5 py-1.5 tp-glass-subtle hover:bg-[var(--tp-glass-bg-hover)] text-left text-[11px] cursor-pointer"
                >
                  <strong className="block text-[var(--tp-text-primary)]">Sportif (10 000 F)</strong>
                  <span className="text-[var(--tp-text-muted)] font-mono">Dakar</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('medecin@terrainplus.sn', 'Demo1234!')}
                  className="min-h-[38px] px-2.5 py-1.5 tp-glass-subtle hover:bg-[var(--tp-glass-bg-hover)] text-left text-[11px] cursor-pointer"
                >
                  <strong className="block text-[var(--tp-text-primary)]">Médecin ONMSN</strong>
                  <span className="text-[var(--tp-text-muted)] font-mono">Vérifié</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@terrainplus.sn', 'Admin1234!')}
                  className="min-h-[38px] px-2.5 py-1.5 tp-glass-subtle hover:bg-[var(--tp-glass-bg-hover)] text-left text-[11px] cursor-pointer"
                >
                  <strong className="block text-[var(--tp-text-primary)]">Administration</strong>
                  <span className="text-[var(--tp-text-muted)] font-mono">Admin</span>
                </button>
              </div>
            </div>
          )}
        </GlassCard>
      )}

      {/* VUE CRÉATION DE COMPTE : 1 seul bloc centré */}
      {view === 'register' && (
        <GlassCard variant="elevated" padding="lg" className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setView('welcome');
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setView('login');
              }}
              className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline cursor-pointer min-h-[36px]"
            >
              Déjà inscrit ? Se connecter
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)]">
              Créer un compte Terrain+
            </h1>
            <p className="text-sm text-[var(--tp-text-secondary)] mt-1">
              Renseignez vos informations et votre profil ; un code OTP vous sera envoyé par e-mail.
            </p>
          </div>

          {feedback && (
            <div
              className={`rounded-[var(--tp-radius-inner)] p-3 text-sm font-medium ${
                feedback.type === 'ok' ? 'tp-badge-success' : 'tp-badge-danger'
              }`}
            >
              {feedback.msg}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setAccountChoice('athlete_student')}
                className={`min-h-[52px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  accountChoice === 'athlete_student'
                    ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border-active)] shadow-[var(--tp-shadow-halo)]'
                    : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-[var(--tp-accent-cyan)]" />
                <span>Étudiant · 5 000 F</span>
              </button>

              <button
                type="button"
                onClick={() => setAccountChoice('athlete_standard')}
                className={`min-h-[52px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  accountChoice === 'athlete_standard'
                    ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border-active)] shadow-[var(--tp-shadow-halo)]'
                    : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Sportif · 10 000 F</span>
              </button>

              <button
                type="button"
                onClick={() => setAccountChoice('doctor')}
                className={`min-h-[52px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  accountChoice === 'doctor'
                    ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border-active)] shadow-[var(--tp-shadow-halo)]'
                    : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Médecin ONMSN</span>
              </button>
            </div>

            {isStudent && (
              <div className="tp-glass-subtle p-3.5 space-y-3 border-[var(--tp-glass-border-active)]">
                <p className="text-xs font-bold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" /> Forfait Étudiant (-50 % · 5 000 FCFA TTC)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                      Établissement / Université *
                    </label>
                    <select
                      required={isStudent}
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
                      Email étudiant (OTP par e-mail) *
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
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">Prénom *</label>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Ex. Moussa"
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">Nom *</label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Ex. Diop"
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                  Téléphone Sénégal *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+221771234567"
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                  Date de naissance (18+ obligatoire) *
                </label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                  Quartier / Adresse *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex. Fann Résidence, Grand-Yoff..."
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">Ville *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                >
                  {SENEGAL_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={`grid grid-cols-1 ${isStudent ? '' : 'sm:grid-cols-2'} gap-3`}>
              {!isStudent && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                    E-mail (OTP par e-mail) *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@exemple.sn"
                    className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                  Mot de passe (8 caractères min.) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>

            {role === 'doctor' && (
              <div className="tp-glass-subtle p-3.5 space-y-3">
                <p className="text-xs font-bold text-[var(--tp-accent-cyan)]">
                  Informations professionnelles (ONMSN)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                      Spécialité principale *
                    </label>
                    <select
                      value={specialtyId}
                      onChange={(e) => setSpecialtyId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    >
                      {specialties.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                      N° Ordre des Médecins
                    </label>
                    <input
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="ONMSN-..."
                      className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                      Clinique / Structure
                    </label>
                    <input
                      value={facilityName}
                      onChange={(e) => setFacilityName(e.target.value)}
                      placeholder="Centre médico-sportif..."
                      className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[var(--tp-text-secondary)] cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0"
              />
              <span>
                Je certifie avoir 18 ans ou plus et j’accepte les conditions d’utilisation de Terrain+ Sénégal.
              </span>
            </label>

            <GlassButton type="submit" disabled={loading} fullWidth size="lg" variant="primary">
              {loading ? 'Création et envoi du code...' : 'Créer mon compte & recevoir le code par e-mail'}
            </GlassButton>
          </form>
        </GlassCard>
      )}

      {/* VUE OTP E-MAIL */}
      {view === 'otp' && (
        <GlassCard variant="elevated" padding="lg" className="w-full max-w-md space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setView('welcome');
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour</span>
            </button>
            <BrandLockup size="sm" />
          </div>

          <div className="flex items-center gap-2.5 text-[var(--tp-text-primary)] font-display font-bold text-lg">
            <MailCheck className="w-5 h-5 text-[var(--tp-accent-cyan)]" />
            <span>Vérification par e-mail obligatoire</span>
          </div>

          {feedback && (
            <div
              className={`rounded-[var(--tp-radius-inner)] p-3 text-sm font-medium ${
                feedback.type === 'ok' ? 'tp-badge-success' : 'tp-badge-danger'
              }`}
            >
              {feedback.msg}
            </div>
          )}

          {sandboxOtpHint && (
            <div className="tp-badge-warning rounded-[var(--tp-radius-inner)] p-3 text-sm">
              <strong>Code OTP E-mail Sandbox :</strong>{' '}
              <span className="font-mono font-bold text-base tracking-widest tabular-nums">{sandboxOtpHint}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-[var(--tp-text-secondary)]">
              Saisissez le code à 6 chiffres envoyé par e-mail
              {otpTargetEmail ? (
                <>
                  {' '}
                  à <strong className="text-[var(--tp-text-primary)]">{otpTargetEmail}</strong>
                </>
              ) : null}{' '}
              pour activer votre accès.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="w-full text-center font-mono tabular-nums text-2xl tracking-[0.5em] py-3.5"
            />
            <GlassButton
              type="submit"
              disabled={loading || otpCode.length !== 6}
              fullWidth
              size="lg"
              variant="primary"
            >
              Valider le code OTP
            </GlassButton>
            <GlassButton type="button" onClick={handleResendOtp} fullWidth variant="ghost" size="sm">
              Renvoyer un code par e-mail
            </GlassButton>
          </form>
        </GlassCard>
      )}

      {/* VUE MOT DE PASSE OUBLIÉ */}
      {view === 'forgot' && (
        <GlassCard variant="elevated" padding="lg" className="w-full max-w-md space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setView('login');
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour</span>
            </button>
            <BrandLockup size="sm" />
          </div>

          <div className="flex items-center gap-2.5 text-[var(--tp-text-primary)] font-display font-bold text-lg">
            <KeyRound className="w-5 h-5 text-[var(--tp-accent-cyan)]" />
            <span>Réinitialisation par OTP e-mail</span>
          </div>

          {feedback && (
            <div
              className={`rounded-[var(--tp-radius-inner)] p-3 text-sm font-medium ${
                feedback.type === 'ok' ? 'tp-badge-success' : 'tp-badge-danger'
              }`}
            >
              {feedback.msg}
            </div>
          )}

          {sandboxOtpHint && (
            <div className="tp-badge-warning rounded-[var(--tp-radius-inner)] p-3 text-sm">
              <strong>Code OTP E-mail Sandbox :</strong>{' '}
              <span className="font-mono font-bold text-base tracking-widest tabular-nums">{sandboxOtpHint}</span>
            </div>
          )}

          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                Adresse e-mail *
              </label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="nom@exemple.sn"
                className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>
            {resetRequested && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                    Code OTP reçu par e-mail *
                  </label>
                  <input
                    required
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                    Nouveau mot de passe (8 car. min.) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              </>
            )}
            <GlassButton type="submit" disabled={loading} fullWidth size="lg" variant="primary">
              {resetRequested ? 'Confirmer le nouveau mot de passe' : 'Recevoir le code OTP par e-mail'}
            </GlassButton>
          </form>
        </GlassCard>
      )}
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen tp-ambient flex items-center justify-center px-4">
          <div className="text-sm text-[var(--tp-text-secondary)]">Chargement...</div>
        </main>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
