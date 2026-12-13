'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';

interface SlotItem {
  id: string;
  slot_mode: 'video' | 'physical' | 'both';
  starts_at: string;
  ends_at: string;
  location_label: string;
  status: string;
}

interface AppointmentItem {
  id: string;
  case_id: string;
  appointment_type: 'video' | 'physical';
  proposal_status: string;
  starts_at: string;
  location_label: string;
}

const SLOT_STATUS_LABELS: Record<string, string> = {
  available: 'Disponible',
  booked: 'Réservé',
  blocked: 'Bloqué',
};

const APPT_STATUS_LABELS: Record<string, string> = {
  confirmed: 'Confirmé',
  proposed: 'Proposé',
  declined: 'Refusé',
  cancelled: 'Annulé',
};

export default function DoctorAgendaPage() {
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 86400 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [durationMinutes, setDurationMinutes] = useState<30 | 45 | 60>(30);
  const [slotMode, setSlotMode] = useState<'video' | 'physical' | 'both'>('both');
  const [locationLabel, setLocationLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, w] = await Promise.all([
        apiFetch<{ slots: SlotItem[] }>('/api/doctor/slots'),
        apiFetch<{ appointments: AppointmentItem[] }>('/api/doctor/workspace'),
      ]);
      setSlots(s.slots || []);
      setAppointments(w.appointments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger l’agenda.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handlePublishSlots(e: React.FormEvent) {
    e.preventDefault();
    const todayIso = new Date().toISOString().slice(0, 10);
    if (date < todayIso) {
      setError('La date doit être aujourd’hui ou ultérieure.');
      return;
    }
    if (endTime <= startTime) {
      setError('L’heure de fin doit être postérieure à l’heure de début.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ createdCount: number }>('/api/doctor/slots', {
        method: 'POST',
        body: { date, startTime, endTime, durationMinutes, slotMode, locationLabel },
      });
      setNotice(`${res.createdCount} créneau(x) publié(s) dans votre agenda.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de créer les créneaux.');
    } finally {
      setSubmitting(false);
    }
  }

  const [deletingSlotId, setDeletingSlotId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleDeleteSlot(id: string) {
    if (deletingSlotId) return;
    setDeletingSlotId(id);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/doctor/slots?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      setNotice('Créneau retiré de votre agenda.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setDeletingSlotId(null);
    }
  }

  return (
    <AppShell requireAuthRole="doctor">
      <div className="space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Disponibilités praticien"
          title="Agenda et créneaux de consultation"
          subtitle="Publiez vos plages disponibles pour guider les demandes des sportifs (visio et cabinet)."
        />

        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}
        {error && <ErrorBanner message={error} onRetry={load} />}

        <GlassCard>
          <form onSubmit={handlePublishSlots} className="space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
              <span>Générer des créneaux sur une plage horaire</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Début</label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Fin</label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Durée</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) as 30 | 45 | 60)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm"
                >
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Format</label>
                <select
                  value={slotMode}
                  onChange={(e) => setSlotMode(e.target.value as 'video' | 'physical' | 'both')}
                  className="w-full min-h-[44px] px-3 py-2 text-sm"
                >
                  <option value="both">Visio ou Cabinet</option>
                  <option value="video">Visio uniquement</option>
                  <option value="physical">Cabinet uniquement</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                  Lieu (optionnel)
                </label>
                <input
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  placeholder="Cabinet / Visio"
                  className="w-full min-h-[44px] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <GlassButton type="submit" disabled={submitting} variant="primary" size="md">
              {submitting ? 'Publication...' : 'Publier ces créneaux'}
            </GlassButton>
          </form>
        </GlassCard>

        {loading && slots.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonCard rows={4} />
            <SkeletonCard rows={4} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard className="space-y-3">
              <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Créneaux publiés ({slots.length})</span>
              </h2>
              {slots.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="w-5 h-5" strokeWidth={1.75} />}
                  title="Aucun créneau publié"
                  description="Utilisez le formulaire ci-dessus pour ouvrir une plage horaire de consultation."
                />
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {slots.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 tp-glass-subtle flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[var(--tp-text-primary)]">{formatDateTimeFr(s.starts_at)}</p>
                        <p className="text-[var(--tp-text-secondary)] mt-0.5">
                          Format : {s.slot_mode === 'both' ? 'Visio & Cabinet' : s.slot_mode === 'video' ? 'Visio' : 'Cabinet'} ·{' '}
                          {s.location_label || 'Selon dossier'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 font-semibold ${
                            s.status === 'available'
                              ? 'tp-badge-success'
                              : 'rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-[var(--tp-text-secondary)]'
                          }`}
                        >
                          {SLOT_STATUS_LABELS[s.status] || s.status}
                        </span>
                        {s.status === 'available' && (
                          confirmDeleteId === s.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingSlotId === s.id}
                                onClick={() => handleDeleteSlot(s.id)}
                                className="min-h-[44px] px-3 rounded-full bg-[var(--tp-status-danger-solid)] text-[#FAF7F0] text-xs font-bold cursor-pointer disabled:opacity-60"
                              >
                                {deletingSlotId === s.id ? '...' : 'Confirmer'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[44px] px-2.5 rounded-full tp-glass-subtle text-xs font-semibold cursor-pointer"
                              >
                                Annuler
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(s.id)}
                              title="Supprimer ce créneau"
                              aria-label="Supprimer ce créneau"
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[var(--tp-status-danger-text)] hover:bg-[var(--tp-status-danger-bg)] transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            <GlassCard className="space-y-3">
              <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Rendez-vous associés ({appointments.length})</span>
              </h2>
              {appointments.length === 0 ? (
                <EmptyState
                  icon={<Clock className="w-5 h-5" strokeWidth={1.75} />}
                  title="Aucun rendez-vous associé"
                  description="Les demandes confirmées ou proposées depuis un dossier sportif apparaîtront ici."
                  actionHref="/medecin"
                  actionLabel="Voir mes dossiers"
                />
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {appointments.map((a) => (
                    <Link
                      key={a.id}
                      href={`/medecin/dossiers/${a.case_id}`}
                      className="block p-3.5 tp-glass-subtle tp-glass-interactive text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-semibold text-[var(--tp-text-primary)]">
                        <span>{a.appointment_type === 'video' ? 'Téléconsultation Visio' : 'Consultation Cabinet'}</span>
                        <span className="tp-badge-cyan px-2.5 py-0.5">
                          {APPT_STATUS_LABELS[a.proposal_status] || a.proposal_status}
                        </span>
                      </div>
                      <p className="text-[var(--tp-text-secondary)]">{formatDateTimeFr(a.starts_at)}</p>
                      <p className="text-[var(--tp-text-muted)]">{a.location_label}</p>
                    </Link>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        )}
      </div>
    </AppShell>
  );
}
