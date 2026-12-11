export interface DeckBullet {
  label: string;
  text: string;
}

export interface DeckSectionItem {
  number: string;
  id: string;
  title: string;
  mainIdea: string;
  items: [DeckBullet, DeckBullet, DeckBullet] | DeckBullet[];
}

export const CUBE_HEADER_NAV = [
  { id: 'titre', label: 'Titre' },
  { id: 'pain', label: 'PAIN' },
  { id: 'tap', label: 'TAP' },
  { id: 'base', label: 'BASE' },
  { id: 'modele-economique', label: 'Modèle' },
  { id: 'parcours-prototyper', label: 'Parcours' },
  { id: 'benchmark', label: 'Benchmark' },
  { id: 'impact', label: 'Impact' },
  { id: 'simple', label: 'SIMPLE' },
  { id: 'besoins-jury', label: 'Jury' },
] as const;

export const CUBE_HERO_SECTION = {
  number: '01',
  id: 'titre',
  projectBanner: 'Plateforme de santé sportive au Sénégal',
  title: 'Continuité sport-santé',
  subtitle: 'Le parcours du sportif sénégalais, du soin à la reprise',
  mention: 'Hackathon CUBE 2026 — projet en conception',
  mainIdea: 'Projet en phase de conception, centré d’abord sur le basketball au Sénégal.',
  ctaLabel: 'Parler d’un pilote',
} as const;

export const CUBE_PAIN_SECTION: DeckSectionItem = {
  number: '02',
  id: 'pain',
  title: 'PAIN',
  mainIdea:
    'Problème : le parcours peut être morcelé entre recherche d’un professionnel, rendez-vous, documents et suivi.',
  items: [
    {
      label: 'Audience',
      text: 'Sportifs, d’abord basketteurs au Sénégal.',
    },
    {
      label: 'Impact attendu',
      text: 'Rendre le suivi plus continu.',
    },
    {
      label: 'Nécessité',
      text: 'Vérifier ce besoin auprès des acteurs du terrain.',
    },
  ],
};

export const CUBE_TAP_SECTION: DeckSectionItem = {
  number: '03',
  id: 'tap',
  title: 'TAP',
  mainIdea:
    'Relier les étapes clés du parcours sans jamais remplacer le jugement du professionnel ni forcer le partage.',
  items: [
    {
      label: 'Traiter',
      text: 'Relier professionnel vérifié, rendez-vous, dossier partagé avec l’accord du sportif et suivi.',
    },
    {
      label: 'Atténuer',
      text: 'Respecter le choix du sportif, la confidentialité et le rôle du professionnel.',
    },
    {
      label: 'Projeter',
      text: 'Entretiens, prototype restreint, puis pilote encadré.',
    },
  ],
};

export const CUBE_BASE_SECTION: DeckSectionItem = {
  number: '04',
  id: 'base',
  title: 'BASE',
  mainIdea: 'Big Picture : un parcours sport-santé pensé au Sénégal.',
  items: [
    {
      label: 'Audience',
      text: 'Sportifs, médecins, kinés, clubs et académies.',
    },
    {
      label: 'Shift',
      text: 'Passer d’étapes séparées à un suivi relié et choisi.',
    },
    {
      label: 'Evidence',
      text: 'Benchmark documentaire de 11 solutions ; le positionnement intégré reste à confirmer.',
    },
  ],
};

export const CUBE_MODEL_SECTION: DeckSectionItem = {
  number: '05',
  id: 'modele-economique',
  title: 'MODÈLE ÉCONOMIQUE',
  mainIdea:
    'Des hypothèses de viabilité à tester sur le terrain, sans afficher aucun prix non validé à ce stade.',
  items: [
    {
      label: 'Revenus à tester',
      text: 'Abonnements logiciels pour les professionnels et licences pour clubs ou académies.',
    },
    {
      label: 'Accès sportif',
      text: 'L’accès essentiel pour le sportif pourrait être gratuit au départ.',
    },
    {
      label: 'Cadre des frais',
      text: 'Les frais sur réservation ou consultation restent conditionnels à une validation juridique et déontologique.',
    },
  ],
};

