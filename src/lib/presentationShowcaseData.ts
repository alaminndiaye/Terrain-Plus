export type EpistemicStatus =
  | 'Confirmé'
  | 'Hypothèse'
  | 'À valider'
  | 'Maquette'
  | 'Prototype'
  | 'Démonstration de concept';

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
  projectName: 'Terrain Plus',
  tagline: 'Le sport continue. Le parcours de santé aussi.',
  contextBadge: 'Projet en conception · Sénégal · Basketball prioritaire',
  binome: 'Ndeye Amy Kambaye et Mouhamadou Al Amin Ndiaye',
  institution: 'Université Iba Der Thiam',
  challenge: 'Défis 2 — Sport, santé et performance',
  introParagraph:
    'Un futur espace pour aider les sportifs au Sénégal — d’abord au basketball — à garder leurs documents et consignes au même endroit.',
  statusBanner:
    'Projet en conception — les écrans présentés sont des maquettes illustratives. Aucun service n’est lancé.',
};

export interface ProblemPoint {
  index: string;
  status: EpistemicStatus;
  title: string;
  description: string;
}

export const PROBLEM_SECTION_COPY = {
  eyebrow: '02 · Problème étudié',
  title: 'Entre deux étapes du suivi, les repères peuvent se perdre.',
  lead: 'Quatre hypothèses de terrain observées autour de la pratique sportive, à vérifier au Sénégal.',
  hypothesisNotice:
    'Hypothèses à valider sur le terrain : entretiens exploratoires, observation, questionnaire anonymisé et tests de maquette.',
  validationTitle: 'Comment valider ce besoin ?',
  validationIntro: 'Démarche prévue avant toute conclusion chiffrée :',
} as const;

export const PROBLEM_POINTS: ProblemPoint[] = [
  {
    index: '01',
    status: 'Hypothèse',
    title: 'Documents dispersés',
    description: 'Ordonnances papier, photos d’examens et notes restent éparpillées.',
  },
  {
    index: '02',
    status: 'Hypothèse',
    title: 'Consignes oubliées',
    description: 'Difficile de retrouver les recommandations entre deux entraînements.',
  },
  {
    index: '03',
    status: 'Hypothèse',
    title: 'Parcours réexpliqué',
    description: 'Chronologie souvent reconstruite de mémoire face à un nouvel avis.',
  },
  {
    index: '04',
    status: 'Hypothèse',
    title: 'Repères flous',
    description: 'Hésitation sur les pièces utiles ou le professionnel à solliciter.',
  },
];

export interface ValidationMethodItem {
  id: string;
  title: string;
  detail: string;
}

export const PROBLEM_VALIDATION_METHODS: ValidationMethodItem[] = [
  {
    id: 'entretiens',
    title: 'Entretiens',
    detail: 'Joueurs, encadrants et soignants.',
  },
  {
    id: 'observation',
    title: 'Observation',
    detail: 'Circulation réelle des pièces.',
  },
  {
    id: 'questionnaire',
    title: 'Questionnaire',
    detail: 'Fréquence des difficultés vécues.',
  },
  {
    id: 'tests-maquette',
    title: 'Tests maquette',
    detail: 'Utilité perçue et prise en main.',
  },
];

export const SOLUTION_SECTION_COPY = {
  eyebrow: '03 · Solution envisagée',
  title: 'Relier les étapes, sous le contrôle du sportif.',
  lead: 'Avant et après ses rendez-vous, le sportif garderait la main sur ses repères et ses partages.',
  differentiationTitle: 'Angle différenciant recherché',
  differentiationBody:
    'Autonomie du sportif, lisibilité du fil de suivi et accord explicite avant tout envoi.',
  mockupTag: 'Exemple de parcours — maquette',
  medicalGuard:
    'Terrain Plus ne remplace pas les soignants, ne pose pas de diagnostic et ne décide pas d’une reprise sportive.',
} as const;

export interface JurySolutionFeature {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  conditionalDescription: string;
  mockupPreviewTitle: string;
  mockupItems: string[];
}

