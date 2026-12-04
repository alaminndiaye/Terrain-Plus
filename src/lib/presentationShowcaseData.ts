export type VisionScenarioKey = 'prudent' | 'reference' | 'ambitieux';

export interface ProblemPoint {
  index: string;
  title: string;
  summary: string;
  fieldReality: string;
}

export interface SolutionPillar {
  index: string;
  title: string;
  detail: string;
  safeguard: string;
}

export interface InnovationItem {
  index: string;
  title: string;
  mechanism: string;
  impact: string;
}

export interface StakeholderValue {
  audience: string;
  headlineMetric: string;
  summary: string;
  points: string[];
}

export interface SecurityPillar {
  index: string;
  title: string;
  detail: string;
  guarantee: string;
}

export interface EconomicStream {
  index: string;
  title: string;
  priceLabel: string;
  splitLabel: string;
  description: string;
}

export interface FundingAllocation {
  label: string;
  sharePercent: number;
  amountFcfa: number;
  purpose: string;
}

export interface VisionHorizon {
  yearLabel: string;
  horizonSub: string;
  activeAthletes: number;
  verifiedDoctors: number;
  partnerStructures: number;
  annualConsultations: number;
  medianWaitHours: string;
  studentSharePercent: number;
  grossVolumeFcfa: number;
  platformRevenueFcfa: number;
  doctorPayoutFcfa: number;
}

export interface VisionScenario {
  key: VisionScenarioKey;
  label: string;
  subtitle: string;
  assumptions: string;
  seedFundingNeededFcfa: number;
  breakevenNote: string;
  horizons: [VisionHorizon, VisionHorizon, VisionHorizon];
}

export const PROBLEM_POINTS: ProblemPoint[] = [
  {
    index: '01',
    title: 'Rareté et concentration géographique des spécialistes',
    summary:
      'La grande majorité des médecins du sport qualifiés exercent dans quelques pôles urbains à Dakar, laissant les ligues régionales, clubs de province et campus universitaires sans avis spécialisé rapide.',
    fieldReality: 'Délais habituels de plusieurs jours à plusieurs semaines avant une consultation adaptée.',
  },
  {
    index: '02',
    title: 'Absence de dossier médico-sportif continu',
    summary:
      'Entre clubs, sélections, championnats scolaires ou Navétanes, les antécédents de blessures, imageries et contre-indications se perdent sur papier ou messageries non sécurisées.',
    fieldReality: 'Risque accru de récidives faute de continuité entre praticiens.',
  },
  {
    index: '03',
    title: 'Reprise du jeu sans validation médicale encadrée',
    summary:
      'De nombreux sportifs majeurs reprennent la compétition à l’instinct dès que la douleur diminue, sans protocole progressif ni feu vert médical formalisé.',
    fieldReality: 'Allongement des indisponibilités et aggravation des lésions tendineuses ou articulaires.',
  },
  {
    index: '04',
    title: 'Barrière financière et prise en charge tardive sur campus',
    summary:
      'Les étudiants-athlètes et sportifs amateurs renoncent souvent à consulter tôt par manque de visibilité sur les tarifs, les disponibilités et la légitimité des intervenants.',
    fieldReality: 'Consultations retardées jusqu’au stade aigu ou à l’urgence.',
  },
];

