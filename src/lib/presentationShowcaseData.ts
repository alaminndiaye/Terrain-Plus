export type EpistemicStatus =
  | 'Confirmé'
  | 'Hypothèse'
  | 'À valider'
  | 'Maquette'
  | 'Prototype'
  | 'Démonstration de concept';

/* ============================================================================
   DONNÉES EXACTES DU PITCH CUBE 2026 (11 DIAPOSITIVES)
   ============================================================================ */

export const PITCH_FOOTER_META = 'Terrain+ · CUBE 2026 · Défi 2';

export const SLIDE_1_HERO = {
  eyebrow: 'CUBE 2026 · DÉFI 2 : SPORT, SANTÉ ET PERFORMANCE',
  brandPrefix: 'Terrain',
  brandPlus: '+',
  subtitle: 'SANTÉ SPORTIVE AU SÉNÉGAL',
  tagline: 'Se soigner et reprendre le sport, sans repartir de zéro.',
  authors: 'Ndeye Amy Kambaye · Mouhamadou Al Amin Ndiaye',
  institution: 'Université Iba Der Thiam de Thiès',
} as const;

export const SLIDE_2_PROBLEM = {
  slideNumber: '2',
  eyebrow: 'LE PROBLÈME',
  titleStart: 'LE SPORTIF BLESSÉ',
  titleHighlight: 'ne trouve pas son médecin',
  ageCalloutLead: 'Au Sénégal les sportifs âgés de',
  ageCalloutValue: '18 – 25 ans',
  difficultyText: 'Qui se blessent ont du mal à trouver un médecin spécialisé en médecine du sport',
  riskTitle: 'Suivi interrompu',
  riskSubtitle: 'un risque pour la suite de la carrière',
  sourceNote:
    'Source de l’étude : BMC Musculoskeletal Disorders, 2023 (six sports, données de 2021). Tarifs : relevé de l’équipe.',
} as const;

export const SLIDE_3_SOLUTION = {
  slideNumber: '3',
  eyebrow: 'LA SOLUTION ET SON CADRE DE CONFIANCE',
  title: 'Une plateforme de mise en relation entre les sportifs et les médecins du sport',
  frameTitle: 'UN CADRE DE CONFIANCE, FAISABLE DÈS LE LANCEMENT',
  pillars: [
    {
      id: 'verified',
      text: 'Soignants vérifiés : identité, diplôme, autorisation',
    },
    {
      id: 'signed',
      text: 'Documents signés par le professionnel',
    },
    {
      id: 'consent',
      text: 'Accord du sportif, et des parents pour les mineurs',
    },
    {
      id: 'cdp',
      text: 'Aucun diagnostic automatique, démarches CDP',
    },
  ],
} as const;

export interface PitchMarketRow {
  id: string;
  level: string;
  players: string;
  appointmentsPerYear: string;
  spendFcfaPerYear: string;
  highlighted?: boolean;
}

export const SLIDE_4_MARKET = {
  slideNumber: '4',
  eyebrow: 'TAILLE DU MARCHÉ & CIBLES',
  titleStart: 'LE BASKETBALL,',
  titleHighlight: 'NOTRE PREMIER TERRAIN',
  lead: 'Une première estimation, à vérifier lors du Benchmarking.',
  columns: {
    level: 'Niveau',
    players: 'Joueurs',
    appointments: 'Rendez-vous par an',
    spend: 'Dépenses de consultation (FCFA par an)',
  },
  rows: [
    {
      id: 'senegal',
      level: 'Basket au Sénégal',
      players: '10 000',
      appointmentsPerYear: '14 000',
      spendFcfaPerYear: '350 à 560 millions',
    },
    {
      id: 'thies-dakar',
      level: 'Zone de départ : Thiès et Dakar',
      players: '4 000',
      appointmentsPerYear: '5 600',
      spendFcfaPerYear: '140 à 224 millions',
    },
    {
      id: 'objectif-an1',
      level: 'Objectif de la 1re année',
      players: '500',
      appointmentsPerYear: '700',
      spendFcfaPerYear: '17,5 à 28 millions',
      highlighted: true,
    },
  ] as PitchMarketRow[],
  disclaimerBox:
    'Ces dépenses ne sont pas le revenu de la plateforme : elles mesurent le besoin de soins des joueurs.',
  bottomSummary:
    'Près de 70 % ont besoin de soins ; 2 séances par an ; 25 000 à 40 000 FCFA la séance. Le basket est un terrain de départ, d’autres sports suivront après validation.',
  bottomSource: '(Source : BMC Musculoskeletal Disorders)',
} as const;