export const JURY_SOLUTION_FEATURES: JurySolutionFeature[] = [
  {
    id: 'etapes',
    index: '01',
    shortLabel: 'Étapes du suivi',
    title: 'Retrouver ses étapes convenues',
    conditionalDescription:
      'Chronologie claire des rendez-vous et consignes de prudence entre deux séances.',
    mockupPreviewTitle: 'Exemple de parcours — maquette',
    mockupItems: [
      'Jalons classés dans le temps',
      'Zéro décision de reprise sportive',
    ],
  },
  {
    id: 'documents',
    index: '02',
    shortLabel: 'Documents',
    title: 'Organiser ses pièces utiles',
    conditionalDescription:
      'Regrouper comptes rendus, ordonnances et notes avant de consulter.',
    mockupPreviewTitle: 'Exemple de parcours — maquette',
    mockupItems: [
      'Classement personnel simple',
      'Rien diffusé sans votre action',
    ],
  },
  {
    id: 'professionnel',
    index: '03',
    shortLabel: 'Professionnel',
    title: 'Préparer le contact (si validé)',
    conditionalDescription:
      'Consulter les repères pratiques d’un professionnel, sous réserve de faisabilité.',
    mockupPreviewTitle: 'Exemple de parcours — maquette',
    mockupItems: [
      'Aucun annuaire actif à ce stade',
      'Validation juridique requise',
    ],
  },
  {
    id: 'consentement',
    index: '04',
    shortLabel: 'Partage choisi',
    title: 'Consentir pièce par pièce',
    conditionalDescription:
      'Sélectionner manuellement ce qui est montré et cocher un accord explicite.',
    mockupPreviewTitle: 'Exemple de parcours — maquette',
    mockupItems: [
      'Choix manuel obligatoire',
      'Aucun partage automatique',
    ],
  },
];

export const MARKET_SECTION_COPY = {
  eyebrow: '04 · Marché et cibles',
  title: 'Commencer par un terrain d’usage précis.',
  lead: 'Démarrage étudié sur le basketball au Sénégal avant tout élargissement.',
  marketSizingTitle: 'Dimensionnement du marché',
  marketSizingNotice:
    'Taille de marché : estimation à construire après validation des cibles et des données disponibles.',
  marketSizingDetail:
    'Aucun TAM/SAM/SOM fiable n’est encore publié sans recensement sourcé.',
} as const;

export interface MarketTargetCard {
  id: string;
  status: EpistemicStatus;
  category: string;
  title: string;
  description: string;
}

export const MARKET_TARGETS: MarketTargetCard[] = [
  {
    id: 'athletes',
    status: 'À valider',
    category: 'Usagers prioritaires',
    title: 'Sportifs majeurs (basketball)',
    description: 'Pratiquants amateurs, universitaires ou en club au Sénégal.',
  },
  {
    id: 'clinicians',
    status: 'À valider',
    category: 'Interlocuteurs santé',
    title: 'Professionnels de santé',
    description: 'Médecins et kinésithérapeutes impliqués dans le suivi sportif.',
  },
  {
    id: 'orgs',
    status: 'À valider',
    category: 'Relais collectifs',
    title: 'Clubs et universités',
    description: 'Structures pouvant faciliter les tests ou porter un accès collectif.',
  },
  {
    id: 'geo',
    status: 'Confirmé',
    category: 'Périmètre initial',
    title: 'Sénégal en priorité',
    description: 'Ancrage local prioritaire avant toute extension géographique.',
  },
];

export interface MarketActorRole {
  id: string;
  role: string;
  definition: string;
}

export const MARKET_ACTOR_ROLES: MarketActorRole[] = [
  {
    id: 'users',
    role: 'Utilisateurs',
    definition: 'Sportifs et praticiens qui manipulent l’outil.',
  },
  {
    id: 'beneficiaries',
    role: 'Bénéficiaires',
    definition: 'Sportifs mieux organisés et échanges mieux préparés.',
  },
  {
    id: 'payers',
    role: 'Payeurs potentiels',
    definition: 'Clubs, universités ou partenaires — encore à déterminer.',
  },
];