export const CUBE_PROTOTYPE_JOURNEY = {
  number: '06',
  id: 'parcours-prototyper',
  title: 'PARCOURS À PROTOTYPER',
  mainIdea:
    'Parcours envisagé en phase de conception — il ne s’agit pas d’un service déjà lancé ni d’un outil de diagnostic.',
  steps: [
    { step: '01', label: 'Rechercher un professionnel vérifié' },
    { step: '02', label: 'Réserver' },
    { step: '03', label: 'Consulter' },
    { step: '04', label: 'Partager son dossier avec son accord' },
    { step: '05', label: 'Suivre la reprise' },
  ],
  items: [
    {
      label: 'Avant la séance',
      text: 'Rechercher un professionnel vérifié et réserver un créneau.',
    },
    {
      label: 'Pendant l’échange',
      text: 'Consulter puis partager son dossier uniquement avec son accord.',
    },
    {
      label: 'Après le soin',
      text: 'Suivre les étapes de reprise convenues, sans aucun diagnostic automatisé.',
    },
  ],
} as const;

export const CUBE_BENCHMARK_SECTION: DeckSectionItem = {
  number: '07',
  id: 'benchmark',
  title: 'BENCHMARK',
  mainIdea:
    'Différenciation envisagée : relier les étapes pour le basketball sénégalais, sans prétendre être unique ou sans concurrent.',
  items: [
    {
      label: 'Télésanté et rendez-vous',
      text: 'Solutions centrées sur la prise de rendez-vous et la consultation.',
    },
    {
      label: 'Rééducation',
      text: 'Applications dédiées au suivi d’exercices et à la récupération.',
    },
    {
      label: 'Suivi d’équipe et échanges professionnels',
      text: 'Outils de coordination utilisés par les staffs et praticiens.',
    },
  ],
};

export interface ImpactSimulationMetric {
  id: string;
  value: string;
  label: string;
}

export const CUBE_IMPACT_SECTION = {
  number: '08',
  id: 'impact',
  title: 'IMPACT',
  mainIdea:
    'L’impact visé est une attente et non un résultat acquis ; le projet ne promet ni de prévenir les blessures ni d’améliorer les résultats cliniques.',
  items: [
    {
      label: 'Accès et continuité',
      text: 'Accès à un professionnel et suivis terminés.',
    },
    {
      label: 'Confiance et partage',
      text: 'Partages consentis et incidents de confidentialité.',
    },
    {
      label: 'Satisfaction',
      text: 'Satisfaction des sportifs et des professionnels.',
    },
  ],
  simulationBanner: 'Simulation — données fictives, aucun pilote réalisé',
  simulationFootnote:
    'Aperçu illustratif d’un futur tableau de bord : ces valeurs de démonstration ne représentent ni des utilisateurs réels, ni une adoption, ni un résultat clinique.',
  simulationMetrics: [
    { id: 'athletes', value: '24', label: 'sportifs' },
    { id: 'clinicians', value: '6', label: 'professionnels' },
    { id: 'requests', value: '15', label: 'demandes de rendez-vous' },
    { id: 'completed', value: '10 / 15 (67 %)', label: 'suivis terminés sur 15' },
    { id: 'satisfaction', value: '4,2/5', label: 'satisfaction simulée' },
  ] as ImpactSimulationMetric[],
} as const;

export const CUBE_SIMPLE_SECTION: DeckSectionItem = {
  number: '09',
  id: 'simple',
  title: 'SIMPLE',
  mainIdea:
    'Stratégie : basketball d’abord. Implémentation : entretiens, prototype, pilote, mesure.',
  items: [
    {
      label: 'Moyens et logistique',
      text: 'Produit, réseau professionnel, sécurité et support à mobiliser ; consentement, vérification et cadre à valider.',
    },
    {
      label: 'Personnes',
      text: 'Équipe et rôles à préciser.',
    },
    {
      label: 'Expansion',
      text: 'Autres équipes ou sports après validation.',
    },
  ],
};

export const CUBE_JURY_SECTION = {
  number: '10',
  id: 'besoins-jury',
  title: 'BESOINS DU JURY',
  mainIdea:
    'Un regard critique sur le pilote est sollicité ; le budget sera établi uniquement après devis.',
  items: [
    {
      label: 'Mises en relation',
      text: 'Joueurs, clubs, médecins et kinés pour les échanges de terrain.',
    },
    {
      label: 'Modèle économique',
      text: 'Appui pour tester les hypothèses économiques envisagées.',
    },
    {
      label: 'Conformité et données de santé',
      text: 'Orientations juridiques, consentement et protection des données.',
    },
  ],
  contactPlaceholder: 'Coordonnées à ajouter',
  closingInvite:
    'Les professionnels de santé, clubs et académies souhaitant partager un retour ou explorer un futur pilote sont invités à échanger avec l’équipe.',
} as const;