export interface PitchRevenueCard {
  id: string;
  title: string;
  subtitle: string;
  highlighted?: boolean;
}

export const SLIDE_5_BUSINESS_MODEL = {
  slideNumber: '5',
  eyebrow: 'MODÈLE ÉCONOMIQUE',
  title: 'COMMENT LA PLATEFORME GAGNE',
  cards: [
    {
      id: 'free',
      title: 'Gratuit',
      subtitle: 'Inscription et recherche',
    },
    {
      id: 'subscription',
      title: '7 000 FCFA',
      subtitle: 'Par mois pour les médecins',
    },
    {
      id: 'licence',
      title: 'Licence',
      subtitle: 'Par année pour les CLUBS',
      highlighted: true,
    },
  ] as PitchRevenueCard[],
  profitability: {
    label: 'RENTABILITÉ',
    detail: 'Environ 200 consultations par mois, vers la fin d’année',
  },
  tracksToTest: {
    label: 'RELAIS À TESTER',
    detail: 'Abonnement Pro pour soignants, licence pour clubs et académies',
  },
} as const;

export const SLIDE_6_PROTOTYPE = {
  slideNumber: '6',
  eyebrow: 'PROTOTYPE ET TEST TERRAIN',
  titleStart: 'LE PARCOURS',
  titleHighlight: 'D’AWA',
  lead: 'Joueuse fictive, une douleur à la cheville après un match.',
  steps: [
    { number: 1, label: 'Elle trouve un kiné vérifié' },
    { number: 2, label: 'Elle réserve un créneau' },
    { number: 3, label: 'Elle suit sa reprise' },
  ],
  footnote: 'Maquette illustrative, données fictives.',
  screen1: {
    header: '1 · TROUVER',
    searchQuery: 'Kiné · Thiès',
    practitioners: [
      {
        id: 'kine-a',
        name: 'Kiné A',
        specialty: 'Kinésithérapeute',
        badge: 'Vérifié · Samedi 10 h',
      },
      {
        id: 'dr-b',
        name: 'Dr B',
        specialty: 'Médecin du sport',
        badge: 'Vérifié',
      },
    ],
    cta: 'Voir les créneaux',
  },
  screen2: {
    header: '2 · RÉSERVER',
    practitionerName: 'Kiné A',
    modes: ['Sur place', 'À distance'] as const,
    slots: ['Samedi · 10 h', 'Samedi · 11 h', 'Samedi · 12 h'] as const,
    defaultSlot: 'Samedi · 11 h',
    cta: 'Confirmer',
  },
  screen3: {
    header: '3 · SUIVRE',
    progressTitle: 'Reprise : étape 2 sur 4',
    items: [
      { id: 'folder', label: 'Dossier partagé avec Kiné A' },
      { id: 'next', label: 'Prochaine séance : samedi' },
    ],
    cta: 'Voir la suite',
  },
} as const;

export interface PitchBenchmarkRow {
  id: string;
  solution: string;
  findClinician: 'Oui' | 'Non';
  patientRecord: 'Oui' | 'Non';
  recoveryFollowUp: 'Oui' | 'Non';
  builtForSport: 'Oui' | 'Non';
  highlighted?: boolean;
}

