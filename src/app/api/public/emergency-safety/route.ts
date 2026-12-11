import { jsonOk } from '@/lib/http/errors';

export async function GET() {
  return jsonOk({
    title: 'Vigilance médicale & situations d’urgence sportive',
    banner: 'NE PAS ATTENDRE UNE RÉPONSE D’UNE PLATEFORME EN CAS D’URGENCE',
    guidance: [
      'Arrêtez immédiatement toute activité physique en cas de choc à la tête, perte de connaissance, douleur thoracique à l’effort, essoufflement anormal ou malaise.',
      'Pour un choc à la tête suspecté, ne reprenez jamais le jeu le jour même sans évaluation médicale complète.',
      'En présence de signes d’alerte (confusion, vomissements, maux de tête intenses, troubles de l’équilibre/vision, douleur thoracique), orientez immédiatement vers les secours locaux plutôt que d’utiliser une application.',
    ],
    emergencyContacts: [
      {
        label: 'Secours médicaux locaux (SAMU)',
        value: 'À confirmer selon la localité',
        provisional: true,
      },
      {
        label: 'Sapeurs-Pompiers (référence nationale)',
        value: '18',
        provisional: false,
      },
    ],
    disclaimer:
      'Projet en conception — maquettes illustratives. Cette interface ne pose aucun diagnostic et ne constitue pas un service de régulation d’urgence médicale.',
  });
}
