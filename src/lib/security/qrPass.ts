import crypto from 'node:crypto';
import { getAppConfig } from '@/lib/config';
import { AppError } from '@/lib/http/errors';
import { randomId } from '@/lib/security/crypto';

export type PatientQrScope = 'profile_and_dossier' | 'profile_only';

interface PatientQrPayload {
  v: 1;
  sub: string;
  scope: PatientQrScope;
  iat: number;
  exp: number;
  jti: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getQrSigningSecret(): string {
  const cfg = getAppConfig();
  return `${cfg.sessionSecret}:terrainplus-qr-v1`;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getQrSigningSecret())
    .update(encodedPayload)
    .digest('hex');
}

export function createSignedPatientQrToken(
  athleteId: string,
  scope: PatientQrScope = 'profile_and_dossier',
  ttlHours = 24
): { token: string; issuedAt: string; expiresAt: string; tokenId: string } {
  if (!UUID_REGEX.test(athleteId)) {
    throw new AppError(400, 'INVALID_ATHLETE_ID', 'Identifiant sportif invalide.');
  }

  const iat = Math.floor(Date.now() / 1000);
  const clampedHours = Math.max(1, Math.min(168, Math.round(ttlHours)));
  const exp = iat + clampedHours * 3600;
  const jti = randomId(6);

  const payload: PatientQrPayload = {
    v: 1,
    sub: athleteId,
    scope,
    iat,
    exp,
    jti,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);

  return {
    token: `tpqr_v1.${encoded}.${sig}`,
    issuedAt: new Date(iat * 1000).toISOString(),
    expiresAt: new Date(exp * 1000).toISOString(),
    tokenId: jti,
  };
}

export function extractQrTokenFromInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    try {
      const parsed = new URL(trimmed, 'https://terrainplus.local');
      const fromQuery = parsed.searchParams.get('code') || parsed.searchParams.get('token');
      if (fromQuery) return fromQuery.trim();
    } catch {
      // Fall through to raw string check
    }
  }

  return trimmed;
}

export function verifySignedPatientQrToken(rawInput: string): {
  athleteId: string;
  scope: PatientQrScope;
  issuedAt: string;
  expiresAt: string;
  tokenId: string;
} {
  const token = extractQrTokenFromInput(rawInput);
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'tpqr_v1') {
    throw new AppError(400, 'INVALID_QR_TOKEN', 'QR code patient invalide ou non reconnu par Terrain+.');
  }

  const [, encoded, providedSig] = parts;
  if (!encoded || !/^[0-9a-f]{64}$/i.test(providedSig)) {
    throw new AppError(400, 'INVALID_QR_SIGNATURE', 'Signature du QR code patient invalide.');
  }

  const expectedSig = signPayload(encoded);
  const actualBuf = Buffer.from(providedSig.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedSig, 'hex');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    throw new AppError(401, 'INVALID_QR_SIGNATURE', 'Ce QR code patient ne peut pas être authentifié.');
  }

  let parsed: PatientQrPayload;
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as PatientQrPayload;
  } catch {
    throw new AppError(400, 'INVALID_QR_PAYLOAD', 'Contenu du QR code patient illisible.');
  }

  if (
    parsed.v !== 1 ||
    !UUID_REGEX.test(String(parsed.sub || '')) ||
    (parsed.scope !== 'profile_and_dossier' && parsed.scope !== 'profile_only') ||
    !Number.isFinite(parsed.exp)
  ) {
    throw new AppError(400, 'INVALID_QR_PAYLOAD', 'Format de passeport QR patient invalide.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (parsed.exp < nowSec) {
    throw new AppError(
      401,
      'QR_TOKEN_EXPIRED',
      'Ce QR code a expiré. Demandez au sportif de régénérer son QR code depuis son profil.'
    );
  }

  return {
    athleteId: parsed.sub,
    scope: parsed.scope,
    issuedAt: new Date(parsed.iat * 1000).toISOString(),
    expiresAt: new Date(parsed.exp * 1000).toISOString(),
    tokenId: String(parsed.jti || ''),
  };
}