export const SLIDE_7_INNOVATION = {
  slideNumber: '7',
  eyebrow: 'INNOVATION ET DIFFÉRENCE',
  titleStart: 'ILS COUVRENT UNE PARTIE,',
  titleHighlight: 'NOUS RELIONS TOUT',
  lead: '11 solutions étudiées : aucune ne relie sport, soin et reprise pour le basket au Sénégal.',
  columns: {
    solution: 'Solution',
    findClinician: 'Trouver un soignant',
    patientRecord: 'Dossier patient',
    recoveryFollowUp: 'Suivi de reprise',
    builtForSport: 'Pensé pour le sport',
  },
  rows: [
    {
      id: 'general-health',
      solution: 'Santé générale · Céytu, Fadjou, Eyone',
      findClinician: 'Oui',
      patientRecord: 'Oui',
      recoveryFollowUp: 'Non',
      builtForSport: 'Non',
    },
    {
      id: 'performance',
      solution: 'Performance · AthleteMonitoring',
      findClinician: 'Non',
      patientRecord: 'Oui',
      recoveryFollowUp: 'Oui',
      builtForSport: 'Oui',
    },
    {
      id: 'rehab',
      solution: 'Rééducation · Physitrack',
      findClinician: 'Non',
      patientRecord: 'Non',
      recoveryFollowUp: 'Oui',
      builtForSport: 'Non',
    },
    {
      id: 'terrain-plus',
      solution: 'Terrain+ · basket, Sénégal',
      findClinician: 'Oui',
      patientRecord: 'Oui',
      recoveryFollowUp: 'Oui',
      builtForSport: 'Oui',
      highlighted: true,
    },
  ] as PitchBenchmarkRow[],
  advantageBox:
    'Notre avantage à construire : un réseau local de soignants vérifiés, la confiance et la qualité du suivi.',
  sourceNote:
    'Benchmark documentaire de 11 solutions (dont Yes RDV, SenSanté, MaSanté24, DabaDoc, Figure 1), d’après leurs informations publiques au 8 Décembre 2026.',
} as const;

export const SLIDE_8_IMPACT = {
  slideNumber: '8',
  eyebrow: 'IMPACT, MIXITÉ ET ÉQUIPE',
  titleStart: 'NOS OBJECTIFS',
  titleHighlight: 'DE LA 1re ANNÉE',
  lead: 'Mesurables dès le premier jour, avec 40 % de joueuses pour la mixité.',
  kpis: [
    {
      id: 'athletes',
      value: '500',
      label: 'Sportifs, dont 40 % de femmes',
      highlighted: false,
    },
    {
      id: 'clinicians',
      value: '30',
      label: 'médecins et kinés référencés',
      highlighted: false,
    },
    {
      id: 'completion',
      value: '60 %',
      label: 'des suivis menés jusqu’au bout',
      highlighted: true,
    },
  ],
  economicHeadingStart: 'L’IMPACT',
  economicHeadingHighlight: 'ÉCONOMIQUE & SOCIAL',
  economicLine1: '2 500 000 FCFA par mois. 700 consultations, soit 30 000 000 FCFA par an.',
  economicLine2: 'Tarifs à tester ; prix à valider avec l’Ordre National des Médecins du Sport (ONMS).',
} as const;

export const SLIDE_9_TEAM = {
  slideNumber: '9',
  eyebrow: 'ÉQUIPE ET FEUILLE DE ROUTE',
  title: 'L’ÉQUIPE',
  members: [
    {
      id: 'mouhamadou-alamin',
      fullName: 'Mouhamadou Al Amin Ndiaye',
      role: 'Développeur web junior et community manager',
      photoSrc: '/images/pitch/mouhamadou-alamin.jpg',
      photoAlt: 'Portrait de Mouhamadou Al Amin Ndiaye',
    },
    {
      id: 'ndeye-amy',
      fullName: 'Ndeye Amy Kambaye',
      role: 'Communication et gestion de projet',
      photoSrc: '/images/pitch/ndeye-amy.jpg',
      photoAlt: 'Portrait de Ndeye Amy Kambaye',
    },
  ],
  advisorsLine:
    'Aide : Dr Macodou Ndiaye (Kinésithérapeute — Médecin du sport) / Ibrahima Khalil Bâ (Médecin Interne)',
  roadmapTitle: 'FEUILLE DE ROUTE SUR 12 MOIS',
  roadmapSteps: [
    {
      id: 'm1-3',
      period: 'Mois 1 à 3',
      action: 'Écouter',
      detail: 'Entretiens joueurs, clubs, soignants',
    },
    {
      id: 'm4-6',
      period: 'Mois 4 à 6',
      action: 'Créer',
      detail: 'Version minimale : trouver et réserver',
    },
    {
      id: 'm7-8',
      period: 'Mois 7 à 8',
      action: 'Valider',
      detail: 'Avis ONMS et CDP',
    },
    {
      id: 'm9-12',
      period: 'Mois 9 à 12',
      action: 'Tester',
      detail: 'Pilote à Thiès et Dakar',
    },
  ],
} as const;

