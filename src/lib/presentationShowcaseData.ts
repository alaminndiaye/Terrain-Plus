export interface JuryProblemItem {
  index: string;
  title: string;
  description: string;
}

export interface JurySolutionFeature {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  conditionalDescription: string;
  mockupPreviewTitle: string;
  mockupItems: string[];
}

export interface UsageScenarioPhase {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  caption: string;
}

export interface UsageMockDocument {
  id: string;
  title: string;
  origin: string;
  dateLabel: string;
  note: string;
}

export interface UsageScenarioPreset {
  id: 'genou' | 'cheville';
  label: string;
  contextLine: string;
  consultationGoal: string;
  documents: UsageMockDocument[];
  defaultSelectedIds: string[];
}

export interface JuryValueItem {
  index: string;
  title: string;
  description: string;
}

export interface JuryNextStep {
  index: string;
  title: string;
  description: string;
}

export const JURY_PROBLEM_ITEMS: JuryProblemItem[] = [
  {
    index: '01',
    title: 'Des documents dispersés entre téléphone et papier',
    description:
      'Selon les situations, une ordonnance papier, une photo d’examen ou un message échangé après une séance se retrouvent éparpillés sur plusieurs supports.',
  },
  {
    index: '02',
    title: 'Des consignes parfois difficiles à retrouver',
    description:
      'Quelques jours ou semaines après un échange avec un soignant, il peut devenir difficile de retrouver exactement les précautions ou repères recommandés.',
  },
  {
    index: '03',
    title: 'Le besoin de réexpliquer son parcours',
    description:
      'Lorsqu’un sportif consulte un nouvel interlocuteur, il doit souvent retracer de mémoire ses douleurs passées, ses examens déjà faits et ses tentatives de reprise.',
  },
  {
    index: '04',
    title: 'Une hésitation sur les professionnels ou les pièces utiles',
    description:
      'Tous les sportifs ne vivent pas la même situation, mais beaucoup s’interrogent sur le bon professionnel à contacter ou sur les documents réellement nécessaires à transmettre.',
  },
];

export const JURY_SOLUTION_FEATURES: JurySolutionFeature[] = [
  {
    id: 'pro',
    index: '01',
    shortLabel: 'Professionnel',
    title: 'Rechercher un professionnel et consulter son profil',
    conditionalDescription:
      'La plateforme pourrait proposer un espace clair permettant au sportif de consulter le profil, la spécialité et les modalités d’échange d’un professionnel de santé avant de le contacter.',
    mockupPreviewTitle: 'Profil praticien (piste explorée)',
    mockupItems: [
      'Spécialité et domaine d’accompagnement',
      'Lieu d’exercice ou modalité d’échange possible',
      'Repères pratiques avant la prise de contact',
    ],
  },
  {
    id: 'suivi',
    index: '02',
    shortLabel: 'Étapes convenues',
    title: 'Retrouver les étapes convenues du suivi',
    conditionalDescription:
      'Le concept viserait à rassembler au même endroit les repères notés avec les soignants afin que le sportif puisse relire tranquillement les étapes convenues entre deux rendez-vous.',
    mockupPreviewTitle: 'Repères de suivi (piste explorée)',
    mockupItems: [
      'Date du dernier échange avec un soignant',
      'Consignes de prudence notées pour mémoire',
      'Prochaine étape envisagée lors de la consultation',
    ],
  },
  {
    id: 'documents',
    index: '03',
    shortLabel: 'Documents',
    title: 'Organiser certains documents de parcours',
    conditionalDescription:
      'Le sportif pourrait regrouper volontairement quelques pièces importantes (comptes rendus, bilans, notes personnelles) sans devoir fouiller ses messages ou classeurs papier.',
    mockupPreviewTitle: 'Classement personnel (piste explorée)',
    mockupItems: [
      'Dossier centralisé sous le contrôle du sportif',
      'Intitulé clair et date de chaque pièce ajoutée',
      'Aucune transmission automatique vers l’extérieur',
    ],
  },
  {
    id: 'consentement',
    index: '04',
    shortLabel: 'Partage choisi',
    title: 'Choisir soi-même les documents et autoriser explicitement le partage',
    conditionalDescription:
      'Avant un rendez-vous, le sportif sélectionnerait un par un les documents qu’il souhaite montrer, puis confirmerait explicitement son accord pour ce partage ciblé.',
    mockupPreviewTitle: 'Autorisation explicite (piste explorée)',
    mockupItems: [
      'Sélection manuelle document par document',
      'Case d’accord explicite requise avant tout envoi',
      'Possibilité d’arrêter ou modifier le choix à tout moment',
    ],
  },
];

