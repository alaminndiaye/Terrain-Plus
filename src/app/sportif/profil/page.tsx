'use client';

import React, { useEffect, useState } from 'react';
import { GraduationCap, Lock, MapPin, ShieldCheck, User } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
import { SENEGAL_CITIES, SENEGAL_UNIVERSITIES } from '@/lib/config';

export default function AthleteProfilePage() {
  const [account, setAccount] = useState<Record<string, string>>({});
  const [weeklyFrequency, setWeeklyFrequency] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Dakar');
  const [isStudent, setIsStudent] = useState(false);
  const [studentInstitution, setStudentInstitution] = useState<string>(SENEGAL_UNIVERSITIES[0]);
  const [studentEmail, setStudentEmail] = useState('');
  const [consents, setConsents] = useState<Array<{ id: string; consent_type: string; decision: string; created_at: string }>>([]);
  const [reqType, setReqType] = useState<'access' | 'correction' | 'deletion'>('access');
  const [reqNote, setReqNote] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{
        account: Record<string, string>;
        profile: {
          weeklyFrequency: string;
          isStudent?: boolean;
          studentInstitution?: string;
          studentEmail?: string;
          studentCardNumber?: string;
        } | null;
      }>('/api/athlete/profile'),
      apiFetch<{ consents: Array<{ id: string; consent_type: string; decision: string; created_at: string }> }>('/api/account/privacy'),
    ])
      .then(([pRes, privRes]) => {
        setAccount(pRes.account || {});
        setAddress(pRes.account?.address || '');
        setCity(pRes.account?.city || 'Dakar');
        setWeeklyFrequency(pRes.profile?.weeklyFrequency || '');
        setIsStudent(Boolean(pRes.profile?.isStudent));
        if (pRes.profile?.studentInstitution) setStudentInstitution(pRes.profile.studentInstitution);
        setStudentEmail(pRes.profile?.studentEmail || pRes.profile?.studentCardNumber || pRes.account?.email || '');
        setConsents(privRes.consents || []);
      })
      .catch(() => {});
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/api/athlete/profile', {
      method: 'PUT',
      body: {
        address,
        city,
        weeklyFrequency,
        isStudent,
        studentInstitution: isStudent ? studentInstitution : '',
        studentEmail: isStudent ? studentEmail.trim() : '',
      },
    });
    setMsg('Profil mis à jour.');
  }

  async function sendDataRequest(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<{ notice: string }>('/api/account/privacy', {
      method: 'POST',
      body: { requestType: reqType, note: reqNote },
    });
    setMsg(res.notice);
    setReqNote('');
  }

  const cityChoices = Array.from(new Set([city, ...SENEGAL_CITIES].filter(Boolean)));

  return (
    <AppShell requireAuthRole="athlete">
      <div className="max-w-3xl mx-auto space-y-6">
        <PageHeader
          eyebrow="Paramètres & Confidentialité"
          title="Mon profil sportif"
          subtitle="Gérez vos coordonnées, votre statut étudiant (5 000 FCFA) et vos consentements de santé privés."
          backHref="/sportif"
        />

        {msg && (
          <div className="tp-badge-success rounded-[var(--tp-radius-inner)] p-3.5 text-sm font-medium">{msg}</div>
        )}

        <GlassCard variant="elevated" className="flex flex-wrap items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)] flex items-center justify-center font-display font-extrabold text-xl shadow-[var(--tp-shadow-halo-cyan)] shrink-0">
            {account.firstName?.[0]?.toUpperCase() || <User className="h-6 w-6" />}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-[var(--tp-text-primary)] truncate">
              {account.firstName} {account.lastName}
            </h2>
            <p className="text-xs text-[var(--tp-text-secondary)] font-mono tabular-nums mt-0.5">
              {account.phone || 'Téléphone vérifié'} · {city || 'Sénégal'}
            </p>
            {isStudent && (
              <p className="text-xs text-[var(--tp-accent-cyan)] mt-1 font-medium truncate">
                {studentInstitution}
              </p>
            )}
          </div>
          <span className="tp-badge-cyan px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5">
            {isStudent ? (
              <>
                <GraduationCap className="h-3.5 w-3.5" /> Étudiant · 5 000 FCFA
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5" /> Compte 18+ vérifié
              </>
            )}
          </span>
        </GlassCard>

        <GlassCard as="div" padding="md">
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="flex items-center gap-2 text-[var(--tp-text-primary)] font-display font-bold text-lg">
              <MapPin className="h-5 w-5 text-[var(--tp-accent-cyan)]" />
              <h2>Coordonnées, campus &amp; rythme</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Adresse</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Ville</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                >
                  {cityChoices.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                Fréquence d’entraînement
              </label>
              <input
                value={weeklyFrequency}
                onChange={(e) => setWeeklyFrequency(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
              />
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
                    <GraduationCap className="h-3.5 w-3.5" /> Forfait Étudiant (-50 % · 5 000 FCFA TTC par consultation)
                  </strong>
                  <span className="block text-[var(--tp-text-secondary)] mt-0.5">
                    Cochez cette option si vous êtes inscrit(e) dans une université ou école supérieure au Sénégal.
                  </span>
                </span>
              </label>

              {isStudent && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                      Établissement / Université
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

            <GlassButton type="submit" variant="primary" size="md">
              Enregistrer les modifications
            </GlassButton>
          </form>
        </GlassCard>

        <GlassCard as="section" padding="md" className="space-y-4">
          <div className="flex items-center gap-2 text-[var(--tp-text-primary)] font-display font-bold text-lg">
            <Lock className="h-5 w-5 text-[var(--tp-accent-cyan)]" />
            <h2>Consentements enregistrés ({consents.length})</h2>
          </div>

          <ul className="space-y-2 text-xs text-[var(--tp-text-secondary)]">
            {consents.slice(0, 8).map((c) => (
              <li
                key={c.id}
                className="tp-glass-subtle px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-semibold text-[var(--tp-text-primary)]">{c.consent_type}</span>
                <span className="font-mono tabular-nums">
                  <strong className="text-[var(--tp-accent-cyan)]">{c.decision}</strong> · {formatDateTimeFr(c.created_at)}
                </span>
              </li>
            ))}
          </ul>

          <form onSubmit={sendDataRequest} className="pt-4 border-t border-[var(--tp-divider)] space-y-3">
            <h3 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
              Exercer mes droits (Accès, Correction, Suppression)
            </h3>
            <select
              value={reqType}
              onChange={(e) => setReqType(e.target.value as typeof reqType)}
              className="w-full sm:w-auto px-3.5 py-2.5 text-sm min-h-[44px]"
            >
              <option value="access">Accès à mes données</option>
              <option value="correction">Correction</option>
              <option value="deletion">Suppression / Fermeture</option>
            </select>
            <textarea
              required
              minLength={5}
              rows={3}
              value={reqNote}
              onChange={(e) => setReqNote(e.target.value)}
              placeholder="Précisez votre demande..."
              className="w-full px-3.5 py-2.5 text-sm"
            />
            <GlassButton type="submit" variant="secondary" size="sm">
              Envoyer ma demande
            </GlassButton>
          </form>
        </GlassCard>
      </div>
    </AppShell>
  );
}