export const BUSINESS_MODEL_SECTION_COPY = {
  eyebrow: '05 · Modèle économique',
  title: 'Un modèle à valider sur le terrain.',
  lead: 'Hypothèses ouvertes, sans offre commerciale arrêtée à ce stade.',
  tracksTitle: 'Pistes à étudier',
  costsTitle: 'Postes de coûts identifiés',
  validationQuestionsTitle: '3 questions clés à trancher',
  noPricingNotice:
    'Les sources de revenus, les coûts détaillés et les prix restent à tester. Aucune offre commerciale n’est fixée à ce stade.',
} as const;

export interface BusinessModelTrack {
  id: string;
  status: EpistemicStatus;
  title: string;
  detail: string;
}

export const BUSINESS_MODEL_TRACKS: BusinessModelTrack[] = [
  {
    id: 'free-or-affordable',
    status: 'Hypothèse',
    title: 'Accès gratuit ou abordable pour les sportifs',
    detail: 'Éviter que le coût bloque les amateurs et étudiants.',
  },
  {
    id: 'orgs-offer',
    status: 'À valider',
    title: 'Offre clubs, fédérations ou universités',
    detail: 'Piste collective à tester auprès des structures.',
  },
  {
    id: 'partnerships',
    status: 'À valider',
    title: 'Partenariats et appuis non confirmés',
    detail: 'Programmes sport-santé ou mécénat à étudier.',
  },
];

export const BUSINESS_MODEL_COSTS: string[] = [
  'Conception & développement',
  'Hébergement & maintenance',
  'Sécurité & données',
  'Accompagnement usagers',
  'Contenus validés',
  'Opérations terrain',
];

export const BUSINESS_MODEL_VALIDATION_QUESTIONS: string[] = [
  'Qui pourrait payer ?',
  'Quel niveau de service serait utile ?',
  'Quel prix serait acceptable ?',
];

export const PROTOTYPE_SECTION_COPY = {
  eyebrow: '06 · Prototype et démonstration',
  title: 'Tester le parcours en 4 gestes clés.',
  lead: 'Maquette interactive sans inscription autour de Cheikh (personnage fictif, zéro donnée réelle).',
} as const;

export interface PrototypeArtifact {
  id: string;
  stateLabel: 'Maquette' | 'Prototype' | 'Démonstration de concept';
  title: string;
  description: string;
  href?: string;
  ctaLabel?: string;
}

export const PROTOTYPE_ARTIFACTS: PrototypeArtifact[] = [
  {
    id: 'demo-parcours',
    stateLabel: 'Démonstration de concept',
    title: 'Parcours interactif en 4 étapes',
    description: 'Sélection manuelle et accord explicite avant partage.',
  },
  {
    id: 'maquette-urgence',
    stateLabel: 'Maquette',
    title: 'Repères d’urgence',
    description: 'Séparation stricte avec le recours médical immédiat.',
    href: '/urgence',
    ctaLabel: 'Maquette Urgences',
  },
  {
    id: 'maquette-prevention',
    stateLabel: 'Maquette',
    title: 'Fiches prévention',
    description: 'Repères simples autour de la pratique.',
    href: '/prevention',
    ctaLabel: 'Maquette Prévention',
  },
];

export interface PrototypeWalkthroughStep {
  stepNumber: number;
  id: 'etape' | 'selection' | 'verification' | 'consentement';
  title: string;
  summary: string;
}

export const PROTOTYPE_WALKTHROUGH_STEPS: PrototypeWalkthroughStep[] = [
  {
    stepNumber: 1,
    id: 'etape',
    title: 'Voir son rappel',
    summary: 'Cheikh vérifie sa prochaine étape avant l’entraînement.',
  },
  {
    stepNumber: 2,
    id: 'selection',
    title: 'Choisir ses pièces',
    summary: 'Il coche seulement ce qu’il veut montrer.',
  },
  {
    stepNumber: 3,
    id: 'verification',
    title: 'Relire son choix',
    summary: 'Les autres pièces restent privées.',
  },
  {
    stepNumber: 4,
    id: 'consentement',
    title: 'Donner son accord',
    summary: 'Rien n’est partagé sans son clic volontaire.',
  },
];

