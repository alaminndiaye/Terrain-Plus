'use client';

import React, { useRef, useState } from 'react';
import { Loader2, Paperclip } from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';
import { MAX_IMAGE_OR_DOC_BYTES, MAX_VIDEO_BYTES } from '@/lib/config';

interface MediaUploaderProps {
  caseId: string;
  disabled?: boolean;
  onUploaded: (message: Record<string, unknown>) => void;
  onError: (msg: string) => void;
}

type DocCategory = 'media' | 'ordonnance' | 'examen';

export function MediaUploader({ caseId, disabled, onUploaded, onError }: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [docCategory, setDocCategory] = useState<DocCategory>('media');
  const [uploading, setUploading] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const mediaKind = file.type.startsWith('video/')
      ? 'video'
      : file.type === 'application/pdf'
      ? 'document'
      : 'image';

    const maxBytes = mediaKind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_OR_DOC_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      onError(
        mediaKind === 'video'
          ? 'La vidéo dépasse la limite autorisée de 25 Mo.'
          : 'Le fichier dépasse la limite autorisée de 10 Mo.'
      );
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const categoryLabel =
      docCategory === 'ordonnance'
        ? 'Ordonnance médicale'
        : docCategory === 'examen'
        ? 'Examen / bilan médical'
        : mediaKind === 'video'
        ? 'Vidéo'
        : mediaKind === 'document'
        ? 'Document PDF'
        : 'Image';

    setUploading(true);
    try {
      const prep = await apiFetch<{ storagePath: string; signedUrl: string; safeName: string }>(
        `/api/cases/${caseId}/attachments/prepare`,
        {
          method: 'POST',
          body: {
            filename: file.name,
            mediaKind,
            byteSize: file.size,
          },
        }
      );

      const putRes = await fetch(prep.signedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error('Échec du transfert vers le stockage sécurisé.');
      }

      const committed = await apiFetch<{ message: Record<string, unknown> }>(
        `/api/cases/${caseId}/attachments/commit`,
        {
          method: 'POST',
          body: {
            storagePath: prep.storagePath,
            originalName: file.name,
            docCategory,
            caption: `${categoryLabel} partagé(e) : ${file.name}`,
          },
        }
      );

      onUploaded(committed.message);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Impossible d’envoyer ce fichier.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,application/pdf"
        className="hidden"
        onChange={handleFileSelect}
      />
      <label className="sr-only" htmlFor={`doc-cat-${caseId}`}>
        Type de pièce
      </label>
      <select
        id={`doc-cat-${caseId}`}
        value={docCategory}
        disabled={disabled || uploading}
        onChange={(e) => setDocCategory(e.target.value as DocCategory)}
        className="min-h-[44px] px-2.5 py-2 text-xs font-medium"
      >
        <option value="media">Fichier / Photo</option>
        <option value="ordonnance">Ordonnance (PDF)</option>
        <option value="examen">Examen / Bilan</option>
      </select>
      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        title="Joindre une ordonnance PDF, un examen, une image ou une vidéo"
        className="tp-btn-ghost px-3.5 py-2.5 min-h-[44px] text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
      >
        {uploading ? (
          <Loader2 className="w-4 h-4 text-[var(--tp-accent-cyan)] animate-spin" strokeWidth={1.75} />
        ) : (
          <Paperclip className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
        )}
        <span className={uploading ? 'inline' : 'hidden sm:inline'}>{uploading ? 'Envoi...' : 'Joindre'}</span>
      </button>
    </div>
  );
}
