window.MARKET = {
  asOf: "décembre 2026",
  city: {
    name: "Lille",
    priceM2: 3809,
    rentM2: 19,
    source: "Figaro Immobilier, appartement, estimations au 1er novembre 2026"
  },
  loan: {
    rate: 4.05,
    insurance: 0.34,
    years: 20,
    note: "Repère de travail : taux moyen du marché vers 3,95 % sur 20 ans en décembre 2026, avec une prime souvent observée sur l’investissement locatif. Ce n’est pas une offre de prêt."
  },
  notaryOld: 0.075,
  notaryNew: 0.025,
  links: {
    rentCap: "https://encadrement-loyers.lille.fr/",
    rentCapOfficial: "https://www.service-public.gouv.fr/particuliers/vosdroits/R64882",
    permit: "https://demarches.mesdemarches.lillemetropole.fr/habitat/permis-de-louer/",
    dpe: "https://www.service-public.gouv.fr/particuliers/actualites/A17975"
  }
};

window.PROFILES = [
  { id: "all", label: "Tous les profils" },
  { id: "etudiants", label: "Étudiants" },
  { id: "actifs", label: "Jeunes actifs" },
  { id: "familles", label: "Familles" },
  { id: "budget", label: "Budget serré" }
];

window.NEIGHBORHOODS = [
  {
    id: "vieux-lille",
    name: "Vieux-Lille",
    commune: "Lille",
    priceM2: 4604,
    rentM2: 21,
    priceKind: "médiane quartier",
    profiles: ["actifs", "familles"],
    blurb: "Secteur cher, demande large, revente en général plus facile. Le rendement y est souvent plus serré.",
    watch: "Vérifier le loyer plafond à l’adresse : le marché affiché n’est pas le plafond du bail."
  },
  {
    id: "centre",
    name: "Centre",
    commune: "Lille",
    priceM2: 4247,
    rentM2: 21,
    priceKind: "médiane quartier",
    profiles: ["actifs", "etudiants"],
    blurb: "Proche des gares et du centre. Bonne liquidité, loyers élevés, prix d’achat déjà haut.",
    watch: "Les petites surfaces se louent cher au m², mais le prix d’achat suit."
  },
  {
    id: "saint-maurice",
    name: "Saint-Maurice Pellevoisin",
    commune: "Lille",
    priceM2: 3898,
    rentM2: 19,
    priceKind: "médiane quartier",
    profiles: ["familles", "actifs"],
    blurb: "Quartier plus résidentiel, utile pour un T3 ou une colocation familiale.",
    watch: "Regarder l’état de la copropriété et la taxe foncière avant l’offre."
  },
  {
    id: "vauban",
    name: "Vauban-Esquermes",
    commune: "Lille",
    priceM2: 3826,
    rentM2: 21,
    priceKind: "médiane quartier",
    profiles: ["etudiants", "actifs"],
    blurb: "Forte demande étudiante, surtout sur les studios et les T2.",
    watch: "La rotation des locataires peut être plus forte. Prévoir la vacance et l’état des lieux."
  },
  {
    id: "wazemmes",
    name: "Wazemmes",
    commune: "Lille",
    priceM2: 3812,
    rentM2: 20,
    priceKind: "médiane quartier",
    profiles: ["etudiants", "actifs", "budget"],
    blurb: "Quartier vivant, en transformation. Intéressant si le bien et la rue tiennent la visite.",
    watch: "L’écart entre deux rues peut être grand. Visiter à plusieurs moments."
  },
  {
    id: "hellemmes-centre",
    name: "Hellemmes-Centre",
    commune: "Hellemmes",
    priceM2: 3728,
    rentM2: 20,
    priceKind: "médiane quartier",
    profiles: ["familles", "actifs"],
    blurb: "Commune associée, même encadrement des loyers que Lille.",
    watch: "Confirmer l’adresse exacte pour le loyer de référence et le permis de louer."
  },
  {
    id: "fives",
    name: "Fives",
    commune: "Lille",
    priceM2: 2748,
    rentM2: 19,
    priceKind: "médiane appartement",
    profiles: ["budget", "etudiants", "actifs"],
    blurb: "Prix d’entrée plus bas que le centre, avec une demande de jeunes actifs et d’étudiants.",
    watch: "Le parc ancien demande souvent des travaux, y compris sur le DPE."
  },
  {
    id: "moulins",
    name: "Moulins",
    commune: "Lille",
    priceM2: 3244,
    rentM2: 19,
    priceKind: "médiane quartier",
    profiles: ["etudiants", "budget"],
    blurb: "Plus accessible que le centre, avec une demande locative encore soutenue.",
    watch: "Contrôler l’immeuble, les charges et le DPE avant de se fier au prix au m²."
  },
  {
    id: "bois-blancs",
    name: "Bois-Blancs",
    commune: "Lille",
    priceM2: 3187,
    rentM2: 17,
    priceKind: "médiane quartier",
    profiles: ["actifs"],
    blurb: "Côté ouest, proche d’Euratechnologies. Plutôt un public de jeunes actifs.",
    watch: "Le loyer médian est plus bas que dans le centre : ne pas surévaluer le loyer."
  },
  {
    id: "mitterie",
    name: "Mitterie",
    commune: "Lomme",
    priceM2: 3034,
    rentM2: 16,
    priceKind: "médiane quartier",
    profiles: ["familles", "budget"],
    blurb: "Lomme, commune associée. Loyers plus calmes, ticket d’entrée plus bas.",
    watch: "L’encadrement s’applique aussi à Lomme. Vérifier le secteur."
  },
  {
    id: "caulier",
    name: "Caulier",
    commune: "Lille",
    priceM2: 2948,
    rentM2: 19,
    priceKind: "médiane quartier",
    profiles: ["budget", "actifs"],
    blurb: "Prix au m² plus bas, loyer médian encore proche de 19 €. Le rendement brut peut mieux sortir.",
    watch: "Un bon ratio ne remplace pas la visite : bruit, cage d’escalier, travaux votés."
  },
  {
    id: "lille-sud",
    name: "Lille-Sud",
    commune: "Lille",
    priceM2: 2941,
    rentM2: 17,
    priceKind: "médiane quartier",
    profiles: ["budget"],
    blurb: "Ticket d’entrée bas. Le projet tient surtout à l’état du bien et à la relocation.",
    watch: "Prévoir une marge travaux et une vacance un peu plus prudente."
  },
  {
    id: "lomme-marais",
    name: "Lomme-Le Marais",
    commune: "Lomme",
    priceM2: 2924,
    rentM2: 15,
    priceKind: "médiane quartier",
    profiles: ["familles", "budget"],
    blurb: "Loyers médians plus bas. Plutôt un projet de confort locatif que de loyer élevé.",
    watch: "Comparer le loyer possible avec le plafond, pas seulement avec le prix d’achat."
  },
  {
    id: "faubourg-bethune",
    name: "Faubourg de Béthune",
    commune: "Lille",
    priceM2: 2872,
    rentM2: 19,
    priceKind: "médiane quartier",
    profiles: ["budget", "etudiants"],
    blurb: "Prix plus bas, loyer médian encore autour de 19 €/m² selon Figaro.",
    watch: "Les sources de prix divergent selon le découpage. Recouper avec l’annonce et DVF."
  },
  {
    id: "hellemmes-sarts",
    name: "Hellemmes-Les Sarts",
    commune: "Hellemmes",
    priceM2: 2810,
    rentM2: 21,
    priceKind: "médiane quartier",
    profiles: ["budget", "familles"],
    blurb: "Le loyer médian affiché est élevé par rapport au prix. À confirmer rue par rue.",
    watch: "Un loyer médian élevé ne garantit pas le loyer de ton bien."
  },
  {
    id: "mont-de-terre",
    name: "Épine Mont de Terre",
    commune: "Hellemmes",
    priceM2: 2736,
    rentM2: 18,
    priceKind: "médiane quartier",
    profiles: ["budget"],
    blurb: "Parmi les prix les plus bas du relevé Figaro, avec un loyer médian encore correct.",
    watch: "Regarder les transports, l’état du bâti et la demande réelle avant l’offre."
  },
  {
    id: "mont-a-camp",
    name: "Mont-à-Camp",
    commune: "Lomme",
    priceM2: 2692,
    rentM2: 16,
    priceKind: "médiane quartier",
    profiles: ["budget", "familles"],
    blurb: "Prix d’entrée bas à Lomme. Utile pour un premier calcul de budget.",
    watch: "Le loyer médian reste modéré : le cash-flow dépendra surtout du financement."
  },
  {
    id: "bourg",
    name: "Bourg-Délivrance",
    commune: "Lille",
    priceM2: 3260,
    rentM2: 15,
    priceKind: "médiane quartier",
    profiles: ["familles"],
    blurb: "Loyer médian plus bas que beaucoup d’autres quartiers du relevé.",
    watch: "Un prix correct ne suffit pas si le loyer possible reste bas."
  }
];