export interface DemoDocumentItem {
  id: string;
  title: string;
  category: string;
  note: string;
}

export const PROTOTYPE_DEMO_DOCUMENTS: DemoDocumentItem[] = [
  {
    id: 'doc-step',
    title: 'Rappel de séance (exemple fictif)',
    category: 'Repère',
    note: 'Questions pour le prochain rendez-vous.',
  },
  {
    id: 'doc-notes',
    title: 'Consignes notées (exemple fictif)',
    category: 'Précautions',
    note: 'Conseils à relire entre deux séances.',
  },
  {
    id: 'doc-archive',
    title: 'Ancien document personnel (exemple fictif)',
    category: 'Privé par défaut',
    note: 'Reste caché si Cheikh ne le coche pas.',
  },
];

export const COMPETITION_SECTION_COPY = {
  eyebrow: '07 · Concurrence et avantage',
  title: 'Comparer les usages actuels.',
  lead: 'Lecture neutre des pratiques existantes sur quatre critères concrets.',
  pendingNotice:
    'Analyse concurrentielle en cours — l’avantage de Terrain Plus reste à valider.',
} as const;

export interface CompetitionCategoryRow {
  id: string;
  category: string;
  continuity: string;
  organization: string;
  shareControl: string;
  contextFit: string;
}

export const COMPETITION_CATEGORIES: CompetitionCategoryRow[] = [
  {
    id: 'paper-notes',
    category: 'Papier & carnets',
    continuity: 'Risque de perte ou d’oubli',
    organization: 'Feuilles dispersées',
    shareControl: 'En main propre',
    contextFit: 'Universel, hors ligne',
  },
  {
    id: 'messaging-phone',
    category: 'Messagerie téléphone',
    continuity: 'Noyé dans le fil de discussion',
    organization: 'Peu structurée',
    shareControl: 'Envoi rapide, peu ciblé',
    contextFit: 'Usage quotidien massif',
  },
  {
    id: 'sport-apps',
    category: 'Apps de suivi sportif',
    continuity: 'Centrées performance',
    organization: 'Peu adaptées à la santé',
    shareControl: 'Variable selon éditeur',
    contextFit: 'Souvent hors contexte local',
  },
  {
    id: 'booking-tools',
    category: 'Outils de RDV (si existants)',
    continuity: 'Centrés sur une structure',
    organization: 'Agenda établissement',
    shareControl: 'Logique institutionnelle',
    contextFit: 'Adoption locale à documenter',
  },
];

export const IMPACT_SECTION_COPY = {
  eyebrow: '08 · Impact visé',
  title: 'Objectifs à tester sur le terrain.',
  lead: 'Effets visés à évaluer lors des futurs tests — aucun résultat mesuré à ce stade.',
  notice: 'Impact visé — indicateurs et résultats à définir avec les personnes concernées.',
} as const;

export interface ImpactDimensionCard {
  id: string;
  dimension: string;
  objective: string;
  exampleIndicator: string;
}

export const IMPACT_DIMENSIONS: ImpactDimensionCard[] = [
  {
    id: 'social',
    dimension: 'Social',
    objective: 'Rendre les échanges entre sportifs et soignants plus fluides.',
    exampleIndicator: 'Test : clarté perçue du parcours.',
  },
  {
    id: 'sportif',
    dimension: 'Sportif',
    objective: 'Mieux relire les consignes sans encourager de reprise hâtive.',
    exampleIndicator: 'Test : facilité à retrouver une étape.',
  },
  {
    id: 'economique',
    dimension: 'Économique',
    objective: 'Limiter les répétitions d’examens ou pertes de pièces.',
    exampleIndicator: 'Test : gain de préparation ressenti.',
  },
  {
    id: 'inclusion',
    dimension: 'Inclusion',
    objective: 'Rester lisible sur des téléphones et connexions modestes.',
    exampleIndicator: 'Test : profils variés interrogés.',
  },
  {
    id: 'genre',
    dimension: 'Genre',
    objective: 'Intégrer pleinement les attentes des sportives et des sportifs.',
    exampleIndicator: 'Test : parité des retours recueillis.',
  },
];

