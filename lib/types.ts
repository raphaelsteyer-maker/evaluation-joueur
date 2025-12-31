export interface PlayerEvaluation {
  id: string
  timestamp: string
  evaluator: string
  category: string
  playerName: string
  playerPhotoUrl?: string // Ajout du champ photo pour les joueurs

  injured?: boolean

  // Intelligence de jeu
  jeuVert?: number
  jeuRouge?: number
  lancementOff?: number
  lancementDef?: number
  rapportForce?: number
  obsJeu?: string
  evalJeu?: number

  // Manipulation
  passeGauche?: number
  passeDroite?: number
  offload?: number
  obsManipulation?: string
  evalManipulation?: number

  // Duel Offensif
  joueDuel?: number
  gagneContacts?: number
  joueDebout?: number
  attitudeSol?: number
  soutien?: number
  obsDuel?: string
  evalDuel?: number

  // Défense
  identifieRole?: number
  chop?: number
  plaqueurBas?: number
  contest?: number
  chasse?: number
  obsDefense?: string
  evalDefense?: number

  // Poste
  position?: string

  positionSpecifics?: Record<string, number | string>
  specialites?: string
  obsPoste?: string
  evalPoste?: number

  // État d'esprit
  volonteDominer?: number
  solidariteRespect?: number
  leadershipPositionnement?: number
  engagementDur?: number
  concentrationReconcentration?: number
  preparationCompetition?: number
  obsEtatEsprit?: string
  evalEtatEsprit?: number

  // Superpouvoir
  superpouvoirs?: string[]

  // Note globale du joueur (colonne "Notez de une étoile à 5 étoiles")
  globalRating?: number
}

export type UserRole = "admin" | "supervisor" | "evaluator"

export interface AboveAverageConfig {
  modes: {
    global: boolean // Moyenne globale (toutes les évaluations)
    category: boolean // Moyenne par catégorie
    position: boolean // Moyenne par poste
    ownAverage: boolean // Moyenne des 5 sous-compétences principales
  }
  enabled: boolean // Activer/désactiver l'affichage du logo
}

export interface User {
  name: string
  password: string
  role: UserRole
  canViewEvaluators?: string[] // Pour les superviseurs, liste des évaluateurs qu'ils peuvent superviser
  category?: string // Catégorie affectée à l'évaluateur (Gaudermen, Alamercery, Crabos, Cadettes)
}
