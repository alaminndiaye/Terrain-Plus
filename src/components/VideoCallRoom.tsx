'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Wifi } from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface VideoCallRoomProps {
  caseId: string;
  userId: string;
  peerName: string;
  onClose: () => void;
}

export function VideoCallRoom({ caseId, userId, peerName, onClose }: VideoCallRoomProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseBrowserClient>>['channel']> | null>(
    null
  );

  const [statusText, setStatusText] = useState('Initialisation caméra et micro...');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function startCall() {
      try {
        const cfg = await apiFetch<{ channelName: string; iceServers: RTCIceServer[] }>(
          `/api/cases/${caseId}/video`
        );
        await apiFetch(`/api/cases/${caseId}/video`, {
          method: 'POST',
          body: { action: 'start' },
        });

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
        if (!active) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = mediaStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = mediaStream;
        }

        const pc = new RTCPeerConnection({ iceServers: cfg.iceServers });
        pcRef.current = pc;
        mediaStream.getTracks().forEach((track) => pc.addTrack(track, mediaStream));

        pc.ontrack = (event) => {
          if (remoteVideoRef.current && event.streams[0]) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setStatusText(`En ligne avec ${peerName}`);
          }
        };

        pc.onconnectionstatechange = () => {
          if (pc.connectionState === 'connected') setStatusText(`Visio connectée · ${peerName}`);
          if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
            setStatusText('Connexion instable : poursuivez par messagerie si besoin.');
          }
        };

        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          setStatusText('Salle locale prête (configurez Supabase Realtime pour la visio distante).');
          return;
        }

        const channel = supabase.channel(cfg.channelName, {
          config: { broadcast: { self: false } },
        });
        channelRef.current = channel;

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            channel.send({
              type: 'broadcast',
              event: 'signal',
              payload: { from: userId, type: 'ice', candidate: event.candidate },
            });
          }
        };

        channel
          .on('broadcast', { event: 'signal' }, async ({ payload }) => {
            if (!payload || payload.from === userId) return;
            try {
              if (payload.type === 'ready') {
                setStatusText('Participant détecté, connexion en cours...');
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                channel.send({
                  type: 'broadcast',
                  event: 'signal',
                  payload: { from: userId, type: 'offer', sdp: offer },
                });
              } else if (payload.type === 'offer') {
                await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                channel.send({
                  type: 'broadcast',
                  event: 'signal',
                  payload: { from: userId, type: 'answer', sdp: answer },
                });
              } else if (payload.type === 'answer') {
                await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
              } else if (payload.type === 'ice' && payload.candidate) {
                await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
              } else if (payload.type === 'hangup') {
                setStatusText(`${peerName} a quitté la visio.`);
              }
            } catch {
              setStatusText('Négociation WebRTC en cours… vérifiez votre connexion si cela persiste.');
            }
          })
          .subscribe((subStatus) => {
            if (subStatus === 'SUBSCRIBED') {
              setStatusText(`En attente de ${peerName}...`);
              channel.send({
                type: 'broadcast',
                event: 'signal',
                payload: { from: userId, type: 'ready' },
              });
            }
          });
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Impossible d’accéder à la caméra ou au microphone. Vérifiez les permissions du navigateur.'
        );
      }
    }

    startCall();

    return () => {
      active = false;
      channelRef.current?.send({
        type: 'broadcast',
        event: 'signal',
        payload: { from: userId, type: 'hangup' },
      });
      channelRef.current?.unsubscribe();
      pcRef.current?.close();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      apiFetch(`/api/cases/${caseId}/video`, {
        method: 'POST',
        body: { action: 'end' },
      }).catch(() => {});
    };
  }, [caseId, peerName, userId]);

  function toggleMic() {
    const tracks = streamRef.current?.getAudioTracks() || [];
    tracks.forEach((t) => {
      t.enabled = !micOn;
    });
    setMicOn(!micOn);
  }

  function toggleCam() {
    const tracks = streamRef.current?.getVideoTracks() || [];
    tracks.forEach((t) => {
      t.enabled = !camOn;
    });
    setCamOn(!camOn);
  }

  return (
    <div className="tp-glass p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-[var(--tp-text-primary)]">
          <Wifi className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
          <span className="font-semibold">{statusText}</span>
        </div>
        <span className="text-xs font-medium text-[var(--tp-status-success-text)]">
          WebRTC P2P sécurisé (non enregistré)
        </span>
      </div>

      {errorMsg && (
        <div className="tp-badge-danger p-3 text-sm flex flex-wrap items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-xs font-bold underline min-h-[44px] px-2 cursor-pointer"
          >
            Réessayer
          </button>
        </div>
      )}

      <div className="relative bg-[#041A10] rounded-[var(--tp-radius-inner)] overflow-hidden aspect-video max-h-[380px] border border-[var(--tp-glass-border)]">
        <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="absolute bottom-3 right-3 w-28 sm:w-44 aspect-video rounded-[var(--tp-radius-inner)] object-cover border-2 border-[var(--tp-accent-gold)] bg-[#041A10]"
        />
      </div>

      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={toggleMic}
          className={`h-11 w-11 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
            micOn
              ? 'tp-glass-subtle hover:bg-[var(--tp-surface-hover)] text-[var(--tp-text-primary)]'
              : 'bg-[var(--tp-status-warning-bg)] border border-[var(--tp-status-warning-border)] text-[var(--tp-status-warning-text)]'
          }`}
          aria-label="Basculer microphone"
        >
          {micOn ? <Mic className="w-5 h-5" strokeWidth={1.75} /> : <MicOff className="w-5 h-5" strokeWidth={1.75} />}
        </button>
        <button
          type="button"
          onClick={toggleCam}
          className={`h-11 w-11 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
            camOn
              ? 'tp-glass-subtle hover:bg-[var(--tp-surface-hover)] text-[var(--tp-text-primary)]'
              : 'bg-[var(--tp-status-warning-bg)] border border-[var(--tp-status-warning-border)] text-[var(--tp-status-warning-text)]'
          }`}
          aria-label="Basculer caméra"
        >
          {camOn ? <Video className="w-5 h-5" strokeWidth={1.75} /> : <VideoOff className="w-5 h-5" strokeWidth={1.75} />}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-5 py-2.5 rounded-[var(--tp-radius-pill)] bg-[var(--tp-status-danger-solid)] hover:bg-[var(--tp-status-danger-solid-hover)] text-[#FAF7F0] font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" strokeWidth={1.75} />
          Quitter la visio
        </button>
      </div>
    </div>
  );
}