export const SLIDE_10_NEEDS = {
  slideNumber: '10',
  eyebrow: 'CE DONT NOUS AVONS BESOIN',
  titleStart: 'NOTRE BESOIN :',
  titleHighlight: '15 000 000 FCFA',
  lead: 'Budget estimatif sur 12 mois.',
  highlightLabel: 'Besoin De Financement',
  highlightValue: '15 M',
  budgetItems: [
    {
      id: 'dev',
      label: 'Développement de l’application',
      amountLabel: '6 000 000 · 40 %',
      percent: 40,
      barWidthPercent: 100,
    },
    {
      id: 'marketing',
      label: 'Marketing et communication',
      amountLabel: '3 000 000 · 20 %',
      percent: 20,
      barWidthPercent: 50,
    },
    {
      id: 'legal',
      label: 'Validation juridique et protection des données',
      amountLabel: '2 400 000 · 16 %',
      percent: 16,
      barWidthPercent: 40,
    },
    {
      id: 'field',
      label: 'Test sur le terrain et vérification des soignants',
      amountLabel: '2 100 000 · 14 %',
      percent: 14,
      barWidthPercent: 35,
    },
    {
      id: 'contingency',
      label: 'Imprévus',
      amountLabel: '1 500 000 · 10 %',
      percent: 10,
      barWidthPercent: 25,
    },
  ],
  bottomSummary: '2 500 000 FCFA par mois. 700 consultations, soit 30 000 000 FCFA par an.',
} as const;

export const SLIDE_11_NEXT = {
  eyebrow: 'PROCHAINE ÉTAPE',
  titleLine1: 'Ensemble rendons fluide la relation',
  titleLine2: 'Santé - Sport',
  thanksBadge: 'MERCI ! JËRËJËF !',
  brandFooter: 'TERRAIN - PLUS',
  authors: 'Ndeye Amy Kambaye · Mouhamadou Al Amin Ndiaye',
} as const;

/* ============================================================================
   EXPORTS DE COMPATIBILITÉ POUR MODALES & SOUS-COMPOSANTS EXISTANTS
   ============================================================================ */

export interface JuryIdentity {
  projectName: string;
  tagline: string;
  contextBadge: string;
  binome: string;
  institution: string;
  challenge: string;
  introParagraph: string;
  statusBanner: string;
}

export const JURY_IDENTITY: JuryIdentity = {
  projectName: 'Terrain+',
  tagline: SLIDE_1_HERO.tagline,
  contextBadge: SLIDE_1_HERO.eyebrow,
  binome: SLIDE_1_HERO.authors,
  institution: SLIDE_1_HERO.institution,
  challenge: 'CUBE 2026 · Défi 2 : Sport, santé et performance',
  introParagraph: SLIDE_3_SOLUTION.title,
  statusBanner: 'Maquette illustrative, données fictives.',
};

export interface TeamMember {
  id: string;
  fullName: string;
  institution: string;
  roleNotice: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'mouhamadou-alamin',
    fullName: 'Mouhamadou Al Amin Ndiaye',
    institution: 'Université Iba Der Thiam de Thiès',
    roleNotice: 'Développeur web junior et community manager',
  },
  {
    id: 'ndeye-amy',
    fullName: 'Ndeye Amy Kambaye',
    institution: 'Université Iba Der Thiam de Thiès',
    roleNotice: 'Communication et gestion de projet',
  },
];

