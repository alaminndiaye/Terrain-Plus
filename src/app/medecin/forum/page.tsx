'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Flag, MessageCircle, MessageSquare, MessageSquarePlus, Search, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';

interface TopicItem {
  id: string;
  category: string;
  title: string;
  body: string;
  isPinned: boolean;
  repliesCount: number;
  lastActivityAt: string;
  createdAt: string;
  authorName: string;
  authorSpecialty: string;
}

interface PostItem {
  id: string;
  body: string;
  createdAt: string;
  authorName: string;
  authorSpecialty: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: 'Tous les sujets',
  clinical_case_anon: 'Cas cliniques anonymisés',
  protocols: 'Protocoles & recommandations',
  prevention: 'Prévention & reprise',
  specialty: 'Par spécialité',
  platform: 'Vie de la plateforme',
};

export default function DoctorForumPage() {
  const [topics, setTopics] = useState<TopicItem[]>([]);
  const [rule, setRule] = useState('');
  const [category, setCategory] = useState('all');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<{
    id: string;
    title: string;
    body: string;
    authorName: string;
    createdAt: string;
  } | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [replyBody, setReplyBody] = useState('');

  // New topic state
  const [showCreate, setShowCreate] = useState(false);
  const [newCat, setNewCat] = useState('clinical_case_anon');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');

  const [loading, setLoading] = useState(true);
  const [notVerified, setNotVerified] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTopics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (q.trim()) params.set('q', q.trim());
      const res = await apiFetch<{ anonymizationRule: string; topics: TopicItem[] }>(
        `/api/doctor/community/forum/topics?${params.toString()}`
      );
      setRule(res.anonymizationRule);
      setTopics(res.topics || []);
      setNotVerified(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Accès refusé.';
      if (msg.toLowerCase().includes('vérifié')) {
        setNotVerified(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  const loadThread = useCallback(async (topicId: string) => {
    setError(null);
    try {
      const res = await apiFetch<{
        topic: { id: string; title: string; body: string; authorName: string; createdAt: string };
        posts: PostItem[];
      }>(`/api/doctor/community/forum/topics/${topicId}`);
      setActiveTopic(res.topic);
      setPosts(res.posts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger cette discussion.');
    }
  }, []);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  async function handleCreateTopic(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ topic: { id: string } }>('/api/doctor/community/forum/topics', {
        method: 'POST',
        body: { category: newCat, title: newTitle, body: newBody },
      });
      setNewTitle('');
      setNewBody('');
      setShowCreate(false);
      setNotice('Sujet publié sur le forum médical anonymisé.');
      await loadTopics();
      setSelectedId(res.topic.id);
      await loadThread(res.topic.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publication impossible.');
    }
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !replyBody.trim()) return;
    setError(null);
    try {
      await apiFetch(`/api/doctor/community/forum/topics/${selectedId}`, {
        method: 'POST',
        body: { body: replyBody },
      });
      setReplyBody('');
      setNotice('Réponse publiée.');
      await Promise.all([loadThread(selectedId), loadTopics()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Réponse impossible.');
    }
  }

  async function handleReport(targetType: 'topic' | 'post', targetId: string) {
    setError(null);
    setNotice(null);
    try {
      await apiFetch('/api/doctor/community/forum/report', {
        method: 'POST',
        body: {
          targetType,
          targetId,
          reason: 'Signalement pour non-respect de l’anonymisation ou modération requise.',
        },
      });
      setNotice('Signalement transmis à l’équipe de modération Terrain+.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signalement impossible.');
    }
  }

  return (
    <AppShell requireAuthRole="doctor">
      <div className="space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Communauté réservée aux médecins vérifiés"
          title="Forum médical entre confrères"
          rightSlot={
            !notVerified ? (
              <GlassButton type="button" onClick={() => setShowCreate((s) => !s)} variant="primary" size="md">
                <MessageSquarePlus className="w-4 h-4" strokeWidth={1.75} />
                <span>{showCreate ? 'Fermer le formulaire' : 'Nouveau sujet'}</span>
              </GlassButton>
            ) : (
              <span className="tp-badge-cyan px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Accès vérifié requis</span>
              </span>
            )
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
            aria-selected={true}
            className="min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-button)] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm whitespace-nowrap"
          >
            <Users className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Forum médical</span>
          </Link>
          <Link
            href="/medecin/confreres"
            role="tab"
            aria-selected={false}
            className="min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-button)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Messages confrères</span>
          </Link>
        </div>

        {notVerified ? (
          <GlassCard className="border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] space-y-3">
            <h2 className="font-display font-bold text-lg text-[var(--tp-status-warning-text)]">
              Accès réservé aux praticiens vérifiés
            </h2>
            <p className="text-sm text-[var(--tp-text-primary)]">
              Le forum médical n’est accessible qu’après validation de vos justificatifs professionnels par l’équipe Terrain+.
            </p>
            <GlassLinkButton href="/medecin/verification" variant="primary" size="md">
              Compléter ma vérification
            </GlassLinkButton>
          </GlassCard>
        ) : (
          <>
            {rule && (
              <div className="p-4 rounded-[var(--tp-radius-inner)] border border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-[var(--tp-status-warning-text)] text-xs flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{rule}</span>
              </div>
            )}

            {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}
            {error && <ErrorBanner message={error} onRetry={loadTopics} />}

            {showCreate && (
              <GlassCard>
                <form onSubmit={handleCreateTopic} className="space-y-3">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Publier un sujet anonymisé
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                      className="min-h-[44px] px-3 py-2 text-sm"
                    >
                      <option value="clinical_case_anon">Cas clinique anonymisé</option>
                      <option value="protocols">Protocoles médicaux</option>
                      <option value="prevention">Prévention &amp; reprise</option>
                      <option value="specialty">Échange par spécialité</option>
                      <option value="platform">Plateforme Terrain+</option>
                    </select>
                    <input
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Titre explicite (sans identité patient)"
                      className="sm:col-span-2 min-h-[44px] px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    placeholder="Contexte clinique anonymisé (âge approx., sport, symptômes, question aux confrères)..."
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                  <GlassButton type="submit" variant="primary" size="md">
                    Publier sur le forum
                  </GlassButton>
                </form>
              </GlassCard>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCategory(k)}
                  className={`min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-pill)] text-xs font-semibold transition cursor-pointer ${
                    category === k
                      ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] font-bold'
                      : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] hover:bg-[var(--tp-glass-bg-hover)]'
                  }`}
                >
                  {label}
                </button>
              ))}
              <div className="relative ml-auto w-full sm:w-auto">
                <Search
                  className="w-4 h-4 text-[var(--tp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full sm:w-56 min-h-[44px] pl-9 pr-4 py-2 rounded-[var(--tp-radius-pill)] text-xs"
                />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 space-y-3">
                  <SkeletonCard rows={3} />
                  <SkeletonCard rows={3} />
                </div>
                <div className="lg:col-span-3">
                  <SkeletonCard rows={6} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 space-y-2.5">
                  {topics.length === 0 ? (
                    <EmptyState
                      icon={<MessageSquare className="w-5 h-5" strokeWidth={1.75} />}
                      title="Aucun sujet dans cette catégorie"
                      description="Ouvrez une nouvelle discussion clinique anonymisée avec vos confrères."
                      onAction={() => setShowCreate(true)}
                      actionLabel="Créer un sujet"
                    />
                  ) : (
                    topics.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(t.id);
                          loadThread(t.id);
                        }}
                        className={`w-full text-left p-4 rounded-[var(--tp-radius-card)] border transition cursor-pointer ${
                          selectedId === t.id
                            ? 'border-[var(--tp-accent-cyan)] bg-[var(--tp-accent-primary-soft)]'
                            : 'tp-glass tp-glass-interactive'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[var(--tp-text-muted)] mb-1">
                          <span className="font-semibold text-[var(--tp-accent-cyan)]">
                            {CATEGORY_LABELS[t.category] || t.category}
                          </span>
                          <span className="font-mono tabular-nums">{t.repliesCount} réponse(s)</span>
                        </div>
                        <p className="font-bold text-sm text-[var(--tp-text-primary)]">{t.title}</p>
                        <p className="text-xs text-[var(--tp-text-secondary)] line-clamp-2 mt-1">{t.body}</p>
                        <p className="text-[11px] text-[var(--tp-text-muted)] mt-2">
                          Par {t.authorName} · {formatDateTimeFr(t.lastActivityAt)}
                        </p>
                      </button>
                    ))
                  )}
                </div>

                <GlassCard className="lg:col-span-3">
                  {!activeTopic ? (
                    <EmptyState
                      icon={<MessageSquare className="w-5 h-5" strokeWidth={1.75} />}
                      title="Sélectionnez un sujet"
                      description="Choisissez une discussion dans la liste pour lire les échanges confraternels et partager votre avis."
                    />
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--tp-divider)]">
                        <div>
                          <h2 className="font-display text-lg font-bold text-[var(--tp-text-primary)]">
                            {activeTopic.title}
                          </h2>
                          <p className="text-xs text-[var(--tp-text-muted)] mt-0.5">
                            Par {activeTopic.authorName} · {formatDateTimeFr(activeTopic.createdAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReport('topic', activeTopic.id)}
                          className="min-h-[44px] px-3.5 py-2 tp-btn-ghost text-xs text-[var(--tp-text-secondary)] hover:text-[var(--tp-status-danger-text)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Signaler</span>
                        </button>
                      </div>
                      <p className="text-sm text-[var(--tp-text-primary)] whitespace-pre-wrap leading-relaxed">
                        {activeTopic.body}
                      </p>

                      <div className="space-y-2.5 pt-2">
                        {posts.map((p) => (
                          <div key={p.id} className="p-3.5 tp-glass-subtle space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-[var(--tp-text-muted)]">
                              <span className="font-semibold text-[var(--tp-text-primary)]">
                                {p.authorName} {p.authorSpecialty ? `· ${p.authorSpecialty}` : ''}
                              </span>
                              <div className="flex items-center gap-2">
                                <span>{formatDateTimeFr(p.createdAt)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleReport('post', p.id)}
                                  title="Signaler cette réponse"
                                  aria-label="Signaler cette réponse"
                                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[var(--tp-text-muted)] hover:text-[var(--tp-status-danger-text)] transition cursor-pointer"
                                >
                                  <Flag className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-[var(--tp-text-primary)] whitespace-pre-wrap">{p.body}</p>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handleReply} className="pt-3 border-t border-[var(--tp-divider)] space-y-3">
                        <textarea
                          required
                          rows={3}
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          placeholder="Partager votre avis confraternel (sans information identifiante patient)..."
                          className="w-full px-3.5 py-2.5 text-sm"
                        />
                        <GlassButton type="submit" variant="primary" size="md">
                          Publier la réponse
                        </GlassButton>
                      </form>
                    </div>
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