export const SOLUTION_PILLARS: SolutionPillar[] = [
  {
    index: '01',
    title: 'Réseau strict de médecins du sport vérifiés à l’Ordre National des Médecins du Sénégal (ONMSN)',
    detail:
      'Chaque praticien dépose son numéro d’inscription à l’Ordre National des Médecins du Sénégal (ONMSN) et les photos recto/verso de sa carte professionnelle avant d’être activé par l’administration.',
    safeguard: 'Transparence complète du profil et des diplômes avant toute prise de rendez-vous.',
  },
  {
    index: '02',
    title: 'Téléconsultation vidéo, cabinet et orientation d’urgence',
    detail:
      'Prise en charge fluide à distance (visio et messagerie sécurisée avec médias) ou en présentiel, complétée par un accès immédiat aux numéros d’urgence (SAMU 1515 / Sapeurs-Pompiers 18) en cas de signe grave.',
    safeguard: 'Orientation prioritaire hors consultation classique dès qu’un choc crânien ou une alerte critique est signalé.',
  },
  {
    index: '03',
    title: 'Dossier longitudinal chiffré de bout en bout',
    detail:
      'Synthèse clinique, contre-indications, consignes de reprise et pièces jointes (IRM, écho, ordonnances) sont chiffrés et suivent l’athlète même lors d’un changement ou transfert de médecin.',
    safeguard: 'Partage soumis au consentement explicite du sportif majeur (18+) et journalisé dans l’audit.',
  },
  {
    index: '04',
    title: 'Parcours de reprise & proposition de plan (/plan)',
    detail:
      'Le sportif peut proposer un programme d’entraînement ou de réathlétisation sur /plan, mais seul le médecin vérifié détient le pouvoir de valider les étapes et d’accorder la reprise sportive.',
    safeguard: 'Séparation stricte entre suivi sportif et décision médicale.',
  },
];

export const INNOVATION_ITEMS: InnovationItem[] = [
  {
    index: '01',
    title: 'Passeport QR médical signé et révocable à la demande',
    mechanism:
      'Depuis son profil, chaque sportif génère un QR code signé valable 24 heures en choisissant le périmètre partagé (Identité seule ou Profil + Dossier médical). En bord de terrain ou au cabinet, seul un médecin vérifié ONMSN peut le scanner.',
    impact: 'Accès clinique instantané en moins de 5 secondes, sans divulgation publique ni copie papier.',
  },
  {
    index: '02',
    title: 'Suivi gratuit charge / fatigue & signaux de prévention',
    mechanism:
      'Les sportifs majeurs enregistrent gratuitement leurs séances, leur niveau d’effort (RPE), leur sommeil et leurs gênes locales pour repérer les hausses brutales de charge avant la blessure.',
    impact: 'Crée une habitude hebdomadaire de prévention avant même le besoin d’une consultation payante.',
  },
  {
    index: '03',
    title: 'Inclusion campus & paiement mobile automatisé',
    mechanism:
      'Demi-tarif étudiant vérifié par e-mail universitaire sénégalais (UCAD, UIDT, UGB, UASZ, UADB, UN-CHK) et déblocage immédiat des consultations par webhooks SasPay signés.',
    impact: 'Suppression de la friction administrative et accès immédiat sur tout le territoire.',
  },
];

export const STAKEHOLDER_VALUES: StakeholderValue[] = [
  {
    audience: 'Fédérations, Ligues & Clubs',
    headlineMetric: 'Traçabilité unifiée des aptitudes et reprises',
    summary:
      'Réduisez les indisponibilités évitables grâce à un suivi médical structuré entre clubs, centres de formation et compétitions.',
    points: [
      'Vérification instantanée de l’identité et du dossier par QR code lors des regroupements.',
      'Suivi des étapes de reprise validées par des médecins inscrits à l’ONMSN.',
      'Journalisation et respect strict du secret médical (aucune exposition publique).',
    ],
  },
  {
    audience: 'Investisseurs & Partenaires Santé',
    headlineMetric: 'Croissance portée par l’usage préventif gratuit',
    summary:
      'Une infrastructure légère combinant acquisition récurrente via le suivi sportif et monétisation claire à chaque acte médical.',
    points: [
      'Rétention élevée grâce au journal de charge, au passeport QR et aux plans de reprise.',
      'Coût d’acquisition réduit par les partenariats universitaires et fédéraux.',
      'Architecture prête pour l’extension Afrique de l’Ouest francophone.',
    ],
  },
  {
    audience: 'Médecins du Sport (ONMSN)',
    headlineMetric: 'Outil clinique dédié & réseau confrères',
    summary:
      'Valorisez votre expertise partout au Sénégal tout en conservant votre indépendance clinique et la maîtrise de votre agenda.',
    points: [
      'Scanner QR patient, dossier longitudinal structuré et avis spécialisés entre confrères.',
      'Visio intégrée, gestion des créneaux cabinet/en ligne et suivi automatique des gains.',
      'Forum clinique privé réservé exclusivement aux praticiens vérifiés.',
    ],
  },
  {
    audience: 'Sportifs & Étudiants (18+)',
    headlineMetric: 'Accès rapide & maîtrise de vos données',
    summary:
      'Consultez un médecin qualifié en moins de 24 h et conservez un passeport médical portable dans tous vos clubs.',
    points: [
      'Journal de charge gratuit, fiches de prévention adaptées et proposition de plan (/plan).',
      'Tarif -50 % automatique avec l’adresse e-mail universitaire sénégalaise.',
      'Code d’accès sécurisé et consentement explicite avant tout partage de dossier.',
    ],
  },
];

