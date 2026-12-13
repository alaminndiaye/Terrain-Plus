import { describe, expect, it } from 'vitest';
import {
  formatAppointmentStatus,
  formatBodyPartLabel,
  formatCaseStatus,
  formatConsentType,
  formatReferralStatus,
  formatRtsStatus,
  formatSessionType,
  formatSportLabel,
} from '@/lib/formatters';

describe('French UI formatters', () => {
  it('maps case, appointment, referral, and return-to-sport enums to French labels', () => {
    expect(formatCaseStatus('awaiting_payment')).toBe('En attente de règlement');
    expect(formatCaseStatus('completed')).toBe('Consultation clôturée');
    expect(formatAppointmentStatus('proposed')).toBe('En attente de confirmation');
    expect(formatAppointmentStatus('confirmed')).toBe('Confirmé');
    expect(formatRtsStatus('medical_clearance_granted')).toBe('Feu vert médical accordé');
    expect(formatReferralStatus('pending_consent')).toBe('En attente de votre accord');
  });

  it('maps sports, body parts, session types, and consent types cleanly', () => {
    expect(formatSportLabel('football')).toContain('Football');
    expect(formatBodyPartLabel('cheville_pied')).toBe('Cheville / Pied');
    expect(formatBodyPartLabel('')).toBe('');
    expect(formatSessionType('entrainement')).toBe('Entraînement');
    expect(formatConsentType('health_data_processing')).toBe('Traitement données de santé');
  });
});