export const TEAM_SECTION_COPY = {
  eyebrow: SLIDE_9_TEAM.eyebrow,
  title: SLIDE_9_TEAM.title,
  rolesNotice: SLIDE_9_TEAM.advisorsLine,
  roadmapLabel: SLIDE_9_TEAM.roadmapTitle,
  roadmapDisclaimer: '',
} as const;

export const ROADMAP_12_MONTHS = SLIDE_9_TEAM.roadmapSteps.map((step) => ({
  id: step.id,
  horizon: step.period,
  description: `${step.action} — ${step.detail}`,
}));

export const PROBLEM_SECTION_COPY = {
  eyebrow: SLIDE_2_PROBLEM.eyebrow,
  title: `${SLIDE_2_PROBLEM.titleStart} ${SLIDE_2_PROBLEM.titleHighlight}`,
  lead: `${SLIDE_2_PROBLEM.ageCalloutLead} ${SLIDE_2_PROBLEM.ageCalloutValue}`,
} as const;

export const SOLUTION_SECTION_COPY = {
  eyebrow: SLIDE_3_SOLUTION.eyebrow,
  title: SLIDE_3_SOLUTION.title,
  medicalGuard: 'Aucun diagnostic automatique, démarches CDP',
} as const;

export const MARKET_SECTION_COPY = {
  eyebrow: SLIDE_4_MARKET.eyebrow,
  title: `${SLIDE_4_MARKET.titleStart} ${SLIDE_4_MARKET.titleHighlight}`,
  lead: SLIDE_4_MARKET.lead,
  marketSizingNotice: SLIDE_4_MARKET.disclaimerBox,
} as const;

export const BUSINESS_MODEL_SECTION_COPY = {
  eyebrow: SLIDE_5_BUSINESS_MODEL.eyebrow,
  title: SLIDE_5_BUSINESS_MODEL.title,
  lead: SLIDE_5_BUSINESS_MODEL.profitability.detail,
  tracksTitle: SLIDE_5_BUSINESS_MODEL.tracksToTest.label,
  costsTitle: SLIDE_10_NEEDS.eyebrow,
  validationQuestionsTitle: SLIDE_5_BUSINESS_MODEL.profitability.label,
  noPricingNotice: SLIDE_8_IMPACT.economicLine2,
} as const;

export const BUSINESS_MODEL_TRACKS = SLIDE_5_BUSINESS_MODEL.cards.map((card) => ({
  id: card.id,
  status: card.highlighted ? 'CLUBS' : 'Terrain+',
  title: card.title,
  detail: card.subtitle,
}));

export const BUSINESS_MODEL_COSTS = SLIDE_10_NEEDS.budgetItems.map(
  (item) => `${item.label} (${item.amountLabel})`
);

export const BUSINESS_MODEL_VALIDATION_QUESTIONS: string[] = [
  SLIDE_5_BUSINESS_MODEL.profitability.detail,
  SLIDE_5_BUSINESS_MODEL.tracksToTest.detail,
];

export const PROTOTYPE_SECTION_COPY = {
  eyebrow: SLIDE_6_PROTOTYPE.eyebrow,
  title: `${SLIDE_6_PROTOTYPE.titleStart} ${SLIDE_6_PROTOTYPE.titleHighlight}`,
  lead: SLIDE_6_PROTOTYPE.lead,
} as const;

export const COMPETITION_SECTION_COPY = {
  eyebrow: SLIDE_7_INNOVATION.eyebrow,
  title: `${SLIDE_7_INNOVATION.titleStart} ${SLIDE_7_INNOVATION.titleHighlight}`,
  lead: SLIDE_7_INNOVATION.lead,
} as const;

export const IMPACT_SECTION_COPY = {
  eyebrow: SLIDE_8_IMPACT.eyebrow,
  title: `${SLIDE_8_IMPACT.titleStart} ${SLIDE_8_IMPACT.titleHighlight}`,
  lead: SLIDE_8_IMPACT.lead,
} as const;