export const SECURITY_PILLARS: SecurityPillar[] = [
  {
    index: '01',
    title: 'Chiffrement des données de santé & contrôle d’accès strict',
    detail:
      'Les synthèses médicales, contre-indications, notes de reprise et dossiers sensibles sont chiffrés côté serveur avant stockage. Aucune donnée clinique n’est exposée dans les URL, journaux techniques ou notifications SMS/e-mail.',
    guarantee: 'Protection alignée avec les exigences de confidentialité médicale (CDP Sénégal).',
  },
  {
    index: '02',
    title: 'Contrôle des praticiens de l’ONMSN & séparation des rôles',
    detail:
      'Tout médecin doit soumettre son numéro d’inscription à l’Ordre National des Médecins du Sénégal (ONMSN) et les photos recto/verso de sa carte professionnelle. Tant que l’administration n’a pas validé son dossier, il ne peut ni consulter, ni scanner de QR patient, ni accéder au forum confrères.',
    guarantee: 'Seul un médecin vérifié délivre une validation médicale ou une autorisation de reprise.',
  },
  {
    index: '03',
    title: 'Passeport QR signé valable 24 h & révocable',
    detail:
      'Le QR code du sportif embarque un jeton signé cryptographiquement (HMAC-SHA256) avec durée de vie limitée à 24 h, régénérable à tout moment, et limité au périmètre choisi par le patient (Identité seule ou Profil + Dossier).',
    guarantee: 'Chaque scan par un médecin est horodaté et tracé dans le journal d’audit.',
  },
  {
    index: '04',
    title: 'Sécurité des paiements & vérification d’âge 18+',
    detail:
      'Les notifications de paiement SasPay sont vérifiées par signature HMAC-SHA256 et protection anti-rejeu (5 minutes maximum). L’accès à la plateforme est réservé aux personnes majeures (18+) avec vérification OTP et verrouillage temporaire anti-abus.',
    guarantee: 'Aucun déblocage de consultation possible sans preuve cryptographique valide.',
  },
];

