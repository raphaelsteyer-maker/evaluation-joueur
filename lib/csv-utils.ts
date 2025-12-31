import type { PlayerEvaluation, User } from "./types"

export interface Player {
  name: string
  category: string
}

export interface Category {
  name: string
}

export function exportEvaluationsToCSV(evaluations: PlayerEvaluation[]): string {
  if (evaluations.length === 0) return ""

  const allPositionKeys = new Set<string>()
  evaluations.forEach((e) => {
    if (e.positionSpecifics) {
      Object.keys(e.positionSpecifics).forEach((key) => allPositionKeys.add(key))
    }
  })
  const positionKeys = Array.from(allPositionKeys).sort()

  const headers = [
    "ID",
    "Horodateur",
    "Évaluateur",
    "Catégorie",
    "Nom du joueur",
    "Photo URL",
    "Blessé",
    "Jeu vert",
    "Jeu rouge",
    "Lancement off",
    "Lancement def",
    "Rapport force",
    "Passe gauche",
    "Passe droite",
    "Offload",
    "Joue duel",
    "Gagne contacts",
    "Joue debout",
    "Attitude sol",
    "Soutien",
    "Identifie rôle",
    "Chop",
    "Plaqueur bas",
    "Contest",
    "Chasse",
    "Position",
    "Eval Jeu",
    "Eval Manipulation",
    "Eval Duel",
    "Eval Défense",
    ...positionKeys,
    "Eval Poste",
    "Volonté dominer",
    "Solidarité/Respect",
    "Leadership/Positionnement",
    "Engagement/Dur",
    "Concentration/Reconcentration",
    "Préparation compétition",
    "Eval État d'esprit",
    "Note globale",
    "Observations Jeu",
    "Observations Manipulation",
    "Observations Duel",
    "Observations Défense",
    "Observations Poste",
    "Observations État d'esprit",
    "Superpouvoirs",
  ]

  const rows = evaluations.map((e) => [
    e.id,
    e.timestamp,
    e.evaluator,
    e.category,
    e.playerName,
    e.playerPhotoUrl || "",
    e.injured ? "OUI" : "NON",
    e.jeuVert || "",
    e.jeuRouge || "",
    e.lancementOff || "",
    e.lancementDef || "",
    e.rapportForce || "",
    e.passeGauche || "",
    e.passeDroite || "",
    e.offload || "",
    e.joueDuel || "",
    e.gagneContacts || "",
    e.joueDebout || "",
    e.attitudeSol || "",
    e.soutien || "",
    e.identifieRole || "",
    e.chop || "",
    e.plaqueurBas || "",
    e.contest || "",
    e.chasse || "",
    e.position || "",
    e.evalJeu || "",
    e.evalManipulation || "",
    e.evalDuel || "",
    e.evalDefense || "",
    ...positionKeys.map((key) => (e.positionSpecifics?.[key] !== undefined ? e.positionSpecifics[key] : "")),
    e.evalPoste || "",
    e.volonteDominer || "",
    e.solidariteRespect || "",
    e.leadershipPositionnement || "",
    e.engagementDur || "",
    e.concentrationReconcentration || "",
    e.preparationCompetition || "",
    e.evalEtatEsprit || "",
    e.globalRating || "",
    e.obsJeu || "",
    e.obsManipulation || "",
    e.obsDuel || "",
    e.obsDefense || "",
    e.obsPoste || "",
    e.obsEtatEsprit || "",
    e.superpouvoirs ? e.superpouvoirs.join(";") : "",
  ])

  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
}

export function exportEvaluatorsToCSV(users: User[]): string {
  const headers = ["Nom", "Mot de passe"]
  const rows = users.map((u) => [u.name, u.password])
  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
}

export function exportPlayersToCSV(evaluations: PlayerEvaluation[]): string {
  const playersMap = new Map<string, string>()
  evaluations.forEach((e) => {
    if (e.playerName && e.category) {
      playersMap.set(e.playerName, e.category)
    }
  })

  const headers = ["Nom du joueur", "Catégorie"]
  const rows = Array.from(playersMap.entries()).map(([name, category]) => [name, category])
  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
}

export function exportCategoriesToCSV(evaluations: PlayerEvaluation[]): string {
  const categoriesSet = new Set<string>()
  evaluations.forEach((e) => {
    if (e.category) {
      categoriesSet.add(e.category)
    }
  })

  const headers = ["Catégorie"]
  const rows = Array.from(categoriesSet).map((cat) => [cat])
  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
}