export const NEEDS_SECTION_COPY = {
  eyebrow: SLIDE_10_NEEDS.eyebrow,
  title: `${SLIDE_10_NEEDS.titleStart} ${SLIDE_10_NEEDS.titleHighlight}`,
  lead: SLIDE_10_NEEDS.lead,
} as const;

export const CONCLUSION_COPY = {
  eyebrow: SLIDE_11_NEXT.eyebrow,
  title: `${SLIDE_11_NEXT.titleLine1} ${SLIDE_11_NEXT.titleLine2}`,
  body: `${SLIDE_11_NEXT.thanksBadge} — ${SLIDE_11_NEXT.authors}`,
} as const;

export interface VisionFragmentItem {
  id: 'documents' | 'echanges' | 'suivi';
  label: string;
  sublabel: string;
}

export const VISION_FRAGMENTS: VisionFragmentItem[] = [
  { id: 'documents', label: 'Documents', sublabel: 'Documents signés par le professionnel' },
  { id: 'echanges', label: 'Mise en relation', sublabel: 'Soignants vérifiés' },
  { id: 'suivi', label: 'Suivi de reprise', sublabel: 'Parcours continu' },
];

export const VISION_SECTION_COPY = {
  eyebrow: SLIDE_3_SOLUTION.eyebrow,
  title: SLIDE_3_SOLUTION.title,
  lead: SLIDE_1_HERO.tagline,
  illustrationCaption: SLIDE_6_PROTOTYPE.footnote,
  stage1Title: SLIDE_2_PROBLEM.riskTitle,
  stage1Body: SLIDE_2_PROBLEM.difficultyText,
  stage2Title: SLIDE_3_SOLUTION.frameTitle,
  stage2Body: SLIDE_3_SOLUTION.title,
  stage3Title: 'Accord du sportif, et des parents pour les mineurs',
  stage3MockupBadge: SLIDE_6_PROTOTYPE.footnote,
  stage3Label: 'Documents signés par le professionnel',
  stage3GuardNote: 'Aucun diagnostic automatique, démarches CDP',
  finalTitle: `${SLIDE_11_NEXT.titleLine1} ${SLIDE_11_NEXT.titleLine2}`,
  finalBody: SLIDE_1_HERO.tagline,
} as const;

export const VISION_STATS_COPY = {
  eyebrow: SLIDE_8_IMPACT.eyebrow,
  title: `${SLIDE_8_IMPACT.titleStart} ${SLIDE_8_IMPACT.titleHighlight}`,
  disclaimer: SLIDE_8_IMPACT.economicLine2,
} as const;

export const VISION_STATS_COMPARISONS: Array<{
  id: string;
  label: string;
  beforeValue: string;
  afterValue: string;
  beforeRatio: number;
  afterRatio: number;
  note: string;
}> = [];

