'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, QrCode, Search, Upload } from 'lucide-react';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { ErrorBanner } from '@/components/ui/StateFeedback';

interface QrScannerWidgetProps {
  onDetect: (rawValue: string) => void;
  loading?: boolean;
}

export function QrScannerWidget({ onDetect, loading = false }: QrScannerWidgetProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const onDetectRef = useRef(onDetect);
  onDetectRef.current = onDetect;

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualValue, setManualValue] = useState('');

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (decoded?.data) {
          stopCamera();
          onDetectRef.current(decoded.data);
          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  }, [stopCamera]);

  async function startCamera() {
    setCameraError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Caméra indisponible dans ce navigateur. Utilisez l’import photo du QR code ou collez le lien ci-dessous.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      stopCamera();
      setCameraError(
        'Accès caméra refusé ou bloqué. Importez une photo du QR code ou collez le code patient ci-dessous.'
      );
    }
  }

  async function handleImageUpload(file: File | null) {
    if (!file) return;
    setCameraError(null);
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = canvasRef.current || document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) {
            setCameraError('Impossible d’analyser cette image.');
            return;
          }
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = jsQR(imageData.data, imageData.width, imageData.height);
          if (decoded?.data) {
            onDetect(decoded.data);
          } else {
            setCameraError('Aucun QR code Terrain+ détecté sur cette image. Essayez avec une photo plus nette.');
          }
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setCameraError('Image invalide ou illisible.');
      };
      img.src = url;
    } catch {
      setCameraError('Impossible de lire le fichier image.');
    }
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualValue.trim()) return;
    setCameraError(null);
    onDetect(manualValue.trim());
  }

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-10 w-10 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
            <QrCode className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
              Scanner le QR code d’un patient
            </h2>
            <p className="text-xs text-[var(--tp-text-secondary)]">
              Caméra en direct, photo d’écran ou collage du lien sécurisé.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {cameraActive ? (
            <GlassButton type="button" onClick={stopCamera} variant="danger" size="sm">
              <CameraOff className="h-4 w-4" strokeWidth={1.75} />
              <span>Arrêter la caméra</span>
            </GlassButton>
          ) : (
            <GlassButton type="button" onClick={startCamera} disabled={loading} variant="primary" size="sm">
              <Camera className="h-4 w-4" strokeWidth={1.75} />
              <span>Ouvrir la caméra</span>
            </GlassButton>
          )}

          <label className="tp-btn-ghost px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px] cursor-pointer">
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Importer photo QR</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleImageUpload(e.target.files?.[0] || null)}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {cameraError && <ErrorBanner message={cameraError} />}

      {cameraActive && (
        <div className="relative overflow-hidden rounded-[var(--tp-radius-card)] bg-[#041A10] border border-[var(--tp-glass-border-active)] aspect-video max-h-80 w-full">
          <video
            ref={videoRef}
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-44 h-44 rounded-2xl border-2 border-[#F59B0A] shadow-[0_0_0_9999px_rgba(4,26,16,0.45)]" />
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <input
          value={manualValue}
          onChange={(e) => setManualValue(e.target.value)}
          placeholder="Ou collez ici le code / lien du QR patient..."
          className="flex-1 min-h-[44px] px-3.5 py-2 text-sm font-mono"
        />
        <GlassButton type="submit" disabled={loading || !manualValue.trim()} variant="secondary" size="md">
          <Search className="h-4 w-4" strokeWidth={1.75} />
          <span>{loading ? 'Analyse...' : 'Afficher le dossier'}</span>
        </GlassButton>
      </form>
    </GlassCard>
  );
}
