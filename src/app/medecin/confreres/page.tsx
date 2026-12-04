'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, MessageCircle, Send, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { OnmsnSeal } from '@/components/ui/BrandSignatures';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface Colleague {
  id: string;
  publicName: string;
  city: string;
  facilityName: string;
  specialtyName: string;
}

interface ThreadItem {
  id: string;
  peerDoctorId: string;
  peer: { id: string; publicName: string; specialtyName: string };
  lastMessageAt: string;
}

interface DmMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export default function DoctorColleaguesChatPage() {
  const [threads, setThreads] = useState<ThreadItem[]>([]);
  const [colleagues, setColleagues] = useState<Colleague[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DmMessage[]>([]);
  const [myId, setMyId] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [notVerified, setNotVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, sess] = await Promise.all([
        apiFetch<{ threads: ThreadItem[]; colleagues: Colleague[] }>('/api/doctor/community/messages'),
        apiFetch<{ user: { id: string } | null }>('/api/auth/session'),
      ]);
      setThreads(res.threads || []);
      setColleagues(res.colleagues || []);
      setMyId(sess.user?.id || '');
      setNotVerified(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Accès refusé.';
      if (msg.toLowerCase().includes('vérifié')) setNotVerified(true);
      else setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadThread = useCallback(async (threadId: string) => {
    const res = await apiFetch<{ messages: DmMessage[] }>(`/api/doctor/community/messages/${threadId}`);
    setMessages(res.messages || []);
  }, []);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  useEffect(() => {
    if (!activeThreadId) return;
    loadThread(activeThreadId).catch((err) => {
      setError(err instanceof Error ? err.message : 'Impossible de charger la discussion.');
    });
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ?.channel(`dm-${activeThreadId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'doctor_dm_messages', filter: `thread_id=eq.${activeThreadId}` },
        () => loadThread(activeThreadId).catch(() => {})
      )
      .subscribe();

    return () => {
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [activeThreadId, loadThread]);

  async function startConversation(peerDoctorId: string) {
    setError(null);
    try {
      const res = await apiFetch<{ thread: { id: string } }>('/api/doctor/community/messages', {
        method: 'POST',
        body: { peerDoctorId },
      });
      await loadDirectory();
      setActiveThreadId(res.thread.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ouverture discussion impossible.');
    }
  }

  async function sendDm(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThreadId || !text.trim()) return;
    setError(null);
    try {
      await apiFetch(`/api/doctor/community/messages/${activeThreadId}`, {
        method: 'POST',
        body: { body: text },
      });
      setText('');
      await loadThread(activeThreadId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    }
  }

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  return (
    <AppShell requireAuthRole="doctor">
      <div className="space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Messagerie privée chiffrée entre confrères"
          title="Discussions directes confrères"
          rightSlot={
            <span className="tp-badge-cyan px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Canal confidentiel</span>
            </span>
          }
        />

        <div
          role="tablist"
          aria-label="Espace d’échanges médicaux"
          className="inline-grid grid-cols-2 w-full sm:w-auto gap-1.5 p-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
        >
          <Link
            href="/medecin/forum"
            role="tab"
            aria-selected={false}
            className="min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-button)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] whitespace-nowrap"
          >
            <Users className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Forum médical</span>
          </Link>
          <Link
            href="/medecin/confreres"
            role="tab"
            aria-selected={true}
            className="min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-button)] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Messages confrères</span>
          </Link>
        </div>

        {notVerified ? (
          <GlassCard className="border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] space-y-3">
            <p className="font-display font-bold text-lg text-[var(--tp-status-warning-text)]">
              Vérification professionnelle requise
            </p>
            <p className="text-sm text-[var(--tp-text-primary)]">
              Seuls les médecins vérifiés peuvent échanger directement entre confrères sur Terrain+.
            </p>
            <GlassLinkButton href="/medecin/verification" variant="primary" size="md">
              Compléter ma vérification
            </GlassLinkButton>
          </GlassCard>
        ) : (
          <>
            {error && <ErrorBanner message={error} onRetry={loadDirectory} />}

            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <SkeletonCard rows={3} />
                  <SkeletonCard rows={4} />
                </div>
                <div className="lg:col-span-2">
                  <SkeletonCard rows={6} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <GlassCard padding="sm" className="space-y-2.5">
                    <h2 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                      Discussions actives ({threads.length})
                    </h2>
                    {threads.length === 0 ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">
                        Sélectionnez un confrère ci-dessous pour démarrer un échange.
                      </p>
                    ) : (
                      threads.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveThreadId(t.id)}
                          className={`w-full min-h-[44px] text-left p-3 rounded-[var(--tp-radius-inner)] border text-xs transition cursor-pointer ${
                            activeThreadId === t.id
                              ? 'border-[var(--tp-accent-cyan)] bg-[var(--tp-accent-primary-soft)]'
                              : 'border-[var(--tp-glass-border-subtle)] bg-[var(--tp-surface-subtle)] hover:bg-[var(--tp-glass-bg-hover)]'
                          }`}
                        >
                          <p className="font-semibold text-[var(--tp-text-primary)]">{t.peer.publicName}</p>
                          <p className="text-[var(--tp-text-secondary)]">{t.peer.specialtyName}</p>
                        </button>
                      ))
                    )}
                  </GlassCard>

                  <GlassCard padding="sm" className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                        Confrères ({colleagues.length})
                      </h2>
                      <OnmsnSeal />
                    </div>
                    {colleagues.length === 0 ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">Aucun confrère disponible pour le moment.</p>
                    ) : (
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {colleagues.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => startConversation(c.id)}
                            className="w-full min-h-[44px] text-left p-3 tp-glass-subtle tp-glass-interactive text-xs flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div>
                              <p className="font-semibold text-[var(--tp-text-primary)]">{c.publicName}</p>
                              <p className="text-[var(--tp-text-secondary)]">
                                {c.specialtyName} · {c.city}
                              </p>
                            </div>
                            <MessageCircle className="w-4 h-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                          </button>
                        ))}
                      </div>
                    )}
                  </GlassCard>
                </div>

                <GlassCard className="lg:col-span-2 flex flex-col min-h-[460px]">
                  {!activeThread ? (
                    <div className="m-auto w-full max-w-md">
                      <EmptyState
                        icon={<MessageCircle className="w-5 h-5" strokeWidth={1.75} />}
                        title="Sélectionnez un confrère"
                        description="Choisissez une discussion ou un médecin vérifié dans la colonne de gauche pour échanger de manière confidentielle."
                      />
                    </div>
                  ) : (
                    <>
                      <div className="pb-3 border-b border-[var(--tp-divider)] flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                            {activeThread.peer.publicName}
                          </h2>
                          <p className="text-xs text-[var(--tp-accent-cyan)]">{activeThread.peer.specialtyName}</p>
                        </div>
                        <OnmsnSeal />
                      </div>

                      <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-[380px] pr-1">
                        {messages.length === 0 ? (
                          <p className="text-xs text-[var(--tp-text-muted)] text-center py-8">
                            Aucun message pour l’instant.
                          </p>
                        ) : (
                          messages.map((m) => {
                            const mine = m.senderId === myId;
                            return (
                              <div
                                key={m.id}
                                className={`p-3.5 rounded-[var(--tp-radius-inner)] text-sm max-w-[85%] ${
                                  mine
                                    ? 'ml-auto bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border-active)]'
                                    : 'mr-auto tp-glass-subtle text-[var(--tp-text-primary)]'
                                }`}
                              >
                                <p className="whitespace-pre-wrap">{m.body}</p>
                                <p className="text-[10px] mt-1.5 text-[var(--tp-text-secondary)]">
                                  {formatDateTimeFr(m.createdAt)}
                                </p>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <form
                        onSubmit={sendDm}
                        className="pt-3 border-t border-[var(--tp-divider)] flex flex-wrap sm:flex-nowrap gap-2"
                      >
                        <input
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          placeholder="Écrire au confrère (sans identité complète d’un patient hors transfert)..."
                          className="min-w-0 w-full sm:w-auto sm:flex-1 min-h-[44px] px-3.5 py-2.5 text-sm"
                        />
                        <GlassButton type="submit" variant="primary" size="md">
                          <Send className="w-4 h-4" strokeWidth={1.75} />
                          <span>Envoyer</span>
                        </GlassButton>
                      </form>
                    </>
                  )}
                </GlassCard>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