export const VISION_STUDY_MARKERS: Array<{
  id: string;
  figure: string;
  label: string;
  detail: string;
}> = [];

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
    id: 'titre',
    chapter: '01 · Titre — Terrain+',
    title: SLIDE_1_HERO.tagline,
    lead: `${SLIDE_1_HERO.authors} (${SLIDE_1_HERO.institution}) — ${SLIDE_1_HERO.eyebrow}`,
    highlights: [
      { label: 'Thème', value: SLIDE_1_HERO.subtitle },
      { label: 'Binôme', value: SLIDE_1_HERO.authors },
      { label: 'Établissement', value: SLIDE_1_HERO.institution },
    ],
    footnote: PITCH_FOOTER_META,
  },
  {
    id: 'probleme',
    chapter: '02 · Le problème',
    title: `${SLIDE_2_PROBLEM.titleStart} ${SLIDE_2_PROBLEM.titleHighlight}`,
    lead: `${SLIDE_2_PROBLEM.ageCalloutLead} ${SLIDE_2_PROBLEM.ageCalloutValue} — ${SLIDE_2_PROBLEM.difficultyText}`,
    highlights: [
      { label: 'Tranche d’âge', value: SLIDE_2_PROBLEM.ageCalloutValue },
      { label: 'Constat', value: SLIDE_2_PROBLEM.riskTitle },
      { label: 'Impact', value: SLIDE_2_PROBLEM.riskSubtitle },
    ],
    footnote: SLIDE_2_PROBLEM.sourceNote,
  },
  {
    id: 'solution',
    chapter: '03 · La solution et son cadre de confiance',
    title: SLIDE_3_SOLUTION.title,
    lead: SLIDE_3_SOLUTION.frameTitle,
    highlights: [
      { label: 'Vérification', value: SLIDE_3_SOLUTION.pillars[0].text },
      { label: 'Accord', value: SLIDE_3_SOLUTION.pillars[2].text },
      { label: 'Cadre', value: SLIDE_3_SOLUTION.pillars[3].text },
    ],
    footnote: PITCH_FOOTER_META,
  },
  {
    id: 'marche',
    chapter: '04 · Taille du marché & cibles',
    title: `${SLIDE_4_MARKET.titleStart} ${SLIDE_4_MARKET.titleHighlight}`,
    lead: SLIDE_4_MARKET.lead,
    highlights: [
      { label: 'Basket au Sénégal', value: '10 000 joueurs · 14 000 RDV/an · 350 à 560 millions FCFA' },
      { label: 'Thiès et Dakar', value: '4 000 joueurs · 5 600 RDV/an · 140 à 224 millions FCFA' },
      { label: 'Objectif 1re année', value: '500 joueurs · 700 RDV/an · 17,5 à 28 millions FCFA' },
    ],
    footnote: SLIDE_4_MARKET.disclaimerBox,
  },
  {
    id: 'modele-economique',
    chapter: '05 · Modèle économique',
    title: SLIDE_5_BUSINESS_MODEL.title,
    lead: SLIDE_5_BUSINESS_MODEL.profitability.detail,
    highlights: [
      { label: 'Sportifs', value: 'Gratuit — Inscription et recherche' },
      { label: 'Médecins', value: '7 000 FCFA — Par mois pour les médecins' },
      { label: 'Clubs', value: 'Licence — Par année pour les CLUBS' },
    ],
    footnote: SLIDE_5_BUSINESS_MODEL.tracksToTest.detail,
  },
  {
    id: 'prototype',
    chapter: '06 · Prototype et test terrain',
    title: `${SLIDE_6_PROTOTYPE.titleStart} ${SLIDE_6_PROTOTYPE.titleHighlight}`,
    lead: SLIDE_6_PROTOTYPE.lead,
    highlights: [
      { label: '1 · Trouver', value: SLIDE_6_PROTOTYPE.steps[0].label },
      { label: '2 · Réserver', value: SLIDE_6_PROTOTYPE.steps[1].label },
      { label: '3 · Suivre', value: SLIDE_6_PROTOTYPE.steps[2].label },
    ],
    footnote: SLIDE_6_PROTOTYPE.footnote,
  },
  {
    id: 'concurrence',
    chapter: '07 · Innovation et différence',
    title: `${SLIDE_7_INNOVATION.titleStart} ${SLIDE_7_INNOVATION.titleHighlight}`,
    lead: SLIDE_7_INNOVATION.lead,
    highlights: [
      { label: 'Terrain+ · basket, Sénégal', value: 'Trouver un soignant, dossier patient, suivi de reprise, pensé pour le sport' },
      { label: 'Avantage', value: SLIDE_7_INNOVATION.advantageBox },
    ],
    footnote: SLIDE_7_INNOVATION.sourceNote,
  },
  {
    id: 'impact',
    chapter: '08 · Impact, mixité et équipe',
    title: `${SLIDE_8_IMPACT.titleStart} ${SLIDE_8_IMPACT.titleHighlight}`,
    lead: SLIDE_8_IMPACT.lead,
    highlights: [
      { label: '500', value: 'Sportifs, dont 40 % de femmes' },
      { label: '30', value: 'médecins et kinés référencés' },
      { label: '60 %', value: 'des suivis menés jusqu’au bout' },
    ],
    footnote: SLIDE_8_IMPACT.economicLine1,
  },
  {
    id: 'equipe',
    chapter: '09 · Équipe et feuille de route',
    title: SLIDE_9_TEAM.title,
    lead: SLIDE_9_TEAM.advisorsLine,
    highlights: [
      { label: 'Mouhamadou Al Amin Ndiaye', value: 'Développeur web junior et community manager' },
      { label: 'Ndeye Amy Kambaye', value: 'Communication et gestion de projet' },
      { label: 'Feuille de route', value: 'Mois 1 à 12 : Écouter → Créer → Valider → Tester' },
    ],
    footnote: PITCH_FOOTER_META,
  },
  {
    id: 'besoins',
    chapter: '10 · Ce dont nous avons besoin',
    title: `${SLIDE_10_NEEDS.titleStart} ${SLIDE_10_NEEDS.titleHighlight}`,
    lead: SLIDE_10_NEEDS.lead,
    highlights: SLIDE_10_NEEDS.budgetItems.map((item) => ({
      label: item.label,
      value: item.amountLabel,
    })),
    footnote: SLIDE_10_NEEDS.bottomSummary,
  },
];