export const USAGE_SCENARIO_PHASES: UsageScenarioPhase[] = [
  {
    id: 'terrain',
    stepNumber: '01',
    title: 'Sur le terrain — apparition d’une gêne',
    summary:
      'En contexte basketball au Sénégal (club ou terrain universitaire), un joueur ressent une douleur persistante après plusieurs séances et décide de demander un avis médical.',
    caption: 'Début du parcours entre pratique sportive et premier recours aux soins.',
  },
  {
    id: 'dispersion',
    stepNumber: '02',
    title: 'Morcellement des pièces entre deux avis',
    summary:
      'Une note papier de première consultation, un compte rendu d’imagerie reçu sur téléphone et des consignes orales de repos se retrouvent sur des supports séparés.',
    caption: 'Difficulté fréquente pour garder une vision continue du suivi.',
  },
  {
    id: 'preparation',
    stepNumber: '03',
    title: 'Préparation volontaire avant le rendez-vous',
    summary:
      'Le concept permettrait au sportif de regrouper les repères utiles dans un seul espace personnel avant de rencontrer un kinésithérapeute ou un médecin du sport.',
    caption: 'Gain de clarté pour le sportif sans automatisation médicale.',
  },
  {
    id: 'consentement',
    stepNumber: '04',
    title: 'Sélection manuelle et partage consenti (maquette)',
    summary:
      'La maquette ci-contre montre comment le sportif choisirait pièce par pièce ce qu’il souhaite transmettre, puis validerait un consentement explicite avant tout partage.',
    caption: 'Parcours illustratif — aucune décision ni autorisation de reprise.',
  },
];

export const USAGE_SCENARIO_PRESETS: UsageScenarioPreset[] = [
  {
    id: 'genou',
    label: 'Cas A · Gêne au genou',
    contextLine: 'Exemple illustratif · Basketball (Sénégal) · Préparation d’un second avis',
    consultationGoal: 'Préparer un rendez-vous de suivi après un premier examen d’imagerie.',
    defaultSelectedIds: ['genou-consult', 'genou-imagerie'],
    documents: [
      {
        id: 'genou-consult',
        title: 'Note de première consultation',
        origin: 'Feuille papier numérisée',
        dateLabel: 'Étape 1',
        note: 'Contexte de la douleur après appui et premiers repères notés avec le soignant.',
      },
      {
        id: 'genou-imagerie',
        title: 'Compte rendu d’examen complémentaire',
        origin: 'Fichier reçu sur téléphone',
        dateLabel: 'Étape 2',
        note: 'Document utile pour éviter de refaire ou de résumer l’examen de mémoire.',
      },
      {
        id: 'genou-consignes',
        title: 'Consignes de prudence et repos notées',
        origin: 'Mémo personnel de suivi',
        dateLabel: 'Étape 3',
        note: 'Rappel des précautions convenues en attendant la prochaine évaluation médicale.',
      },
    ],
  },
  {
    id: 'cheville',
    label: 'Cas B · Entorse de cheville',
    contextLine: 'Exemple illustratif · Basketball (Sénégal) · Coordination médecin / kiné',
    consultationGoal: 'Transmettre uniquement les pièces utiles avant une séance de rééducation.',
    defaultSelectedIds: ['cheville-bilan', 'cheville-consignes'],
    documents: [
      {
        id: 'cheville-bilan',
        title: 'Fiche de bilan initial',
        origin: 'Compte rendu remis après consultation',
        dateLabel: 'Étape 1',
        note: 'Date du traumatisme en entraînement et observations cliniques de départ.',
      },
      {
        id: 'cheville-consignes',
        title: 'Étapes convenues avec le soignant',
        origin: 'Repères de suivi enregistrés',
        dateLabel: 'Étape 2',
        note: 'Précautions de charge et délais d’évaluation envisagés lors du rendez-vous.',
      },
      {
        id: 'cheville-notes',
        title: 'Journal personnel de ressenti',
        origin: 'Notes privées du sportif',
        dateLabel: 'Facultatif',
        note: 'Ressenti après marche ou exercices légers — partagé uniquement si souhaité.',
      },
    ],
  },
];

