'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  MailCheck,
  PhoneCall,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import sportsDoctorImg from '@/assets/images/senegal_sports_doctor_1796087661919.jpg';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';
import { getCachedSession, invalidateSessionCache } from '@/lib/sessionCache';
import {
  getUniversityDomainInfo,
  MAX_EVIDENCE_BYTES,
  SENEGAL_CITIES,
  SENEGAL_UNIVERSITIES,
  validateStudentInstitutionEmail,
} from '@/lib/config';

interface SpecialtyOption {
  id: string;
  name: string;
}

type AuthView = 'login' | 'register' | 'otp' | 'forgot';
type AccountChoice = 'athlete_standard' | 'athlete_student' | 'doctor';

function AuthPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paramStep = searchParams.get('step');
  const paramTab = searchParams.get('tab');
  const initialView: AuthView =
    paramStep === 'otp'
      ? 'otp'
      : paramTab === 'register'
      ? 'register'
      : 'login';

  const initialPlanStudent = searchParams.get('plan') === 'student';
  const initialRole = searchParams.get('role');

  const [view, setView] = useState<AuthView>(initialView);
  const [accountChoice, setAccountChoice] = useState<AccountChoice>(
    initialRole === 'doctor'
      ? 'doctor'
      : initialPlanStudent
      ? 'athlete_student'
      : 'athlete_standard'
  );
  const [specialties, setSpecialties] = useState<SpecialtyOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [sandboxOtpHint, setSandboxOtpHint] = useState<string | null>(null);
  const [otpTargetEmail, setOtpTargetEmail] = useState<string | null>(null);

  // Password visibility toggles
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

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
  const [cardFrontFile, setCardFrontFile] = useState<File | null>(null);
  const [cardBackFile, setCardBackFile] = useState<File | null>(null);
  const [cardFrontPreviewUrl, setCardFrontPreviewUrl] = useState<string | null>(null);
  const [cardBackPreviewUrl, setCardBackPreviewUrl] = useState<string | null>(null);
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);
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
  const selectedUniInfo = getUniversityDomainInfo(studentInstitution);

  useEffect(() => {
    if (!cardFrontFile) {
      setCardFrontPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(cardFrontFile);
    setCardFrontPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [cardFrontFile]);

  useEffect(() => {
    if (!cardBackFile) {
      setCardBackPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(cardBackFile);
    setCardBackPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [cardBackFile]);

  useEffect(() => {
    const step = searchParams.get('step');
    const tab = searchParams.get('tab');
    const plan = searchParams.get('plan');
    const roleParam = searchParams.get('role');
    if (step === 'otp') setView('otp');
    else if (tab === 'register') setView('register');
    else if (tab === 'login') setView('login');
    if (roleParam === 'doctor') setAccountChoice('doctor');
    else if (plan === 'student') setAccountChoice('athlete_student');
    else if (roleParam === 'athlete') setAccountChoice('athlete_standard');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    let unsubscribeFirebase: (() => void) | null = null;

    getCachedSession()
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.user) {
          if (!res.user.phoneVerified) {
            if (res.user.email) setOtpTargetEmail(res.user.email);
            setView('otp');
            return;
          }
          if (res.user.role === 'athlete') {
            router.replace(res.user.onboardingCompleted ? '/sportif' : '/sportif/onboarding');
          } else if (res.user.role === 'doctor') {
            router.replace('/medecin');
          } else {
            router.replace('/admin');
          }
          return;
        }

        if (paramStep !== 'otp') {
          Promise.all([import('firebase/auth'), import('@/lib/firebase')])
            .then(([{ onAuthStateChanged }, { auth }]) => {
              if (!active) return;
              unsubscribeFirebase = onAuthStateChanged(auth, async (fbUser) => {
                if (!active || !fbUser) return;
                try {
                  const idToken = await fbUser.getIdToken();
                  const response = await fetch('/api/auth/firebase', {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${idToken}` },
                    credentials: 'include',
                  });
                  if (!active || !response.ok) return;
                  const data = await response.json().catch(() => ({}));
                  const syncedUser = data?.user as { role?: string; onboardingCompleted?: boolean } | undefined;
                  if (!syncedUser?.role) return;
                  await getCachedSession(true).catch(() => {});
                  if (!active) return;
                  if (syncedUser.role === 'athlete') {
                    router.replace(syncedUser.onboardingCompleted ? '/sportif' : '/sportif/onboarding');
                  } else if (syncedUser.role === 'doctor') {
                    router.replace('/medecin');
                  } else {
                    router.replace('/admin');
                  }
                } catch {
                  // Ignore silent background sync errors
                }
              });
            })
            .catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      if (unsubscribeFirebase) unsubscribeFirebase();
    };
  }, [paramStep, router]);

  useEffect(() => {
    if (view !== 'register' || specialties.length > 0) return;
    apiFetch<{ specialties: SpecialtyOption[] }>('/api/public/specialties')
      .then((spRes) => {
        setSpecialties(spRes.specialties || []);
        if (spRes.specialties?.[0]?.id) setSpecialtyId(spRes.specialties[0].id);
      })
      .catch(() => {});
  }, [view, specialties.length]);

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
      invalidateSessionCache();
      if (!res.user.phoneVerified) {
        if (res.user.email) setOtpTargetEmail(res.user.email);
        setView('otp');
        setFeedback({ type: 'err', msg: 'Votre compte n’est pas encore vérifié par code OTP e-mail.' });
        return;
      }
      await getCachedSession(true).catch(() => {});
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

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    setFeedback(null);
    try {
      const [{ signInWithPopup }, { auth, googleAuthProvider }] = await Promise.all([
        import('firebase/auth'),
        import('@/lib/firebase'),
      ]);
      const credential = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await credential.user.getIdToken();
      const response = await fetch('/api/auth/firebase', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        credentials: 'include',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error?.message || 'Impossible de finaliser la connexion Google.');
      }
      invalidateSessionCache();
      await getCachedSession(true).catch(() => {});
      const user = data.user as { role: string; onboardingCompleted: boolean };
      if (user.role === 'athlete') {
        router.push(user.onboardingCompleted ? '/sportif' : '/sportif/onboarding');
      } else if (user.role === 'doctor') {
        router.push('/medecin');
      } else {
        router.push('/admin');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setFeedback({ type: 'err', msg: 'Fenêtre Google fermée avant la confirmation.' });
      } else {
        setFeedback({
          type: 'err',
          msg: err instanceof Error ? err.message : 'Échec de la connexion avec Google.',
        });
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  function handleCardPhotoSelect(side: 'front' | 'back', file: File | null) {
    if (!file) {
      if (side === 'front') setCardFrontFile(null);
      else setCardBackFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFeedback({
        type: 'err',
        msg: 'Format photo non pris en charge : utilisez une image JPEG, PNG ou WebP.',
      });
      return;
    }
    if (file.size > MAX_EVIDENCE_BYTES) {
      setFeedback({
        type: 'err',
        msg: 'La photo dépasse la limite de 5 Mo. Compressez ou réduisez la taille du fichier.',
      });
      return;
    }
    setFeedback(null);
    if (side === 'front') setCardFrontFile(file);
    else setCardBackFile(file);
  }

  function handleNextRegisterStep() {
    setFeedback(null);
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      setFeedback({ type: 'err', msg: 'Veuillez saisir votre prénom et votre nom (2 caractères min.).' });
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      setFeedback({ type: 'err', msg: 'Veuillez indiquer un numéro de téléphone valide au Sénégal.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setFeedback({ type: 'err', msg: 'Veuillez sélectionner votre date de naissance.' });
      return;
    }
    const [y, m, d] = birthDate.split('-').map(Number);
    const dob = new Date(Date.UTC(y, m - 1, d));
    const now = new Date();
    let age = now.getUTCFullYear() - dob.getUTCFullYear();
    const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())) {
      age -= 1;
    }
    if (age < 18) {
      setFeedback({
        type: 'err',
        msg: 'La plateforme est réservée aux personnes majeures (18 ans et plus).',
      });
      return;
    }
    if (address.trim().length < 4) {
      setFeedback({ type: 'err', msg: 'Veuillez préciser votre quartier ou adresse (4 caractères min.).' });
      return;
    }
    if (role === 'athlete' && isStudent) {
      if (studentInstitution.trim().length < 2) {
        setFeedback({ type: 'err', msg: 'Veuillez choisir votre université ou établissement.' });
        return;
      }
      const domainCheck = validateStudentInstitutionEmail(studentEmail.trim(), studentInstitution);
      if (!domainCheck.valid) {
        setFeedback({
          type: 'err',
          msg: domainCheck.reason || 'Adresse e-mail universitaire non reconnue.',
        });
        return;
      }
    }
    setRegisterStep(2);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (registerStep === 1) {
      handleNextRegisterStep();
      return;
    }
    setFeedback(null);
    const effectiveEmail = (isStudent ? studentEmail : email).trim();

    if (role === 'athlete' && isStudent) {
      const domainCheck = validateStudentInstitutionEmail(effectiveEmail, studentInstitution);
      if (!domainCheck.valid) {
        setFeedback({
          type: 'err',
          msg: domainCheck.reason || 'Adresse e-mail universitaire non reconnue.',
        });
        return;
      }
    }

    if (role === 'doctor') {
      if (!specialtyId || orderNumber.trim().length < 3 || facilityName.trim().length < 3) {
        setFeedback({
          type: 'err',
          msg: 'Tous les champs professionnels (spécialité, n° Ordre et clinique/structure) sont obligatoires.',
        });
        return;
      }
      if (!cardFrontFile || !cardBackFile) {
        setFeedback({
          type: 'err',
          msg: 'Veuillez déposer la photo recto et la photo verso de votre carte professionnelle.',
        });
        return;
      }
    }

    setLoading(true);
    try {
      let res: { sandboxOtpCode?: string; otpTargetEmail?: string };
      if (role === 'doctor') {
        const fd = new FormData();
        fd.append('role', 'doctor');
        fd.append('firstName', firstName.trim());
        fd.append('lastName', lastName.trim());
        fd.append('phone', phone.trim());
        fd.append('address', address.trim());
        fd.append('city', city);
        fd.append('birthDate', birthDate);
        fd.append('email', effectiveEmail);
        fd.append('password', password);
        fd.append('acceptTerms', String(acceptTerms));
        fd.append('specialtyId', specialtyId);
        fd.append('orderNumber', orderNumber.trim());
        fd.append('facilityName', facilityName.trim());
        if (cardFrontFile) fd.append('cardFront', cardFrontFile);
        if (cardBackFile) fd.append('cardBack', cardBackFile);

        const rawRes = await fetch('/api/auth/register', {
          method: 'POST',
          body: fd,
          credentials: 'same-origin',
        });
        const data = await rawRes.json().catch(() => ({}));
        if (!rawRes.ok) {
          throw new Error(data?.error?.message || 'Erreur d’inscription.');
        }
        res = data as { sandboxOtpCode?: string; otpTargetEmail?: string };
      } else {
        res = await apiFetch<{ sandboxOtpCode?: string; otpTargetEmail?: string }>('/api/auth/register', {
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
            isStudent,
            studentInstitution: isStudent ? studentInstitution : '',
            studentEmail: isStudent ? studentEmail.trim() : '',
          },
        });
      }
      invalidateSessionCache();
      if (res.sandboxOtpCode) {
        setSandboxOtpHint(res.sandboxOtpCode);
      }
      setOtpTargetEmail(res.otpTargetEmail || effectiveEmail);
      setView('otp');
      setFeedback({
        type: 'ok',
        msg: 'Compte créé. Saisissez le code à 6 chiffres envoyé par e-mail.',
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
      invalidateSessionCache();
      await getCachedSession(true).catch(() => {});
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
      setFeedback({ type: 'err', msg: err instanceof Error ? err.message : 'Erreur de réinitialisation.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen tp-ambient flex flex-col px-4 py-5 sm:py-8 overflow-x-hidden">
      <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col gap-5 sm:gap-6">
        <a
          href="#auth-card"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[10px] focus:bg-[#053320] focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-[#FAF7F0] focus:shadow-lg"
        >
          Passer au formulaire
        </a>

        {/* Clean Top Navigation Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/#presentation" className="inline-flex items-center min-h-[44px] shrink-0" aria-label="Terrain+ Dossier de présentation">
            <BrandLockup size="sm" />
          </Link>

          <nav aria-label="Navigation de la page de démonstration" className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/#presentation"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[44px] px-2.5 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>Dossier de présentation</span>
            </Link>
            <Link
              href="/urgence"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tp-status-danger-bg)] border border-[var(--tp-status-danger-border)] px-3.5 py-2 text-xs font-semibold text-[var(--tp-status-danger-text)] hover:opacity-90 transition-opacity min-h-[44px] whitespace-nowrap"
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>Consignes d’urgence</span>
            </Link>
          </nav>
        </header>

        {/* Statut unifié du projet */}
        <div
          role="note"
          className="rounded-[14px] border border-[var(--tp-status-warning-border)] bg-[var(--tp-surface-base)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <p className="inline-flex items-center gap-2 font-semibold text-[var(--tp-text-primary)]">
            <Info className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
            <span>Projet en conception — maquettes illustratives</span>
          </p>
          <p className="text-[var(--tp-text-secondary)]">
            Accès réservé à la démonstration du prototype. Aucun service médical ouvert au public.
          </p>
        </div>

        {/* Balanced Split Layout: Showcase Left + Structured Auth Card Right */}
        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Brand Showcase Panel */}
          <aside className="hidden lg:flex lg:col-span-5 lg:sticky lg:top-8 flex-col overflow-hidden rounded-[var(--tp-radius-card-lg)] border border-[var(--tp-glass-border)] bg-[#041A10] text-[#FAF7F0] shadow-[var(--tp-shadow-surface)]">
            <div className="relative h-56 overflow-hidden">
              <img
                src={sportsDoctorImg.src}
                alt="Illustration d’un échange entre un sportif et un professionnel de santé"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="rounded-[10px] bg-[#041A10]/88 border border-[#FAF7F0]/20 px-3 py-1.5 text-[11px] font-mono font-bold text-[#F59B0A]">
                  Espace de démonstration
                </span>
                <span className="text-[11px] font-mono font-semibold text-[#FAF7F0] bg-[#041A10]/85 border border-[#FAF7F0]/15 rounded-[10px] px-2.5 py-1">
                  En conception · Sénégal
                </span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-xl font-extrabold leading-snug text-[#FAF7F0]">
                  Prototype d’accès sportif et praticien.
                </h2>
                <p className="text-xs text-[#DCE7DF] leading-relaxed">
                  Cet écran illustre le futur parcours d’authentification étudié pour les sportifs majeurs et les professionnels de santé, encore en conception.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs text-[#DCE7DF]">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#F59B0A] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>Piste explorée : préparer un rendez-vous et retrouver les étapes convenues avec un soignant</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#F59B0A] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>Principe de conception : partage uniquement sur sélection manuelle et consentement explicite</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#F59B0A] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>Aucune tarification, aucun partenariat ni validation clinique confirmée à ce stade</span>
                </li>
              </ul>

              <div className="pt-4 border-t border-[#FAF7F0]/15 flex items-center justify-between gap-3 text-xs">
                <Link
                  href="/prevention"
                  className="font-semibold text-[#F59B0A] hover:underline inline-flex items-center gap-1 min-h-[44px]"
                >
                  <span>Fiches prévention (maquette)</span>
                </Link>
                <span className="text-[#B6C9BE] font-mono">Mode démo</span>
              </div>
            </div>
          </aside>

          {/* Main Auth Card */}
          <div id="auth-card" tabIndex={-1} className="lg:col-span-7 w-full">
            <GlassCard variant="default" padding="lg" className="w-full space-y-5">
              {/* Mobile summary strip */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--tp-divider)] lg:hidden">
                <span className="text-xs font-semibold text-[var(--tp-text-secondary)]">
                  Accès démonstration · Projet en conception
                </span>
                <span className="font-mono text-[11px] font-bold text-[var(--tp-accent-cyan)]">Maquette</span>
              </div>

              {/* Segmented tab switcher between Connexion and Inscription */}
              {(view === 'login' || view === 'register') && (
                <div
                  role="tablist"
                  aria-label="Choix connexion ou inscription"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === 'login'}
                    onClick={() => {
                      setFeedback(null);
                      setView('login');
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-[var(--tp-radius-button)] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      view === 'login'
                        ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm'
                        : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                    }`}
                  >
                    <LogIn className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span>Connexion</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === 'register'}
                    onClick={() => {
                      setFeedback(null);
                      setRegisterStep(1);
                      setView('register');
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-[var(--tp-radius-button)] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      view === 'register'
                        ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm'
                        : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                    }`}
                  >
                    <UserPlus className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span>Inscription</span>
                  </button>
                </div>
              )}

              <AnimatePresence mode="wait" initial={false}>
                {view === 'login' && (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]">
                        Se connecter
                      </h1>
                      <p className="text-sm text-[var(--tp-text-secondary)]">
                        Accédez à votre espace avec votre e-mail ou votre numéro de téléphone.
                      </p>
                    </div>

                    {feedback &&
                      (feedback.type === 'ok' ? (
                        <SuccessBanner message={feedback.msg} />
                      ) : (
                        <ErrorBanner message={feedback.msg} />
                      ))}

                    <form onSubmit={handleLogin} className="space-y-4">
                      <div>
                        <label
                          htmlFor="login-identifier"
                          className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5"
                        >
                          E-mail ou téléphone (+221...) *
                        </label>
                        <div className="relative">
                          <Mail
                            className="h-4 w-4 text-[var(--tp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            strokeWidth={1.75}
                          />
                          <input
                            id="login-identifier"
                            type="text"
                            required
                            autoComplete="username"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="nom@exemple.sn ou +221771111111"
                            className="w-full pl-10 pr-4 py-3 text-sm min-h-[46px]"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="login-password"
                            className="block text-xs font-semibold text-[var(--tp-text-secondary)]"
                          >
                            Mot de passe *
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setFeedback(null);
                              setView('forgot');
                            }}
                            className="text-xs text-[var(--tp-accent-cyan)] hover:underline font-semibold cursor-pointer"
                          >
                            Mot de passe oublié ?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock
                            className="h-4 w-4 text-[var(--tp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            strokeWidth={1.75}
                          />
                          <input
                            id="login-password"
                            type={showLoginPassword ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-10 pr-12 py-3 text-sm min-h-[46px]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPassword((prev) => !prev)}
                            aria-label={showLoginPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full inline-flex items-center justify-center text-[var(--tp-text-muted)] hover:text-[var(--tp-text-primary)] cursor-pointer"
                          >
                            {showLoginPassword ? (
                              <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                            ) : (
                              <Eye className="h-4 w-4" strokeWidth={1.75} />
                            )}
                          </button>
                        </div>
                      </div>

                      <GlassButton type="submit" disabled={loading || googleLoading} fullWidth size="lg" variant="primary">
                        {loading ? 'Connexion en cours...' : 'Se connecter'}
                      </GlassButton>
                    </form>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[var(--tp-divider)]" />
                      <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--tp-text-muted)]">
                        ou
                      </span>
                      <div className="flex-grow border-t border-[var(--tp-divider)]" />
                    </div>

                    <GlassButton
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading || googleLoading}
                      fullWidth
                      size="md"
                      variant="ghost"
                    >
                      <LogIn className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{googleLoading ? 'Connexion Google en cours...' : 'Continuer avec Google'}</span>
                    </GlassButton>

                    <div className="pt-3 border-t border-[var(--tp-divider)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tp-text-secondary)]">
                      <span>Pas encore de compte Terrain+ ?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setFeedback(null);
                          setView('register');
                        }}
                        className="font-bold text-[var(--tp-accent-cyan)] hover:underline cursor-pointer min-h-[36px] px-1"
                      >
                        Créer un compte gratuitement
                      </button>
                    </div>
                  </motion.div>
                )}

                {view === 'register' && (
                  <motion.div
                    key="register"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]">
                          Créer un compte
                        </h1>
                        <span className="text-xs font-mono font-bold text-[var(--tp-accent-cyan)] tabular-nums shrink-0">
                          Étape {registerStep}/2
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2" aria-label="Progression de l’inscription">
                        <div className="h-1.5 rounded-full bg-[var(--tp-accent-gold)]" />
                        <div
                          className={`h-1.5 rounded-full transition-colors duration-200 ${
                            registerStep === 2 ? 'bg-[var(--tp-accent-gold)]' : 'bg-[var(--tp-surface-subtle)]'
                          }`}
                        />
                      </div>
                      <p className="text-sm text-[var(--tp-text-secondary)]">
                        {registerStep === 1
                          ? 'Choisissez votre profil et renseignez vos coordonnées principales.'
                          : role === 'doctor'
                          ? 'Définissez vos accès et joignez les photos recto/verso de votre carte ONMSN.'
                          : 'Définissez votre mot de passe et recevez votre code OTP par e-mail.'}
                      </p>
                    </div>

                    {feedback &&
                      (feedback.type === 'ok' ? (
                        <SuccessBanner message={feedback.msg} />
                      ) : (
                        <ErrorBanner message={feedback.msg} />
                      ))}

                    <form onSubmit={handleRegister} className="space-y-5">
                      {registerStep === 1 ? (
                        <>
                          {/* Section 1: Profile Type */}
                          <div className="space-y-2.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-[var(--tp-text-muted)]">
                              1. Type de compte
                            </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setAccountChoice('athlete_standard')}
                            className={`min-h-[60px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                              accountChoice === 'athlete_standard'
                                ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                                : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                            }`}
                          >
                            <UserPlus className="w-4 h-4" strokeWidth={1.75} />
                            <span>Sportif</span>
                            <span className="text-[11px] font-normal opacity-80">Suivi 18+</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setAccountChoice('athlete_student')}
                            className={`min-h-[60px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                              accountChoice === 'athlete_student'
                                ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                                : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                            }`}
                          >
                            <GraduationCap className="w-4 h-4" strokeWidth={1.75} />
                            <span>Étudiant</span>
                            <span className="text-[11px] font-normal opacity-80">E-mail univ.</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setAccountChoice('doctor')}
                            className={`min-h-[60px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                              accountChoice === 'doctor'
                                ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                                : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                            <span>Médecin ONMSN</span>
                            <span className="text-[11px] font-normal opacity-80">Praticien</span>
                          </button>
                        </div>
                      </div>

                      {isStudent && (
                        <div className="tp-glass-subtle p-4 space-y-3 border-[var(--tp-glass-border-active)]">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5">
                              <GraduationCap className="w-4 h-4" strokeWidth={1.75} />
                              <span>Inscription Étudiant · Adresse universitaire requise</span>
                            </p>
                            <p className="text-xs text-[var(--tp-text-secondary)]">
                              Utilisez votre adresse officielle d’université (ex. UCAD :{' '}
                              <span className="font-mono text-[var(--tp-text-primary)]">@univ-ucad.sn</span>, UIDT :{' '}
                              <span className="font-mono text-[var(--tp-text-primary)]">@univ-thies.sn</span>).
                            </p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                                Université / Établissement *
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
                                E-mail universitaire (OTP) *
                              </label>
                              <input
                                type="email"
                                required={isStudent}
                                value={studentEmail}
                                onChange={(e) => setStudentEmail(e.target.value)}
                                placeholder={selectedUniInfo?.example || 'prenom.nom@univ-ucad.sn'}
                                className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                              />
                              {selectedUniInfo && (
                                <p className="text-[11px] text-[var(--tp-text-muted)] mt-1 font-mono">
                                  Domaine attendu : {selectedUniInfo.domains.map((d) => `@${d}`).join(' / ')}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Section 2: Identity & Location */}
                      <div className="space-y-3 pt-2 border-t border-[var(--tp-divider)]">
                        <p className="text-xs font-bold uppercase tracking-wider text-[var(--tp-text-muted)]">
                          2. Identité &amp; localisation
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                              Prénom *
                            </label>
                            <input
                              required
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              placeholder="Ex. Moussa"
                              className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                              Nom *
                            </label>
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
                              placeholder="Ex. Fann Résidence, Grand-Yoff"
                              className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                              Ville *
                            </label>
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
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                        <GlassButton type="submit" disabled={loading || googleLoading} fullWidth size="lg" variant="primary">
                          <span>
                            {role === 'doctor'
                              ? 'Continuer vers les justificatifs ONMSN'
                              : 'Continuer vers la sécurité du compte'}
                          </span>
                          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                        </GlassButton>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Step 1 recap pill */}
                      <div className="tp-glass-subtle px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-[var(--tp-text-primary)] truncate">
                            {firstName} {lastName} ·{' '}
                            {role === 'doctor' ? 'Médecin ONMSN' : isStudent ? 'Étudiant campus' : 'Sportif 18+'}
                          </p>
                          <p className="text-[var(--tp-text-secondary)] truncate">
                            {phone} · {city}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFeedback(null);
                            setRegisterStep(1);
                          }}
                          className="inline-flex items-center gap-1 font-bold text-[var(--tp-accent-cyan)] hover:underline min-h-[36px] px-2 cursor-pointer shrink-0"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Modifier</span>
                        </button>
                      </div>

                      {/* Section 3: Credentials & Professional Info */}
                      <div className="space-y-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-[var(--tp-text-muted)]">
                          {role === 'doctor' ? '3. Accès & carte professionnelle' : '3. Accès sécurisé'}
                        </p>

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
                            <div className="relative">
                              <input
                                type={showRegisterPassword ? 'text' : 'password'}
                                required
                                minLength={8}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-3.5 pr-11 py-2.5 text-sm min-h-[44px]"
                              />
                              <button
                                type="button"
                                onClick={() => setShowRegisterPassword((prev) => !prev)}
                                aria-label={showRegisterPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full inline-flex items-center justify-center text-[var(--tp-text-muted)] hover:text-[var(--tp-text-primary)] cursor-pointer"
                              >
                                {showRegisterPassword ? (
                                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                                ) : (
                                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {role === 'doctor' && (
                          <div className="tp-glass-subtle p-4 space-y-4 border-[var(--tp-glass-border-active)]">
                            <div className="space-y-0.5">
                              <p className="text-xs font-bold text-[var(--tp-accent-cyan)]">
                                Informations professionnelles &amp; carte de l’Ordre National des Médecins du Sénégal (ONMSN)
                              </p>
                              <p className="text-[11px] text-[var(--tp-text-secondary)]">
                                Tous les champs sont obligatoires. Vérifiez la netteté des photos recto et verso de votre carte professionnelle avant l’envoi.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                                  Spécialité principale *
                                </label>
                                <select
                                  required={role === 'doctor'}
                                  value={specialtyId}
                                  onChange={(e) => setSpecialtyId(e.target.value)}
                                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                                >
                                  {specialties.length === 0 && (
                                    <option value="">Chargement...</option>
                                  )}
                                  {specialties.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                                  N° Ordre des Médecins *
                                </label>
                                <input
                                  required={role === 'doctor'}
                                  minLength={3}
                                  value={orderNumber}
                                  onChange={(e) => setOrderNumber(e.target.value)}
                                  placeholder="ONMSN-..."
                                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                                  Clinique / Structure *
                                </label>
                                <input
                                  required={role === 'doctor'}
                                  minLength={3}
                                  value={facilityName}
                                  onChange={(e) => setFacilityName(e.target.value)}
                                  placeholder="Centre médico-sportif"
                                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              <div
                                className={`rounded-[var(--tp-radius-inner)] border p-3 text-xs transition-colors space-y-2 ${
                                  cardFrontFile
                                    ? 'border-[var(--tp-accent-cyan)] bg-[var(--tp-accent-primary-soft)]'
                                    : 'border-[var(--tp-glass-border)] bg-[var(--tp-surface-subtle)] hover:border-[var(--tp-glass-border-active)]'
                                }`}
                              >
                                <label className="flex flex-col gap-1.5 cursor-pointer">
                                  <span className="font-semibold text-[var(--tp-text-primary)] flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5">
                                      <Camera className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                                      <span>Carte pro · Photo Recto *</span>
                                    </span>
                                    {cardFrontFile ? (
                                      <CheckCircle2 className="h-4 w-4 text-[var(--tp-status-success-text)] shrink-0" strokeWidth={2} />
                                    ) : (
                                      <Upload className="h-3.5 w-3.5 text-[var(--tp-text-muted)] shrink-0" strokeWidth={1.75} />
                                    )}
                                  </span>
                                  {cardFrontPreviewUrl ? (
                                    <div className="relative overflow-hidden rounded-lg border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] aspect-[16/10]">
                                      <img
                                        src={cardFrontPreviewUrl}
                                        alt="Aperçu recto carte professionnelle"
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-[var(--tp-text-secondary)]">
                                      JPG, PNG ou WebP · 5 Mo max
                                    </span>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => handleCardPhotoSelect('front', e.target.files?.[0] || null)}
                                    className="sr-only"
                                  />
                                </label>
                                {cardFrontFile && (
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--tp-text-secondary)]">
                                    <span className="truncate">
                                      {cardFrontFile.name} ({Math.max(1, Math.round(cardFrontFile.size / 1024))} Ko)
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCardPhotoSelect('front', null)}
                                      aria-label="Supprimer la photo recto"
                                      className="inline-flex items-center gap-1 font-semibold text-[var(--tp-status-danger-text)] hover:underline cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                                      <span>Retirer</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div
                                className={`rounded-[var(--tp-radius-inner)] border p-3 text-xs transition-colors space-y-2 ${
                                  cardBackFile
                                    ? 'border-[var(--tp-accent-cyan)] bg-[var(--tp-accent-primary-soft)]'
                                    : 'border-[var(--tp-glass-border)] bg-[var(--tp-surface-subtle)] hover:border-[var(--tp-glass-border-active)]'
                                }`}
                              >
                                <label className="flex flex-col gap-1.5 cursor-pointer">
                                  <span className="font-semibold text-[var(--tp-text-primary)] flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5">
                                      <Camera className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                                      <span>Carte pro · Photo Verso *</span>
                                    </span>
                                    {cardBackFile ? (
                                      <CheckCircle2 className="h-4 w-4 text-[var(--tp-status-success-text)] shrink-0" strokeWidth={2} />
                                    ) : (
                                      <Upload className="h-3.5 w-3.5 text-[var(--tp-text-muted)] shrink-0" strokeWidth={1.75} />
                                    )}
                                  </span>
                                  {cardBackPreviewUrl ? (
                                    <div className="relative overflow-hidden rounded-lg border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] aspect-[16/10]">
                                      <img
                                        src={cardBackPreviewUrl}
                                        alt="Aperçu verso carte professionnelle"
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-[var(--tp-text-secondary)]">
                                      JPG, PNG ou WebP · 5 Mo max
                                    </span>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => handleCardPhotoSelect('back', e.target.files?.[0] || null)}
                                    className="sr-only"
                                  />
                                </label>
                                {cardBackFile && (
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--tp-text-secondary)]">
                                    <span className="truncate">
                                      {cardBackFile.name} ({Math.max(1, Math.round(cardBackFile.size / 1024))} Ko)
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCardPhotoSelect('back', null)}
                                      aria-label="Supprimer la photo verso"
                                      className="inline-flex items-center gap-1 font-semibold text-[var(--tp-status-danger-text)] hover:underline cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                                      <span>Retirer</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[var(--tp-text-secondary)] cursor-pointer min-h-[44px]">
                        <input
                          type="checkbox"
                          required
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          className="mt-1 h-4 w-4 shrink-0"
                        />
                        <span>
                          Je certifie avoir 18 ans ou plus et j’accepte les règles d’utilisation de l’espace Terrain+ Sénégal.
                        </span>
                      </label>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <GlassButton
                          type="button"
                          onClick={() => {
                            setFeedback(null);
                            setRegisterStep(1);
                          }}
                          variant="ghost"
                          size="lg"
                          className="sm:w-auto"
                        >
                          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                          <span>Retour</span>
                        </GlassButton>
                        <GlassButton type="submit" disabled={loading || googleLoading} fullWidth size="lg" variant="primary">
                          {loading ? 'Création et envoi du code...' : 'Créer mon compte et recevoir le code'}
                        </GlassButton>
                      </div>
                    </>
                  )}
                    </form>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[var(--tp-divider)]" />
                      <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--tp-text-muted)]">
                        ou
                      </span>
                      <div className="flex-grow border-t border-[var(--tp-divider)]" />
                    </div>

                    <GlassButton
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading || googleLoading}
                      fullWidth
                      size="md"
                      variant="ghost"
                    >
                      <LogIn className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{googleLoading ? 'Connexion Google en cours...' : 'Continuer avec Google (Sportif)'}</span>
                    </GlassButton>

                    <div className="pt-3 border-t border-[var(--tp-divider)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tp-text-secondary)]">
                      <span>Vous avez déjà un compte ?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setFeedback(null);
                          setView('login');
                        }}
                        className="font-bold text-[var(--tp-accent-cyan)] hover:underline cursor-pointer min-h-[36px] px-1"
                      >
                        Se connecter
                      </button>
                    </div>
                  </motion.div>
                )}

                {view === 'otp' && (
                  <motion.div
                    key="otp"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setView('login');
                        setFeedback(null);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[44px] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                      <span>Retour à la connexion</span>
                    </button>

                    <div className="flex items-center gap-2.5 text-[var(--tp-text-primary)] font-display font-bold text-lg">
                      <MailCheck className="w-5 h-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <span>Vérification par e-mail</span>
                    </div>

                    {feedback &&
                      (feedback.type === 'ok' ? (
                        <SuccessBanner message={feedback.msg} />
                      ) : (
                        <ErrorBanner message={feedback.msg} />
                      ))}

                    {sandboxOtpHint && (
                      <div className="tp-badge-warning p-3 text-sm">
                        <strong>Code OTP de test :</strong>{' '}
                        <span className="font-mono font-bold text-base tracking-widest tabular-nums">
                          {sandboxOtpHint}
                        </span>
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
                        className="w-full text-center font-mono tabular-nums text-2xl tracking-[0.28em] sm:tracking-[0.5em] py-3.5"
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
                  </motion.div>
                )}

                {view === 'forgot' && (
                  <motion.div
                    key="forgot"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setView('login');
                        setFeedback(null);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[44px] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                      <span>Retour à la connexion</span>
                    </button>

                    <div className="flex items-center gap-2.5 text-[var(--tp-text-primary)] font-display font-bold text-lg">
                      <KeyRound className="w-5 h-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <span>Réinitialisation du mot de passe</span>
                    </div>

                    {feedback &&
                      (feedback.type === 'ok' ? (
                        <SuccessBanner message={feedback.msg} />
                      ) : (
                        <ErrorBanner message={feedback.msg} />
                      ))}

                    {sandboxOtpHint && (
                      <div className="tp-badge-warning p-3 text-sm">
                        <strong>Code OTP de test :</strong>{' '}
                        <span className="font-mono font-bold text-base tracking-widest tabular-nums">
                          {sandboxOtpHint}
                        </span>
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
                            <div className="relative">
                              <input
                                type={showResetPassword ? 'text' : 'password'}
                                required
                                minLength={8}
                                value={resetPassword}
                                onChange={(e) => setResetPassword(e.target.value)}
                                className="w-full pl-3.5 pr-11 py-2.5 text-sm min-h-[44px]"
                              />
                              <button
                                type="button"
                                onClick={() => setShowResetPassword((prev) => !prev)}
                                aria-label={showResetPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full inline-flex items-center justify-center text-[var(--tp-text-muted)] hover:text-[var(--tp-text-primary)] cursor-pointer"
                              >
                                {showResetPassword ? (
                                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                                ) : (
                                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                                )}
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                      <GlassButton type="submit" disabled={loading} fullWidth size="lg" variant="primary">
                        {resetRequested ? 'Enregistrer le mot de passe' : 'Recevoir le code OTP'}
                      </GlassButton>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen tp-ambient flex items-center justify-center px-4">
          <div className="w-full max-w-md">
            <SkeletonCard rows={4} />
          </div>
        </main>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
