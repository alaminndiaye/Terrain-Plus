import { BODY_PART_OPTIONS, SUPPORTED_SPORTS } from '@/lib/config';

const CASE_STATUS_LABELS: Record<string, string> = {
  awaiting_payment: 'En attente de règlement',
  open: 'Ouvert · prêt pour échange',
  in_discussion: 'Échanges en cours',
  appointment_proposed: 'Rendez-vous proposé',
  appointment_confirmed: 'Rendez-vous confirmé',
  completed: 'Consultation clôturée',
  transferred: 'Transféré à un confrère',
  cancelled: 'Annulé',
};

const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  proposed: 'En attente de confirmation',
  confirmed: 'Confirmé',
  declined: 'Refusé',
  cancelled: 'Annulé',
  completed: 'Réalisé',
};

const RTS_STATUS_LABELS: Record<string, string> = {
  proposed_by_athlete: 'Proposé par le sportif',
  active: 'Suivi actif',
  medical_clearance_granted: 'Feu vert médical accordé',
  paused: 'En pause médicale',
  completed: 'Parcours terminé',
};

const REFERRAL_STATUS_LABELS: Record<string, string> = {
  pending_consent: 'En attente de votre accord',
  accepted: 'Acceptée',
  refused: 'Refusée',
};

const CONSENT_TYPE_LABELS: Record<string, string> = {
  terms_and_privacy: 'CGU & Confidentialité',
  health_data_processing: 'Traitement données de santé',
  training_trends_sharing: 'Partage tendances d’entraînement',
  handoff_transfer: 'Transfert vers un confrère',
};

const SESSION_TYPE_LABELS: Record<string, string> = {
  entrainement: 'Entraînement',
  match: 'Match / Compétition',
  competition: 'Compétition',
  preparation: 'Préparation physique',
  recuperation: 'Récupération',
  reeducation: 'Rééducation',
};

const SPORT_MAP = new Map<string, string>(SUPPORTED_SPORTS.map((s) => [s.code, s.label]));
const BODY_PART_MAP = new Map<string, string>(BODY_PART_OPTIONS.map((b) => [b.code, b.label]));

export function formatCaseStatus(status: string | null | undefined): string {
  const key = String(status || '').trim();
  return CASE_STATUS_LABELS[key] || key || 'Statut inconnu';
}

export function formatAppointmentStatus(status: string | null | undefined): string {
  const key = String(status || '').trim();
  return APPOINTMENT_STATUS_LABELS[key] || key || 'Statut inconnu';
}

export function formatRtsStatus(status: string | null | undefined): string {
  const key = String(status || '').trim();
  return RTS_STATUS_LABELS[key] || key || 'En cours';
}

export function formatReferralStatus(status: string | null | undefined): string {
  const key = String(status || '').trim();
  return REFERRAL_STATUS_LABELS[key] || key || 'En attente';
}

export function formatConsentType(consentType: string | null | undefined): string {
  const key = String(consentType || '').trim();
  return CONSENT_TYPE_LABELS[key] || key.replace(/_/g, ' ');
}

export function formatSessionType(sessionType: string | null | undefined): string {
  const key = String(sessionType || '').trim();
  return SESSION_TYPE_LABELS[key] || key;
}

export function formatSportLabel(sport: string | null | undefined): string {
  const key = String(sport || '').trim();
  return SPORT_MAP.get(key) || key;
}

export function formatBodyPartLabel(bodyPart: string | null | undefined): string {
  const key = String(bodyPart || '').trim();
  if (!key) return '';
  return BODY_PART_MAP.get(key) || key.replace(/_/g, ' ');
}