export const JURY_VALUES: JuryValueItem[] = [
  {
    index: '01',
    title: 'Maîtrise du parcours par le sportif',
    description:
      'Le sportif reste libre d’organiser ses informations, de choisir ce qu’il conserve et de décider comment il prépare ses rendez-vous.',
  },
  {
    index: '02',
    title: 'Consentement explicite',
    description:
      'Aucun document n’est partagé par défaut : chaque transmission repose sur une sélection manuelle et un accord clair de la personne.',
  },
  {
    index: '03',
    title: 'Respect de la vie privée',
    description:
      'Le projet est pensé dès l’origine pour limiter les données recueillies au strict nécessaire et protéger la confidentialité des échanges.',
  },
  {
    index: '04',
    title: 'Complémentarité avec les professionnels de santé',
    description:
      'L’outil cherche à faciliter la préparation et la continuité des rendez-vous, au service de la relation humaine avec les soignants.',
  },
  {
    index: '05',
    title: 'Écoute des personnes concernées au Sénégal',
    description:
      'Les choix d’ergonomie et de contenu doivent être confrontés directement aux réalités des pratiquants de basketball et des soignants au Sénégal.',
  },
  {
    index: '06',
    title: 'Clarté sur les limites du projet',
    description:
      'Dire honnêtement ce que le concept peut apporter et ce qu’il ne fera jamais fait partie intégrante de la démarche de confiance.',
  },
];

export const JURY_NEXT_STEPS: JuryNextStep[] = [
  {
    index: '01',
    title: 'Écouter les sportifs et les professionnels',
    description:
      'Mener des entretiens de terrain au Sénégal, en priorité autour du basketball, pour recueillir le vécu réel des joueurs et des soignants.',
  },
  {
    index: '02',
    title: 'Préciser les besoins prioritaires',
    description:
      'Distinguer ce qui aide concrètement au quotidien de ce qui alourdirait inutilement le parcours.',
  },
  {
    index: '03',
    title: 'Tester les maquettes',
    description:
      'Présenter ces écrans illustratifs à des utilisateurs potentiels pour vérifier la compréhension du consentement et de la navigation.',
  },
  {
    index: '04',
    title: 'Améliorer le concept',
    description:
      'Ajuster les parcours, le vocabulaire et les fonctionnalités envisagées à partir des retours recueillis avant tout développement complet.',
  },
];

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
    id: 'presentation',
    chapter: '01 · Présentation',
    title: 'Le sport continue. Le parcours de santé aussi.',
    lead: 'Un projet numérique en conception visant à aider les sportifs au Sénégal — avec le basketball comme terrain prioritaire — à mieux relier les étapes de leur suivi.',
    highlights: [
      { label: 'Statut du projet', value: 'Concept en cours de conception et d’étude' },
      { label: 'Premier contexte', value: 'Sénégal · terrain prioritaire : basketball' },
      { label: 'Nature des écrans', value: 'Maquettes illustratives pour présentation' },
    ],
    footnote: 'Aucune fonctionnalité ni aucun partenaire n’est présenté comme déjà lancé.',
  },
  {
    id: 'probleme',
    chapter: '02 · Le problème',
    title: 'Des informations souvent difficiles à rassembler d’une étape à l’autre',
    lead: 'Sans prétendre que tous les sportifs vivent la même chose, plusieurs freins apparaissent régulièrement entre deux consultations.',
    highlights: [
      { label: 'Dispersion', value: 'Documents répartis entre téléphone et papier' },
      { label: 'Mémoire', value: 'Consignes dures à retrouver et parcours à réexpliquer' },
      { label: 'Orientation', value: 'Hésitation sur les pros à contacter ou les pièces à transmettre' },
    ],
    footnote: 'Constat de départ à approfondir avec les personnes concernées.',
  },
  {
    id: 'solution',
    chapter: '03 · La solution envisagée',
    title: 'Un espace simple pour organiser et consentir au partage',
    lead: 'Le concept pourrait aider le sportif à mieux relier ses informations sans jamais lui retirer le contrôle de ses choix.',
    highlights: [
      { label: 'Repères', value: 'Consulter un profil pro et retrouver les étapes convenues' },
      { label: 'Organisation', value: 'Classer certains documents personnels au même endroit' },
      { label: 'Consentement', value: 'Choisir les pièces à partager et autoriser explicitement' },
    ],
    footnote: 'Exemple de parcours — maquette en cours de réflexion.',
  },
  {
    id: 'cas-usage',
    chapter: '04 · Cas d’usage terrain',
    title: 'Du terrain de basketball à la préparation de consultation',
    lead: 'Une mise en situation illustrative montre comment un sportif au Sénégal pourrait regrouper ses pièces après une gêne et autoriser explicitement le partage avant un rendez-vous.',
    highlights: [
      { label: 'Terrain', value: 'Suivi continu entre entraînement, examen et consultation' },
      { label: 'Maquette', value: 'Sélection manuelle des documents + accord explicite' },
      { label: 'Prudence', value: 'Aucune décision ni autorisation médicale de reprise' },
    ],
    footnote: 'Parcours illustratif — projet en conception.',
  },
  {
    id: 'valeurs-limites',
    chapter: '05 · Valeurs et limites',
    title: 'La plateforme ne remplace pas les soignants.',
    lead: 'Elle vise à aider à relier le parcours du sportif, dans le respect strict de sa maîtrise, de sa vie privée et de son consentement explicite.',
    highlights: [
      { label: 'Autonomie', value: 'Maîtrise du parcours et respect de la vie privée' },
      { label: 'Éthique', value: 'Complémentarité avec les soignants et écoute terrain' },
      { label: 'Honnêteté', value: 'Écrans en maquette, service non encore lancé' },
    ],
    footnote: 'La clarté sur les limites est au cœur de la démarche.',
  },
  {
    id: 'prochaines-etapes',
    chapter: '06 · Prochaines étapes & Conclusion',
    title: 'Le sport continue. Le parcours de santé aussi.',
    lead: 'Prochaines étapes envisagées : écouter les sportifs et les professionnels, préciser les besoins prioritaires, tester ces maquettes et améliorer le concept.',
    highlights: [
      { label: 'Terrain', value: 'Écoute des basketteurs et soignants au Sénégal' },
      { label: 'Validation', value: 'Tests de compréhension sur les maquettes' },
      { label: 'Jury', value: 'Échanger autour du projet et recueillir vos avis' },
    ],
    footnote: 'Merci pour votre attention — échange ouvert avec le jury.',
  },
];