export const TEAM_SECTION_COPY = {
  eyebrow: '09 · Équipe et feuille de route (12 mois)',
  title: 'Avancer par paliers, en validant chaque hypothèse.',
  rolesNotice:
    'Ndeye Amy Kambaye (Communication et marketing) · Mouhamadou Al Amin Ndiaye (Développeur web junior).',
  roadmapLabel: 'Prévision indicative sur 12 mois — aucun test ou accord déjà réalisé',
  roadmapDisclaimer:
    'Calendrier prévisionnel dépendant des moyens réunis et des retours terrain.',
} as const;

export interface TeamMember {
  id: string;
  fullName: string;
  institution: string;
  roleNotice: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'ndeye-amy',
    fullName: 'Ndeye Amy Kambaye',
    institution: 'Université Iba Der Thiam',
    roleNotice: 'Communication et marketing',
  },
  {
    id: 'mouhamadou-alamin',
    fullName: 'Mouhamadou Al Amin Ndiaye',
    institution: 'Université Iba Der Thiam',
    roleNotice: 'Développeur web junior',
  },
];

export interface RoadmapStep {
  id: string;
  horizon: string;
  description: string;
}

export const ROADMAP_12_MONTHS: RoadmapStep[] = [
  {
    id: 'm1-2',
    horizon: 'Mois 1–2',
    description: 'Écouter joueurs et soignants',
  },
  {
    id: 'm3-4',
    horizon: 'Mois 3–4',
    description: 'Préciser le besoin',
  },
  {
    id: 'm5-6',
    horizon: 'Mois 5–6',
    description: 'Améliorer la maquette',
  },
  {
    id: 'm7-8',
    horizon: 'Mois 7–8',
    description: 'Tester sur le terrain',
  },
  {
    id: 'm9-10',
    horizon: 'Mois 9–10',
    description: 'Valider coûts et sécurité',
  },
  {
    id: 'm11-12',
    horizon: 'Mois 11–12',
    description: 'Lancer un pilote éventuel',
  },
];

export const NEEDS_SECTION_COPY = {
  eyebrow: '10 · Besoins recherchés',
  title: 'Les appuis recherchés pour avancer.',
  lead: 'Pistes à confirmer par le binôme — aucun montant ni partenaire présenté comme acquis.',
  contactNotice:
    'Coordonnées directes à compléter par Ndeye Amy Kambaye et Mouhamadou Al Amin Ndiaye — aucun formulaire fictif.',
} as const;

export const PROJECT_NEEDS: string[] = [
  'Mentorat produit et entrepreneuriat',
  'Expertise sport et santé',
  'Mise en relation terrain (sportifs & soignants)',
  'Conseils protection des données et cadre légal',
  'Partenaires pilotes potentiels',
  'Soutien financier pour les tests terrain',
];

export const CONCLUSION_COPY = {
  eyebrow: 'Conclusion',
  title: 'Le sport continue. Le parcours de santé aussi.',
  body: 'Terrain Plus — Ndeye Amy Kambaye (Communication et marketing) et Mouhamadou Al Amin Ndiaye (Développeur web junior), Université Iba Der Thiam, Défis 2 — Sport, santé et performance. Projet en conception démarrant par le basketball au Sénégal ; maquettes illustratives uniquement.',
} as const;

export interface FrameworkItem {
  letter: string;
  title: string;
  tag: string;
  summary: string;
  points?: string[];
}

