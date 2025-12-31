// Configuration des sous-compétences par défaut

export interface SubSkill {
  id: string
  label: string
  description?: string
}

export interface SkillsConfig {
  intelligenceJeu: SubSkill[]
  manipulation: SubSkill[]
  duelOffensif: SubSkill[]
  defense: SubSkill[]
  etatEsprit: SubSkill[]
  superpouvoirs: string[]
  postes: {
    [key: string]: SubSkill[]
  }
}

export const DEFAULT_SKILLS_CONFIG: SkillsConfig = {
  intelligenceJeu: [
    {
      id: "jeuVert",
      label: "Efficacité du jeu en vert",
      description: "Garde le tempo-momentum/fait le bon choix/garde/passe",
    },
    {
      id: "jeuRouge",
      label: "Efficacité du jeu en rouge",
      description: "Respecte les organisations/recharge/passe de plus/reste debout",
    },
    {
      id: "lancementOff",
      label: "Lancement de jeu offensif",
      description: "Connaît/applique les positionnements et les déplacements de joueurs",
    },
    {
      id: "lancementDef",
      label: "Lancement de jeu défensif",
      description: "Connaît/applique les cibles et les déplacements sur les premiers et deuxièmes temps",
    },
    {
      id: "rapportForce",
      label: "Défense: rapport de force",
      description: "Identifie et adapte son comportement (SMASH / CONTROLE / MAYDAY)",
    },
  ],
  manipulation: [
    { id: "passeGauche", label: "Fluidité passes main gauche" },
    { id: "passeDroite", label: "Fluidité passes main droite" },
    { id: "offload", label: "Offload" },
  ],
  duelOffensif: [
    { id: "joueDuel", label: "Joue son duel", description: "Appuis forts, plonge dans l'espace" },
    { id: "gagneContacts", label: "Gagne les contacts", description: "Sort le train moteur" },
    { id: "joueDebout", label: "Joue debout" },
    { id: "attitudeSol", label: "Attitude au sol", description: "Carré i, v, est sur la hanche" },
    { id: "soutien", label: "Soutien blast/rade" },
  ],
  defense: [
    { id: "identifieRole", label: "Identifie vite son rôle", description: "-2-1 1 2 P Cox" },
    { id: "chop", label: "Fait tomber vite et vite debout", description: "CHOP" },
    {
      id: "plaqueurBas",
      label: "Plaqueur bas",
      description: "Gagne l'impact, engage l'épaule, le cou, travaille avec les jambes",
    },
    { id: "contest", label: "Contest utile", description: "Ballon/contre ruck ou replacement" },
    { id: "chasse", label: "Sur chasse", description: "Se répartit, se connecte" },
  ],
  etatEsprit: [
    { id: "volonteDominer", label: "Volonté de dominer son adversaire" },
    { id: "solidariteRespect", label: "Solidarité/Respect" },
    { id: "leadershipPositionnement", label: "Leadership/Positionnement efficace" },
    { id: "engagementDur", label: "Engagement/Dur au mal" },
    { id: "concentrationReconcentration", label: "Concentration/Reconcentration" },
    { id: "preparationCompetition", label: "Préparation à la compétition/gestion des émotions" },
  ],
  superpouvoirs: [
    "Hyperactif",
    "Playmaker (meneur de jeu)",
    "Duelliste",
    "Tryscorer",
    "Specialiste Breakdown",
    "Line breaker (Franchisseur)",
    "Leader défensif",
    "Pied (CE/jeu courant)",
    "Aérien (CE/Touche/DA)",
    "Leader de Touche",
    "Buteur/droppeur",
  ],
  postes: {
    "1-3": [
      { id: "pos13_meleeBas", label: "Arrive à être et rester bas" },
      { id: "pos13_meleeImpact", label: "Jeu - Impact efficace" },
      {
        id: "pos13_meleePousse",
        label: "Poussée efficace",
        description: "Ne se déforme pas, pousse droit, conserve les liaisons",
      },
      { id: "pos13_toucheLift", label: "Efficacité au Lift" },
      { id: "pos13_toucheStructure", label: "Lift - Maintient la structure sur ballon porté" },
      { id: "pos13_toucheRCE", label: "Efficacité lift RCE" },
    ],
    "2": [
      { id: "pos2_meleeBas", label: "Gère son breakfoot, arrive à être et rester bas" },
      { id: "pos2_meleeImpact", label: "Jeu - Gagne l'impact" },
      {
        id: "pos2_meleePousse",
        label: "Poussée efficace",
        description: "Ne se déforme pas, pousse droit, conserve les liaisons",
      },
      { id: "pos2_meleeTalonnage", label: "Talonnage efficace" },
      { id: "pos2_toucheAnnonce", label: "Connaît l'annonce, la zone, le tempo" },
      { id: "pos2_toucheZone", label: "Lance en zone 1, 2, 3" },
      { id: "pos2_toucheLancer", label: "Lance efficacement", description: "Lobé ou tendu, en avançant, en reculant" },
      { id: "pos2_toucheBallon", label: "Conduit le ballon porté" },
    ],
    "4-5": [
      { id: "pos45_toucheAnnonce", label: "Pertinence des annonces et/ou Compréhension" },
      { id: "pos45_toucheSauteur", label: "Sauteur - Efficace en Z1, Z2, Z3" },
      { id: "pos45_toucheLift", label: "Sauteur - Lift efficace" },
      { id: "pos45_toucheRCE", label: "Sauteur - Efficace en RCE" },
      {
        id: "pos45_meleePousse",
        label: "Poussée efficace",
        description: "Ne se déforme pas, pousse droit, conserve les liaisons",
      },
      { id: "pos45_ballonLift", label: "Efficace au lift" },
      { id: "pos45_ballonSaute", label: "Saute efficacement" },
    ],
    "6-7": [
      { id: "pos67_toucheLift", label: "Touche - Efficace au lift" },
      { id: "pos67_toucheSauteur", label: "Touche - Sauteur efficace" },
      {
        id: "pos67_meleePousse",
        label: "Mêlée - Poussée efficace",
        description: "Ne se déforme pas, pousse droit, conserve les liaisons",
      },
      { id: "pos67_defRideau", label: "Défend le 1er rideau", description: "Connecte 8 et 9" },
    ],
    "8": [
      { id: "pos8_meleeControle", label: "Contrôle le ballon en mêlée", description: "Pied et main" },
      { id: "pos8_toucheLift", label: "Touche - Efficace au lift" },
      { id: "pos8_toucheSauteur", label: "Touche - Sauteur efficace" },
      { id: "pos8_defRideau", label: "Défend le 1er rideau", description: "Connecte 6, 7 et 9" },
    ],
    "9": [
      { id: "pos9_passeSol", label: "Passe précise et rapide du sol au près et au loin" },
      {
        id: "pos9_passeJoue",
        label: "Passe joue",
        description: "Après un ou plusieurs pas chassés/coordination à l'appui",
      },
      { id: "pos9_meleeIntro", label: "Introduit en mêlée", description: "Efficace et pertinent" },
      { id: "pos9_boxKick", label: "Box kick (ou Boitillon)" },
      { id: "pos9_defRideau", label: "1er rideau de défense" },
    ],
    "10": [
      {
        id: "pos10_lancementJeu",
        label: "Lancement du jeu",
        description: "Connaît et applique les organisations et espaces de jeu",
      },
      { id: "pos10_pivotDef", label: "Pivot défensif", description: "Adapte la défense (ligne, montée, pression)" },
      { id: "pos10_piedCourt", label: "Jeu au pied tactique court" },
      { id: "pos10_piedDebord", label: "Jeu au pied tactique de débordement" },
      { id: "pos10_piedSortie", label: "Jeu au pied de sortie de camp" },
    ],
    "11-14": [
      { id: "pos1114_replacement", label: "Qualité de replacement après coup de pied adverse" },
      { id: "pos1114_reception", label: "Réception/relance/contre-attaque", description: "Coordination/confiance" },
      { id: "pos1114_vitesse", label: "Vitesse et explosivité" },
      { id: "pos1114_orgaDef", label: "Organisation de la ligne défensive arrière" },
      { id: "pos1114_chasse", label: "Chasse du jeu au pied", description: "Replacements, connecte, cible, vitesse" },
    ],
    "12": [
      {
        id: "pos12_lancementJeu",
        label: "Lancement du jeu",
        description: "Connaît et applique les organisations et espaces de jeu",
      },
      { id: "pos12_pivotDef", label: "Pivot défensif", description: "Adapte la défense (ligne, montée, pression)" },
      { id: "pos12_piedCourt", label: "Jeu au pied tactique court" },
      { id: "pos12_piedDebord", label: "Jeu au pied tactique de débordement" },
      { id: "pos12_piedSortie", label: "Jeu au pied de sortie de camp" },
    ],
    "12-13": [
      {
        id: "pos12_lancementJeu",
        label: "Lancement du jeu",
        description: "Connaît et applique les organisations et espaces de jeu",
      },
      { id: "pos12_pivotDef", label: "Pivot défensif", description: "Adapte la défense (ligne, montée, pression)" },
      { id: "pos12_piedCourt", label: "Jeu au pied tactique court" },
      { id: "pos12_piedDebord", label: "Jeu au pied tactique de débordement" },
      { id: "pos12_piedSortie", label: "Jeu au pied de sortie de camp" },
    ],
    "13": [
      {
        id: "pos12_lancementJeu",
        label: "Lancement du jeu",
        description: "Connaît et applique les organisations et espaces de jeu",
      },
      { id: "pos12_pivotDef", label: "Pivot défensif", description: "Adapte la défense (ligne, montée, pression)" },
      { id: "pos12_piedCourt", label: "Jeu au pied tactique court" },
      { id: "pos12_piedDebord", label: "Jeu au pied tactique de débordement" },
      { id: "pos12_piedSortie", label: "Jeu au pied de sortie de camp" },
    ],
    "15": [
      { id: "pos15_replacement", label: "Qualité de replacement après coup de pied adverse" },
      { id: "pos15_reception", label: "Réception/relance/contre-attaque", description: "Coordination/confiance" },
      { id: "pos15_vitesse", label: "Vitesse et explosivité" },
      {
        id: "pos15_orgaDef",
        label: "Organisation de la ligne défensive arrière",
        description: "Parle/positionne/anticipe",
      },
      { id: "pos15_chasse", label: "Chasse du jeu au pied", description: "Replacements, connecte, cible, vitesse" },
      {
        id: "pos15_piedRenvoi",
        label: "Jeu au pied de renvoi",
        description: "Sur ballon qui roule, tape en chandelle ou coup de pied de sortie",
      },
    ],
  },
}

// Fonctions pour charger et sauvegarder la configuration
export function loadSkillsConfig(): SkillsConfig {
  if (typeof window === "undefined") return DEFAULT_SKILLS_CONFIG

  const stored = localStorage.getItem("skillsConfig")
  if (!stored) return DEFAULT_SKILLS_CONFIG

  try {
    return JSON.parse(stored)
  } catch {
    return DEFAULT_SKILLS_CONFIG
  }
}

export function saveSkillsConfig(config: SkillsConfig): void {
  if (typeof window === "undefined") return
  localStorage.setItem("skillsConfig", JSON.stringify(config))
}

export function resetToDefaultSkills(): void {
  if (typeof window === "undefined") return
  localStorage.setItem("skillsConfig", JSON.stringify(DEFAULT_SKILLS_CONFIG))
}