export const ECONOMIC_STREAMS: EconomicStream[] = [
  {
    index: '01',
    title: 'Consultation Standard Sportif (18+)',
    priceLabel: '10 000 FCFA TTC',
    splitLabel: '9 000 FCFA médecin (90 %) · 1 000 FCFA plateforme (10 %)',
    description:
      'Tarif fixe transparent incluant l’échange chiffré, le partage d’examens (imagerie/documents), la téléconsultation vidéo ou le rendez-vous cabinet et la mise à jour du dossier.',
  },
  {
    index: '02',
    title: 'Forfait Étudiant & Campus Sénégal (-50 %)',
    priceLabel: '5 000 FCFA TTC',
    splitLabel: '4 500 FCFA médecin (90 %) · 500 FCFA plateforme (10 %)',
    description:
      'Demi-tarif automatique réservé aux étudiants vérifiés par leur e-mail universitaire sénégalais (UCAD, UIDT, UGB, UASZ, UADB, UN-CHK, USSEIN et écoles supérieures).',
  },
  {
    index: '03',
    title: 'Prévention, Journal & Passeport QR',
    priceLabel: '0 FCFA (Gratuit)',
    splitLabel: 'Moteur d’acquisition & de fidélisation organique',
    description:
      'Le suivi d’entraînement, les fiches de prévention, la proposition de plan (/plan) et le passeport QR sont gratuits pour ancrer Terrain+ dans le quotidien des sportifs avant toute consultation.',
  },
  {
    index: '04',
    title: 'Relais B2B Clubs, Fédérations & Mutuelles (Phase 2)',
    priceLabel: 'Conventions annuelles sur mesure',
    splitLabel: 'Packs collectifs de consultations & bilans d’aptitude',
    description:
      'À partir de l’An 2, des conventions prépayées permettent aux clubs et universités de prendre en charge tout ou partie des bilans médicaux de leurs licenciés.',
  },
];

export const SEED_FUNDING_TOTAL_FCFA = 45_000_000;

export const SEED_FUNDING_BREAKDOWN: FundingAllocation[] = [
  {
    label: 'Infrastructure cloud santé, sécurité & souveraineté',
    sharePercent: 35,
    amountFcfa: 15_750_000,
    purpose: 'Hébergement haute disponibilité, chiffrement, sauvegardes, relais visio TURN pour la 4G mobile et conformité CDP.',
  },
  {
    label: 'Déploiement terrain (Clubs, Fédérations & Campus)',
    sharePercent: 30,
    amountFcfa: 13_500_000,
    purpose: 'Équipement des premiers clubs pilotes, campagne d’enrôlement des médecins inscrits à l’Ordre National des Médecins du Sénégal (ONMSN) et actions campus Dakar/Thiès/Saint-Louis.',
  },
  {
    label: 'Produit, notifications SMS/E-mail & support utilisateurs',
    sharePercent: 20,
    amountFcfa: 9_000_000,
    purpose: 'Finalisation des connecteurs SMS locaux, améliorations continues mobile et support dédié praticiens/athlètes.',
  },
  {
    label: 'Gouvernance médicale, juridique & réserve de trésorerie',
    sharePercent: 15,
    amountFcfa: 6_750_000,
    purpose: 'Encadrement juridique santé Sénégal, audits de sécurité indépendants et fonds de roulement 12 mois.',
  },
];

function computeHorizonFinancials(
  annualConsultations: number,
  studentSharePercent: number
): Pick<VisionHorizon, 'grossVolumeFcfa' | 'platformRevenueFcfa' | 'doctorPayoutFcfa'> {
  const studentRatio = studentSharePercent / 100;
  const avgConsultationFcfa = studentRatio * 5000 + (1 - studentRatio) * 10000;
  const grossVolumeFcfa = Math.round(annualConsultations * avgConsultationFcfa);
  const platformRevenueFcfa = Math.round(grossVolumeFcfa * 0.1);
  const doctorPayoutFcfa = grossVolumeFcfa - platformRevenueFcfa;
  return { grossVolumeFcfa, platformRevenueFcfa, doctorPayoutFcfa };
}