export type VisionScenarioKey = 'prudent' | 'reference' | 'ambitieux';
export interface FundingAllocation {
  shortLabel: string;
  label: string;
  sharePercent: number;
  amountFcfa: number;
  purpose: string;
}
export interface VisionHorizon {
  shortYear: string;
  yearLabel: string;
  horizonSub: string;
  activeAthletes: number;
  verifiedDoctors: number;
  partnerStructures: number;
  annualConsultations: number;
  consultsPerDoctorMonth: number;
  medianWaitHours: string;
  studentSharePercent: number;
  avgTicketFcfa: number;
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
export const SEED_FUNDING_TOTAL_FCFA = 15000000;
export const SEED_FUNDING_BREAKDOWN: FundingAllocation[] = [];
const EMPTY_HORIZON: VisionHorizon = {
  shortYear: 'Phase',
  yearLabel: 'Phase',
  horizonSub: 'CUBE 2026',
  activeAthletes: 500,
  verifiedDoctors: 30,
  partnerStructures: 0,
  annualConsultations: 700,
  consultsPerDoctorMonth: 0,
  medianWaitHours: '-',
  studentSharePercent: 40,
  avgTicketFcfa: 0,
  grossVolumeFcfa: 0,
  platformRevenueFcfa: 0,
  doctorPayoutFcfa: 0,
};
export const VISION_SCENARIOS: Record<VisionScenarioKey, VisionScenario> = {
  prudent: {
    key: 'prudent',
    label: 'An 1',
    subtitle: 'CUBE 2026',
    assumptions: SLIDE_8_IMPACT.economicLine1,
    seedFundingNeededFcfa: 15000000,
    breakevenNote: SLIDE_5_BUSINESS_MODEL.profitability.detail,
    horizons: [EMPTY_HORIZON, EMPTY_HORIZON, EMPTY_HORIZON],
  },
  reference: {
    key: 'reference',
    label: 'An 1',
    subtitle: 'CUBE 2026',
    assumptions: SLIDE_8_IMPACT.economicLine1,
    seedFundingNeededFcfa: 15000000,
    breakevenNote: SLIDE_5_BUSINESS_MODEL.profitability.detail,
    horizons: [EMPTY_HORIZON, EMPTY_HORIZON, EMPTY_HORIZON],
  },
  ambitieux: {
    key: 'ambitieux',
    label: 'An 1',
    subtitle: 'CUBE 2026',
    assumptions: SLIDE_8_IMPACT.economicLine1,
    seedFundingNeededFcfa: 15000000,
    breakevenNote: SLIDE_5_BUSINESS_MODEL.profitability.detail,
    horizons: [EMPTY_HORIZON, EMPTY_HORIZON, EMPTY_HORIZON],
  },
};