/* Legacy exports preserved so standalone unused VisionPredictionCharts remains type-safe without modifying unrelated modules */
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
export const VISION_SCENARIOS: Record<VisionScenarioKey, VisionScenario> = {
  prudent: {
    key: 'prudent',
    label: 'Maquette',
    subtitle: 'Projet en conception',
    assumptions: 'Aucun chiffre projeté.',
    seedFundingNeededFcfa: 0,
    breakevenNote: 'Projet en conception',
    horizons: [
      {
        shortYear: 'Étape 1',
        yearLabel: 'Étape 1',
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
      },
      {
        shortYear: 'Étape 2',
        yearLabel: 'Étape 2',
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
      },
      {
        shortYear: 'Étape 3',
        yearLabel: 'Étape 3',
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
      },
    ],
  },
  reference: {
    key: 'reference',
    label: 'Maquette',
    subtitle: 'Projet en conception',
    assumptions: 'Aucun chiffre projeté.',
    seedFundingNeededFcfa: 0,
    breakevenNote: 'Projet en conception',
    horizons: [
      {
        shortYear: 'Étape 1',
        yearLabel: 'Étape 1',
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
      },
      {
        shortYear: 'Étape 2',
        yearLabel: 'Étape 2',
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
      },
      {
        shortYear: 'Étape 3',
        yearLabel: 'Étape 3',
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
      },
    ],
  },
  ambitieux: {
    key: 'ambitieux',
    label: 'Maquette',
    subtitle: 'Projet en conception',
    assumptions: 'Aucun chiffre projeté.',
    seedFundingNeededFcfa: 0,
    breakevenNote: 'Projet en conception',
    horizons: [
      {
        shortYear: 'Étape 1',
        yearLabel: 'Étape 1',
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
      },
      {
        shortYear: 'Étape 2',
        yearLabel: 'Étape 2',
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
      },
      {
        shortYear: 'Étape 3',
        yearLabel: 'Étape 3',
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
      },
    ],
  },
};