window.STARTERS = [
  {
    id: "studio-vauban",
    name: "Studio étudiant",
    neighborhoodId: "vauban",
    surface: 22,
    rooms: 1,
    furnished: true,
    blurb: "Petite surface, loyer au m² plus élevé, rotation plus forte."
  },
  {
    id: "t2-fives",
    name: "T2 à Fives",
    neighborhoodId: "fives",
    surface: 40,
    rooms: 2,
    furnished: false,
    blurb: "Ticket d’entrée plus bas, à regarder avec les travaux et le DPE."
  },
  {
    id: "t2-wazemmes",
    name: "T2 à Wazemmes",
    neighborhoodId: "wazemmes",
    surface: 42,
    rooms: 2,
    furnished: false,
    blurb: "Quartier demandé. La rue et l’immeuble comptent autant que le m²."
  },
  {
    id: "t3-saint-maurice",
    name: "T3 Saint-Maurice",
    neighborhoodId: "saint-maurice",
    surface: 62,
    rooms: 3,
    furnished: false,
    blurb: "Surface plus grande, loyer au m² plus bas, public plus stable."
  }
];

window.CHECKLIST = [
  {
    id: "cadrage",
    label: "Cadrage",
    items: [
      { id: "budget", text: "Fixer le budget total : prix, notaire, travaux, meubles, apport." },
      { id: "banque", text: "Demander une première lecture bancaire, avec le loyer retenu à 70 %." },
      { id: "objectif", text: "Choisir le but du projet : cash-flow, patrimoine, ou les deux." }
    ]
  },
  {
    id: "visite",
    label: "Visite",
    items: [
      { id: "dpe", text: "Lire le DPE : classe, date, et travaux déjà chiffrés." },
      { id: "copro", text: "Demander les charges, le fonds travaux et les PV d’assemblée générale." },
      { id: "taxe", text: "Demander le montant de la taxe foncière." },
      { id: "loyer-cap", text: "Vérifier le loyer de référence majoré à l’adresse exacte." },
      { id: "rue", text: "Revoir la rue, le bruit et l’immeuble, pas seulement l’appartement." }
    ]
  },
  {
    id: "offre",
    label: "Offre et financement",
    items: [
      { id: "offre", text: "Écrire une offre avec le prix, le financement et les conditions." },
      { id: "pret", text: "Comparer taux, assurance, garantie et durée, pas seulement la mensualité." },
      { id: "travaux", text: "Chiffrer les travaux avant le compromis, surtout si le DPE est F ou G." }
    ]
  },
  {
    id: "signature",
    label: "Avant l’acte",
    items: [
      { id: "compromis", text: "Relire le compromis : diagnostics, servitudes, délai de prêt." },
      { id: "diagnostics", text: "Contrôler le dossier de diagnostics techniques." },
      { id: "assurance", text: "Prévoir l’assurance propriétaire non occupant." }
    ]
  },
  {
    id: "location",
    label: "Mise en location",
    items: [
      { id: "bail", text: "Préparer le bail, l’état des lieux et le dépôt de garantie." },
      { id: "plafond", text: "Mettre le loyer de référence et le loyer majoré dans le bail." },
      { id: "dml", text: "Vérifier si une déclaration de mise en location est due à Lille." },
      { id: "meuble", text: "Si le bien est meublé, vérifier la liste légale du mobilier." }
    ]
  }
];
