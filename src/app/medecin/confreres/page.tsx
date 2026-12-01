'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Lock, MessageCircle, Send } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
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
  const [notVerified, setNotVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDirectory = useCallback(async () => {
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
    loadThread(activeThreadId).catch(() => {});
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
          eyebrow="Messagerie privée chiffrée entre confrères vérifiés"
          title="Discussions directes confrères"
          rightSlot={
            <span className="tp-badge-cyan px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Canal confidentiel
            </span>
          }
        />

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
            {error && (
              <div className="p-4 rounded-[var(--tp-radius-inner)] border border-[var(--tp-status-danger-border)] bg-[var(--tp-status-danger-bg)] text-sm text-[var(--tp-status-danger-text)]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <GlassCard padding="sm" className="space-y-2.5">
                  <h2 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                    Discussions actives ({threads.length})
                  </h2>
                  {threads.length === 0 ? (
                    <p className="text-xs text-[var(--tp-text-muted)]">Sélectionnez un confrère ci-dessous pour démarrer.</p>
                  ) : (
                    threads.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveThreadId(t.id)}
                        className={`w-full min-h-[44px] text-left p-3 rounded-[var(--tp-radius-inner)] border text-xs transition ${
                          activeThreadId === t.id
                            ? 'border-[var(--tp-accent-cyan)] bg-[var(--tp-accent-primary-soft)] shadow-[var(--tp-shadow-halo-cyan)]'
                            : 'border-[var(--tp-glass-border-subtle)] bg-[var(--tp-glass-bg-subtle)] hover:bg-[var(--tp-glass-bg-hover)]'
                        }`}
                      >
                        <p className="font-semibold text-[var(--tp-text-primary)]">{t.peer.publicName}</p>
                        <p className="text-[var(--tp-text-secondary)]">{t.peer.specialtyName}</p>
                      </button>
                    ))
                  )}
                </GlassCard>

                <GlassCard padding="sm" className="space-y-2.5">
                  <h2 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                    Confrères vérifiés ({colleagues.length})
                  </h2>
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {colleagues.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => startConversation(c.id)}
                        className="w-full min-h-[44px] text-left p-3 tp-glass-subtle tp-glass-interactive text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-semibold text-[var(--tp-text-primary)]">{c.publicName}</p>
                          <p className="text-[var(--tp-text-secondary)]">
                            {c.specialtyName} · {c.city}
                          </p>
                        </div>
                        <MessageCircle className="w-4 h-4 text-[var(--tp-accent-cyan)] shrink-0" />
                      </button>
                    ))}
                  </div>
                </GlassCard>
              </div>

              <GlassCard className="lg:col-span-2 flex flex-col min-h-[460px]">
                {!activeThread ? (
                  <p className="text-sm text-[var(--tp-text-muted)] m-auto text-center max-w-md">
                    Choisissez un confrère pour échanger de manière confidentielle (orientation, protocole, avis).
                  </p>
                ) : (
                  <>
                    <div className="pb-3 border-b border-[var(--tp-divider)]">
                      <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                        {activeThread.peer.publicName}
                      </h2>
                      <p className="text-xs text-[var(--tp-accent-cyan)]">{activeThread.peer.specialtyName}</p>
                    </div>

                    <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-[380px] pr-1">
                      {messages.length === 0 ? (
                        <p className="text-xs text-[var(--tp-text-muted)] text-center py-8">Aucun message pour l’instant.</p>
                      ) : (
                        messages.map((m) => {
                          const mine = m.senderId === myId;
                          return (
                            <div
                              key={m.id}
                              className={`p-3.5 rounded-[var(--tp-radius-inner)] text-sm max-w-[85%] ${
                                mine
                                  ? 'ml-auto bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] shadow-[var(--tp-shadow-halo)]'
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

                    <form onSubmit={sendDm} className="pt-3 border-t border-[var(--tp-divider)] flex flex-wrap sm:flex-nowrap gap-2">
                      <input
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Écrire au confrère (ne mentionnez jamais l'identité complète d'un patient sans nécessité de transfert)..."
                        className="flex-1 min-h-[44px] px-3.5 py-2.5 text-sm"
                      />
                      <GlassButton type="submit" variant="primary" size="md">
                        <Send className="w-4 h-4" />
                        <span>Envoyer</span>
                      </GlassButton>
                    </form>
                  </>
                )}
              </GlassCard>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