export const VISION_SCENARIOS: Record<VisionScenarioKey, VisionScenario> = {
  prudent: {
    key: 'prudent',
    label: 'Prudent',
    subtitle: 'Croissance organique Dakar, Thiès et 4 campus pilotes',
    assumptions:
      'Prédiction prudente basée sur 18 praticiens actifs en An 1, une adoption progressive dans les ligues régionales et la commission fixe de 10 %.',
    seedFundingNeededFcfa: SEED_FUNDING_TOTAL_FCFA,
    breakevenNote: 'Équilibre opérationnel mensuel projeté en An 3 (Prédiction).',
    horizons: [
      {
        yearLabel: 'An 1 · Pilote',
        horizonSub: 'Dakar & Thiès',
        activeAthletes: 2100,
        verifiedDoctors: 18,
        partnerStructures: 8,
        annualConsultations: 2400,
        medianWaitHours: '< 36 h',
        studentSharePercent: 32,
        ...computeHorizonFinancials(2400, 32),
      },
      {
        yearLabel: 'An 2 · National',
        horizonSub: 'Axes régionaux',
        activeAthletes: 9500,
        verifiedDoctors: 52,
        partnerStructures: 28,
        annualConsultations: 12800,
        medianWaitHours: '< 24 h',
        studentSharePercent: 38,
        ...computeHorizonFinancials(12800, 38),
      },
      {
        yearLabel: 'An 3 · Consolidation',
        horizonSub: 'Sénégal + UEMOA pilote',
        activeAthletes: 24000,
        verifiedDoctors: 110,
        partnerStructures: 68,
        annualConsultations: 36000,
        medianWaitHours: '< 18 h',
        studentSharePercent: 40,
        ...computeHorizonFinancials(36000, 40),
      },
    ],
  },
  reference: {
    key: 'reference',
    label: 'Référence',
    subtitle: 'Partenariats fédérations, clubs D1/D2 et 7 universités publiques',
    assumptions:
      'Prédiction centrale intégrant l’équipement de 12 à 120 clubs/campus, une consultation moyenne pondérée entre 7 750 et 8 250 FCFA et 10 % de commission plateforme.',
    seedFundingNeededFcfa: SEED_FUNDING_TOTAL_FCFA,
    breakevenNote: 'Point d’équilibre opérationnel projeté fin An 2 / début An 3 (Prédiction).',
    horizons: [
      {
        yearLabel: 'An 1 · Pilote',
        horizonSub: 'Dakar, Thiès, Saint-Louis',
        activeAthletes: 3500,
        verifiedDoctors: 25,
        partnerStructures: 12,
        annualConsultations: 4200,
        medianWaitHours: '< 24 h',
        studentSharePercent: 35,
        ...computeHorizonFinancials(4200, 35),
      },
      {
        yearLabel: 'An 2 · National',
        horizonSub: 'Couverture 14 régions',
        activeAthletes: 18000,
        verifiedDoctors: 85,
        partnerStructures: 45,
        annualConsultations: 24000,
        medianWaitHours: '< 16 h',
        studentSharePercent: 42,
        ...computeHorizonFinancials(24000, 42),
      },
      {
        yearLabel: 'An 3 · Hub Ouest-Africain',
        horizonSub: 'Sénégal & corridors UEMOA',
        activeAthletes: 45000,
        verifiedDoctors: 180,
        partnerStructures: 120,
        annualConsultations: 72000,
        medianWaitHours: '< 12 h',
        studentSharePercent: 45,
        ...computeHorizonFinancials(72000, 45),
      },
    ],
  },
  ambitieux: {
    key: 'ambitieux',
    label: 'Ambitieux',
    subtitle: 'Accords fédéraux nationaux, Navétanes encadrés et couverture campus complète',
    assumptions:
      'Prédiction haute supposant des conventions-cadres avec les ligues nationales, les œuvres universitaires et une ouverture vers Abidjan et Bamako en An 3.',
    seedFundingNeededFcfa: SEED_FUNDING_TOTAL_FCFA,
    breakevenNote: 'Point d’équilibre projeté au cours de l’An 2 avec effet d’échelle campus/clubs (Prédiction).',
    horizons: [
      {
        yearLabel: 'An 1 · Lancement élargi',
        horizonSub: '5 pôles universitaires',
        activeAthletes: 6000,
        verifiedDoctors: 40,
        partnerStructures: 22,
        annualConsultations: 7800,
        medianWaitHours: '< 18 h',
        studentSharePercent: 40,
        ...computeHorizonFinancials(7800, 40),
      },
      {
        yearLabel: 'An 2 · Échelle nationale',
        horizonSub: 'Ligues + Navétanes',
        activeAthletes: 32000,
        verifiedDoctors: 135,
        partnerStructures: 85,
        annualConsultations: 46000,
        medianWaitHours: '< 12 h',
        studentSharePercent: 46,
        ...computeHorizonFinancials(46000, 46),
      },
      {
        yearLabel: 'An 3 · Régional',
        horizonSub: '3 pays Afrique de l’Ouest',
        activeAthletes: 85000,
        verifiedDoctors: 290,
        partnerStructures: 210,
        annualConsultations: 132000,
        medianWaitHours: '< 8 h',
        studentSharePercent: 48,
        ...computeHorizonFinancials(132000, 48),
      },
    ],
  },
};