export function downloadCSV(content: string, filename: string) {
  const BOM = "\uFEFF"
  const blob = new Blob([BOM + content], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function parseCSVEvaluations(csvContent: string): PlayerEvaluation[] {
  const lines = csvContent.split("\n").filter((line) => line.trim())
  if (lines.length < 2) return []

  const headerLine = lines[0]
  const headers = headerLine.split(",").map((h) => h.replace(/^"|"$/g, "").trim())

  const baseHeaders = [
    "ID",
    "Horodateur",
    "Évaluateur",
    "Catégorie",
    "Nom du joueur",
    "Photo URL",
    "Blessé",
    "Jeu vert",
    "Jeu rouge",
    "Lancement off",
    "Lancement def",
    "Rapport force",
    "Passe gauche",
    "Passe droite",
    "Offload",
    "Joue duel",
    "Gagne contacts",
    "Joue debout",
    "Attitude sol",
    "Soutien",
    "Identifie rôle",
    "Chop",
    "Plaqueur bas",
    "Contest",
    "Chasse",
    "Position",
    "Eval Jeu",
    "Eval Manipulation",
    "Eval Duel",
    "Eval Défense",
  ]

  const endHeaders = [
    "Eval Poste",
    "Volonté dominer",
    "Solidarité/Respect",
    "Leadership/Positionnement",
    "Engagement/Dur",
    "Concentration/Reconcentration",
    "Préparation compétition",
    "Eval État d'esprit",
    "Note globale",
    "Observations Jeu",
    "Observations Manipulation",
    "Observations Duel",
    "Observations Défense",
    "Observations Poste",
    "Observations État d'esprit",
    "Superpouvoirs",
  ]

  const data = lines.slice(1) // Skip header

  return data.map((line, index) => {
    const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim())

    const positionSpecifics: Record<string, number> = {}
    const startPosIndex = baseHeaders.length
    const endPosIndex = headers.length - endHeaders.length

    for (let i = startPosIndex; i < endPosIndex; i++) {
      const header = headers[i]
      const value = values[i]
      if (header && value && !isNaN(Number(value))) {
        positionSpecifics[header] = Number(value)
      }
    }

    const endOffset = headers.length - endHeaders.length

    return {
      id: values[0] || `import-${Date.now()}-${index}`,
      timestamp: values[1] || new Date().toLocaleString("fr-FR"),
      evaluator: values[2] || "",
      category: values[3] || "",
      playerName: values[4] || "",
      playerPhotoUrl: values[5] || undefined,
      injured: values[6] === "OUI",
      jeuVert: values[7] ? Number(values[7]) : undefined,
      jeuRouge: values[8] ? Number(values[8]) : undefined,
      lancementOff: values[9] ? Number(values[9]) : undefined,
      lancementDef: values[10] ? Number(values[10]) : undefined,
      rapportForce: values[11] ? Number(values[11]) : undefined,
      passeGauche: values[12] ? Number(values[12]) : undefined,
      passeDroite: values[13] ? Number(values[13]) : undefined,
      offload: values[14] ? Number(values[14]) : undefined,
      joueDuel: values[15] ? Number(values[15]) : undefined,
      gagneContacts: values[16] ? Number(values[16]) : undefined,
      joueDebout: values[17] ? Number(values[17]) : undefined,
      attitudeSol: values[18] ? Number(values[18]) : undefined,
      soutien: values[19] ? Number(values[19]) : undefined,
      identifieRole: values[20] ? Number(values[20]) : undefined,
      chop: values[21] ? Number(values[21]) : undefined,
      plaqueurBas: values[22] ? Number(values[22]) : undefined,
      contest: values[23] ? Number(values[23]) : undefined,
      chasse: values[24] ? Number(values[24]) : undefined,
      position: values[25] || undefined,
      evalJeu: values[26] ? Number(values[26]) : undefined,
      evalManipulation: values[27] ? Number(values[27]) : undefined,
      evalDuel: values[28] ? Number(values[28]) : undefined,
      evalDefense: values[29] ? Number(values[29]) : undefined,
      positionSpecifics: Object.keys(positionSpecifics).length > 0 ? positionSpecifics : undefined,
      evalPoste: values[endOffset] ? Number(values[endOffset]) : undefined,
      volonteDominer: values[endOffset + 1] ? Number(values[endOffset + 1]) : undefined,
      solidariteRespect: values[endOffset + 2] ? Number(values[endOffset + 2]) : undefined,
      leadershipPositionnement: values[endOffset + 3] ? Number(values[endOffset + 3]) : undefined,
      engagementDur: values[endOffset + 4] ? Number(values[endOffset + 4]) : undefined,
      concentrationReconcentration: values[endOffset + 5] ? Number(values[endOffset + 5]) : undefined,
      preparationCompetition: values[endOffset + 6] ? Number(values[endOffset + 6]) : undefined,
      evalEtatEsprit: values[endOffset + 7] ? Number(values[endOffset + 7]) : undefined,
      globalRating: values[endOffset + 8] ? Number(values[endOffset + 8]) : undefined,
      obsJeu: values[endOffset + 9] || undefined,
      obsManipulation: values[endOffset + 10] || undefined,
      obsDuel: values[endOffset + 11] || undefined,
      obsDefense: values[endOffset + 12] || undefined,
      obsPoste: values[endOffset + 13] || undefined,
      obsEtatEsprit: values[endOffset + 14] || undefined,
      superpouvoirs: values[endOffset + 15] ? values[endOffset + 15].split(";").filter((s) => s.trim()) : undefined,
    }
  })
}

export function parseCSVEvaluators(csvContent: string): User[] {
  const lines = csvContent.split("\n").filter((line) => line.trim())
  if (lines.length < 2) return []

  const data = lines.slice(1) // Skip header

  return data.map((line) => {
    const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim())
    return {
      name: values[0] || "",
      password: values[1] || "RCT2526",
    }
  })
}

export function parseCSVPlayers(csvContent: string): Player[] {
  const lines = csvContent.split("\n").filter((line) => line.trim())
  if (lines.length < 2) return []

  const data = lines.slice(1) // Skip header

  return data.map((line) => {
    const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim())
    return {
      name: values[0] || "",
      category: values[1] || "",
    }
  })
}

export function parseCSVCategories(csvContent: string): Category[] {
  const lines = csvContent.split("\n").filter((line) => line.trim())
  if (lines.length < 2) return []

  const data = lines.slice(1) // Skip header

  return data.map((line) => {
    const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim())
    return {
      name: values[0] || "",
    }
  })
}

export function importEvaluationsFromCSV(csvContent: string): PlayerEvaluation[] {
  return parseCSVEvaluations(csvContent)
}

export function importPlayersFromCSV(csvContent: string): Player[] {
  return parseCSVPlayers(csvContent)
}

export function importCategoriesFromCSV(csvContent: string): Category[] {
  return parseCSVCategories(csvContent)
}

export function importEvaluatorsFromCSV(csvContent: string): User[] {
  return parseCSVEvaluators(csvContent)
}