export const PAIN_SECTION = {
  eyebrow: '01 · PAIN',
  title: 'Problème, Audience, Impact, Nécessité',
  lead: 'Le besoin étudié en quatre points simples.',
  items: [
    {
      letter: 'P',
      title: 'Problème',
      tag: 'Hypothèse',
      summary: 'Ordonnances, photos et consignes se perdent entre papier et téléphone.',
    },
    {
      letter: 'A',
      title: 'Audience',
      tag: 'À valider',
      summary: 'D’abord les basketteurs majeurs au Sénégal, leurs soignants, clubs et universités.',
    },
    {
      letter: 'I',
      title: 'Impact',
      tag: 'Objectif futur',
      summary: 'Un suivi plus clair avant et après les rendez-vous (aucun résultat mesuré à ce stade).',
    },
    {
      letter: 'N',
      title: 'Nécessité',
      tag: 'À vérifier',
      summary: 'Confirmer ce besoin sur le terrain par des entretiens et des tests simples.',
    },
  ] as FrameworkItem[],
} as const;

export const TAP_SECTION = {
  eyebrow: '02 · TAP',
  title: 'Traiter, Atténuer, Projeter',
  lead: 'La réponse imaginée et ses limites claires.',
  items: [
    {
      letter: 'T',
      title: 'Traiter',
      tag: 'Idée',
      summary: 'Rassembler étapes, documents et rappels, partagés uniquement si le sportif le décide.',
    },
    {
      letter: 'A',
      title: 'Atténuer',
      tag: 'Limite',
      summary:
        'Terrain Plus ne remplace pas les soignants, ne pose pas de diagnostic et ne décide pas d’une reprise sportive.',
    },
    {
      letter: 'P',
      title: 'Projeter',
      tag: 'Maquette',
      summary: 'Tester le parcours fictif de Cheikh ci-dessous, en 4 gestes et sans inscription.',
    },
  ] as FrameworkItem[],
} as const;

export const BASE_SECTION = {
  eyebrow: '03 · BASE',
  title: 'Big Picture, Audience, Shift, Evidence',
  lead: 'Où l’on va, ce qui change et ce qu’il reste à prouver.',
  items: [
    {
      letter: 'B',
      title: 'Big Picture',
      tag: 'Cap',
      summary:
        'Commencer par le basketball au Sénégal. Taille de marché : estimation à construire après validation des cibles et des données disponibles.',
    },
    {
      letter: 'A',
      title: 'Audience',
      tag: 'À préciser',
      summary: 'Face au papier et aux messageries, séparer les usagers de ceux qui pourraient financer.',
    },
    {
      letter: 'S',
      title: 'Shift',
      tag: 'Changement',
      summary: 'Passer de notes éparpillées à un suivi simple, choisi par le sportif.',
    },
    {
      letter: 'E',
      title: 'Evidence',
      tag: 'Transparence',
      summary: 'Zéro chiffre ni test clinique avancé ici : tout reste à prouver sur le terrain.',
    },
  ] as FrameworkItem[],
} as const;

export const SIMPLE_SECTION = {
  eyebrow: '04 · SIMPLE',
  title: 'Stratégie, Implémentation, Moyens, Personne, Logistiques, Expansion',
  lead: 'Comment avancer étape par étape.',
  items: [
    {
      letter: 'S',
      title: 'Stratégie',
      tag: 'Modèle ouvert',
      summary:
        'Rester accessible aux sportifs et tester l’intérêt des clubs. Les sources de revenus, les coûts détaillés et les prix restent à tester. Aucune offre commerciale n’est fixée à ce stade.',
    },
    {
      letter: 'I',
      title: 'Implémentation',
      tag: '12 mois',
      summary: 'Avancer par petites étapes sur 12 mois, avant tout lancement :',
    },
    {
      letter: 'M',
      title: 'Moyens',
      tag: 'Appuis',
      summary: 'Conseils produit et santé, contacts terrain et aide pour financer les premiers tests.',
    },
    {
      letter: 'P',
      title: 'Personne',
      tag: 'Équipe',
      summary:
        'Ndeye Amy Kambaye (Communication et marketing) et Mouhamadou Al Amin Ndiaye (Développeur web junior), Université Iba Der Thiam.',
    },
    {
      letter: 'L',
      title: 'Logistiques',
      tag: 'Terrain',
      summary: 'Pensé pour des téléphones simples et connexions modestes ; coûts à chiffrer avant lancement.',
    },
    {
      letter: 'E',
      title: 'Expansion',
      tag: 'Plus tard',
      summary: 'Valider d’abord le basketball au Sénégal avant d’élargir à d’autres sports.',
    },
  ] as FrameworkItem[],
} as const;