export interface PitchSlide {
  id: string;
  chapter: string;
  title: string;
  lead: string;
  highlights: Array<{ label: string; value: string }>;
  footnote: string;
}

export const PITCH_SLIDES: PitchSlide[] = [
  {
    id: 'cover',
    chapter: '00 · Ouverture',
    title: 'Terrain+ : l’infrastructure numérique de médecine du sport au Sénégal',
    lead:
      'Relier chaque sportif majeur (18+), club, fédération et campus universitaire à des médecins du sport vérifiés auprès de l’Ordre National des Médecins du Sénégal (ONMSN), avec suivi chiffré et passeport QR médical.',
    highlights: [
      { label: 'Statut produit', value: 'Plateforme fonctionnelle prête pour déploiement' },
      { label: 'Public ciblé', value: 'Clubs, ligues, universités & pratiquants 18+' },
      { label: 'Modèle accessible', value: '10 000 FCFA · 5 000 FCFA étudiant · 0 FCFA suivi' },
    ],
    footnote: 'Utilisez les flèches du clavier (← / →) pour parcourir le pitch complet.',
  },
  {
    id: 'problem',
    chapter: '01 · Problème',
    title: 'Un angle mort médico-sportif coûteux pour les clubs et les athlètes',
    lead:
      'Entre concentration des médecins à Dakar, dossiers absents d’un club à l’autre et reprises précoces sans avis médical, les blessures s’aggravent faute d’outil dédié.',
    highlights: [
      { label: 'Accès territorial', value: 'Forte concentration urbaine des spécialistes' },
      { label: 'Continuité clinique', value: 'Historiques dispersés entre compétitions' },
      { label: 'Barrière d’accès', value: 'Renoncement fréquent chez les étudiants' },
    ],
    footnote: 'Constats terrain observés auprès des pratiquants amateurs, clubs et campus.',
  },
  {
    id: 'solution',
    chapter: '02 · Solution',
    title: 'Une chaîne complète : de la prévention à la validation médicale',
    lead:
      'Terrain+ réunit annuaire vérifié à l’Ordre National des Médecins du Sénégal (ONMSN), téléconsultation vidéo, dossier chiffré, reprise encadrée (/plan) et alerte urgence 1515 / 18.',
    highlights: [
      { label: 'Contrôle praticiens', value: 'Validation admin + inscription ONMSN obligatoire' },
      { label: 'Décision clinique', value: 'Validation médicale strictement réservée au médecin' },
      { label: 'Urgences', value: 'Orientation immédiate SAMU 1515 / Pompiers 18' },
    ],
    footnote: 'Conçue pour les spécificités réglementaires et terrain du Sénégal.',
  },
  {
    id: 'innovation',
    chapter: '03 · Innovation',
    title: 'Trois leviers concrets adaptés au terrain sénégalais',
    lead:
      'Un passeport QR patient signé et scannable en bord de terrain, un journal gratuit de prévention charge/fatigue et une tarification inclusive automatisée.',
    highlights: [
      { label: 'Passeport QR', value: 'Partage maîtrisé (24h) · Scan médecin vérifié' },
      { label: 'Journal & /plan', value: 'Suivi gratuit + proposition soumise au médecin' },
      { label: 'Inclusion campus', value: 'Demi-tarif automatique sur e-mail .sn' },
    ],
    footnote: 'Chaque composant est déjà opérationnel et testable directement sur la plateforme.',
  },
  {
    id: 'security',
    chapter: '04 · Sécurité & Confidentialité',
    title: 'Chiffrement médical, contrôle ONMSN et traçabilité complète',
    lead:
      'La confiance clinique repose sur des verrous techniques non négociables : données chiffrées, carte pro recto/verso vérifiée, QR limité à 24 h et webhooks signés.',
    highlights: [
      { label: 'Données de santé', value: 'Chiffrement serveur + consentement explicite' },
      { label: 'Accès praticien', value: 'Carte pro recto/verso + audit de chaque scan QR' },
      { label: 'Paiements', value: 'Signature HMAC SasPay + anti-rejeu 5 min' },
    ],
    footnote: 'Architecture conçue pour respecter le secret médical et la CDP Sénégal.',
  },
  {
    id: 'economic-model',
    chapter: '05 · Modèle Économique',
    title: 'Répartition transparente 90 % médecin / 10 % plateforme',
    lead:
      'Un tarif unique lisible (10 000 FCFA standard · 5 000 FCFA étudiant), couplé au journal gratuit comme levier d’acquisition et aux futures conventions clubs B2B.',
    highlights: [
      { label: 'Consultation standard', value: '10 000 FCFA (9 000 médecin / 1 000 Terrain+)' },
      { label: 'Forfait étudiant (-50 %)', value: '5 000 FCFA (4 500 médecin / 500 Terrain+)' },
      { label: 'Acquisition gratuite', value: 'Journal charge & passeport QR à 0 FCFA' },
    ],
    footnote: 'Alignement direct entre le revenu des praticiens et l’accessibilité des sportifs.',
  },
  {
    id: 'vision',
    chapter: '06 · Vision & Besoins Financiers (Prédictions)',
    title: 'De 34,6 M à 558 M FCFA de volume médical avec 45 M FCFA d’amorçage',
    lead:
      'Prédiction Référence An 3 : 45 000 sportifs suivis, 72 000 consultations et 55,8 M FCFA de revenus nets plateforme (502,2 M FCFA reversés aux médecins) avec un besoin d’amorçage de 45 000 000 FCFA.',
    highlights: [
      { label: 'Prédiction An 1', value: '3 500 sportifs · 34,65 M FCFA GMV (3,46 M net)' },
      { label: 'Prédiction An 3', value: '45 000 sportifs · 558 M FCFA GMV (55,8 M net)' },
      { label: 'Besoin d’amorçage', value: '45 000 000 FCFA pour déploiement 18 mois' },
    ],
    footnote: 'Mentions explicites : tous les chiffres utilisateurs et FCFA sont des prédictions.',
  },
  {
    id: 'conclusion',
    chapter: '07 · Conclusion',
    title: 'Prêts à équiper les clubs, campus et fédérations dès aujourd’hui',
    lead:
      'La plateforme est en ligne avec ses parcours complets sportif, médecin, QR scanner et administration. Passez directement à l’environnement actif pour explorer ou déployer un pilote.',
    highlights: [
      { label: 'Déploiement pilote', value: 'Onboarding club / campus en moins de 48 h' },
      { label: 'Conformité', value: 'Architecture chiffrée & éthique médicale ONMSN' },
      { label: 'Prochaine étape', value: 'Accéder à la plateforme Terrain+' },
    ],
    footnote: 'Cliquez sur le bouton ci-dessous pour accéder immédiatement à Terrain+.',
  },
];