/* Legacy compatibility exports kept type-safe for VisionStorySection / VisionPredictionCharts / PitchSlideshowModal */
export interface VisionFragmentItem {
  id: 'documents' | 'echanges' | 'suivi';
  label: string;
  sublabel: string;
}

export const VISION_FRAGMENTS: VisionFragmentItem[] = [
  { id: 'documents', label: 'Documents', sublabel: 'Pièces dispersées ou regroupées' },
  { id: 'echanges', label: 'Échanges', sublabel: 'Préparation des rendez-vous' },
  { id: 'suivi', label: 'Étapes du suivi', sublabel: 'Consignes relues entre deux séances' },
];

export const VISION_SECTION_COPY = {
  eyebrow: '03 · PARCOURS VISUEL ILLUSTRATIF',
  title: 'Relier les étapes, sous le contrôle du sportif.',
  lead: 'Exemple visuel autour de Cheikh (personnage fictif, basketball au Sénégal) : passer de repères séparés à une organisation plus lisible.',
  illustrationCaption: 'Exemple de parcours — maquette (personnage fictif Cheikh)',
  stage1Title: 'Des repères parfois séparés',
  stage1Body: 'Entre téléphone, papier et notes personnelles, les informations utiles peuvent se disperser.',
  stage2Title: 'Un fil de suivi organisé',
  stage2Body: 'Le sportif pourrait retrouver ses repères et préparer ce qu’il montre avant chaque échange.',
  stage3Title: 'Consentement explicite avant partage',
  stage3MockupBadge: 'Exemple de parcours — maquette',
  stage3Label: 'Le sportif choisit lui-même les pièces qu’il partage.',
  stage3GuardNote:
    'Terrain Plus ne remplace pas les soignants, ne pose pas de diagnostic et ne décide pas d’une reprise sportive.',
  finalTitle: 'Un appui d’organisation au service du dialogue',
  finalBody: 'Conçu pour compléter la relation avec les soignants, jamais pour les remplacer.',
} as const;

export const VISION_STATS_COPY = {
  eyebrow: 'Repères de conception',
  title: 'Structuration envisagée',
  disclaimer: 'Aucune donnée médicale réelle ni statistique terrain chiffrée n’est revendiquée à ce stade.',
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
    chapter: '01 · Titre — Terrain Plus',
    title: 'Le sport continue. Le parcours de santé aussi.',
    lead: 'Terrain Plus — Ndeye Amy Kambaye (Communication et marketing) et Mouhamadou Al Amin Ndiaye (Développeur web junior), Université Iba Der Thiam, Défis 2 — Sport, santé et performance.',
    highlights: [
      { label: 'Contexte', value: 'Sénégal · Basketball comme terrain prioritaire' },
      { label: 'Statut', value: 'Projet en conception — maquettes illustratives' },
      { label: 'Service', value: 'Aucun service lancé à ce stade' },
    ],
    footnote: 'Dossier de présentation destiné à un jury d’innovation.',
  },
  {
    id: 'probleme',
    chapter: '02 · Problème et besoin identifié',
    title: 'Entre deux étapes du suivi, les repères peuvent se perdre.',
    lead: 'Hypothèses de conception à confronter aux entretiens, observations, questionnaires et tests avec des sportifs et professionnels au Sénégal.',
    highlights: [
      { label: 'Supports', value: 'Documents parfois répartis entre téléphone et papier' },
      { label: 'Continuité', value: 'Consignes parfois difficiles à retrouver' },
      { label: 'Méthode', value: 'Besoins à documenter avant toute affirmation' },
    ],
    footnote: 'Aucune statistique ni aucun témoignage inventé.',
  },
  {
    id: 'solution-demo',
    chapter: '03 & 06 · Solution & Prototype',
    title: 'Relier les étapes, sous le contrôle du sportif.',
    lead: 'Le sportif pourrait retrouver ses étapes, organiser ses documents et donner un consentement explicite pièce par pièce avant tout partage.',
    highlights: [
      { label: 'Maquette', value: 'Démonstration de concept interactive en 4 étapes' },
      { label: 'Personnage fictif', value: 'Parcours illustré avec Cheikh (zéro donnée réelle)' },
      { label: 'Garde-fou', value: 'Ne remplace pas les soignants ; zéro diagnostic' },
    ],
    footnote: 'Exemple de parcours — maquette.',
  },
  {
    id: 'marche-modele',
    chapter: '04, 05 & 07 · Marché, Modèle & Concurrence',
    title: 'Un périmètre précis et des hypothèses économiques à tester.',
    lead: 'Distinguer utilisateurs, bénéficiaires et éventuels payeurs, tout en vérifiant les coûts, les prix acceptables et les alternatives existantes.',
    highlights: [
      { label: 'Taille de marché', value: 'Estimation à construire après validation des cibles' },
      { label: 'Offre commerciale', value: 'Aucune offre ni tarification fixée à ce stade' },
      { label: 'Concurrence', value: 'Analyse concurrentielle en cours' },
    ],
    footnote: 'Séparation claire entre confirmé, hypothèse et à valider.',
  },
  {
    id: 'impact-equipe-besoins',
    chapter: '08, 09 & 10 · Impact, Équipe & Besoins',
    title: 'Avancer par étapes sur 12 mois, en validant chaque hypothèse.',
    lead: 'Impact visé sur 5 dimensions, prévision de travail en 6 paliers (Mois 1–12) et pistes de soutien recherchées.',
    highlights: [
      { label: 'Binôme', value: 'Ndeye Amy Kambaye & Mouhamadou Al Amin Ndiaye' },
      { label: 'Feuille de route', value: 'Prévision de travail sur 12 mois (à ajuster)' },
      { label: 'Besoins', value: 'Accompagnement, expertise, entretiens et partenaires' },
    ],
    footnote: 'Merci au jury pour ses retours.',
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
export const SEED_FUNDING_TOTAL_FCFA = 0;
export const SEED_FUNDING_BREAKDOWN: FundingAllocation[] = [];
const EMPTY_HORIZON: VisionHorizon = {
  shortYear: 'Phase',
  yearLabel: 'Phase',
  horizonSub: 'En conception',
  activeAthletes: 0,
  verifiedDoctors: 0,
  partnerStructures: 0,
  annualConsultations: 0,
  consultsPerDoctorMonth: 0,
  medianWaitHours: '-',
  studentSharePercent: 0,
  avgTicketFcfa: 0,
  grossVolumeFcfa: 0,
  platformRevenueFcfa: 0,
  doctorPayoutFcfa: 0,
};
export const VISION_SCENARIOS: Record<VisionScenarioKey, VisionScenario> = {
  prudent: {
    key: 'prudent',
    label: 'Maquette',
    subtitle: 'Projet en conception',
    assumptions: 'Aucun chiffre projeté.',
    seedFundingNeededFcfa: 0,
    breakevenNote: 'Projet en conception',
    horizons: [EMPTY_HORIZON, EMPTY_HORIZON, EMPTY_HORIZON],
  },
  reference: {
    key: 'reference',
    label: 'Maquette',
    subtitle: 'Projet en conception',
    assumptions: 'Aucun chiffre projeté.',
    seedFundingNeededFcfa: 0,
    breakevenNote: 'Projet en conception',
    horizons: [EMPTY_HORIZON, EMPTY_HORIZON, EMPTY_HORIZON],
  },
  ambitieux: {
    key: 'ambitieux',
    label: 'Maquette',
    subtitle: 'Projet en conception',
    assumptions: 'Aucun chiffre projeté.',
    seedFundingNeededFcfa: 0,
    breakevenNote: 'Projet en conception',
    horizons: [EMPTY_HORIZON, EMPTY_HORIZON, EMPTY_HORIZON],
  },
};
