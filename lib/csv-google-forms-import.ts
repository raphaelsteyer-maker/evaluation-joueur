import type { PlayerEvaluation } from "./types"
import { convertGoogleDriveUrl } from "./photo-utils"

export function parseGoogleFormsCSV(csvContent: string): PlayerEvaluation[] {
  const lines = csvContent.split("\n")
  if (lines.length < 2) return []

  const headers = parseCSVLine(lines[0])

  console.log("[v0] ===== CSV HEADERS ANALYSIS =====")
  console.log("[v0] Total headers count:", headers.length)
  console.log("[v0] First 10 headers:", headers.slice(0, 10))
  console.log("[v0] Headers 40-50:", headers.slice(40, 50))
  console.log("[v0] Headers 100-110:", headers.slice(100, 110))
  console.log("[v0] Headers 150-171:", headers.slice(150, 171))

  headers.forEach((header, idx) => {
    const lowerHeader = header.toLowerCase()
    if (
      lowerHeader.includes("poste") ||
      lowerHeader.includes("evaluation globale") ||
      (lowerHeader.match(/^\d+\s+/) && idx > 30) // Sous-compétences qui commencent par un numéro
    ) {
      console.log(`[v0] Header[${idx}]: ${header}`)
    }
  })

  let posteXVIndex = -1
  let evalPosteIndex = -1
  let playerNameIndex = -1

  for (let idx = 0; idx < headers.length; idx++) {
    const header = headers[idx]?.toLowerCase() || ""

    // Nom du joueur
    if (header.includes("nom") && header.includes("joueur") && playerNameIndex === -1) {
      playerNameIndex = idx
      console.log("[v0] Found 'NOM JOUEUR' at index:", idx)
    }

    // Poste à XV
    if (
      (header.includes("quel est") && header.includes("poste") && header.includes("xv")) ||
      header.includes("poste à xv") ||
      header.includes("poste a xv")
    ) {
      posteXVIndex = idx
      console.log("[v0] Found 'Quel est le poste à XV?' at index:", idx, "- Header:", headers[idx])
    }

    // Evaluation Globale POSTE
    if (
      header.includes("evaluation") &&
      header.includes("globale") &&
      header.includes("poste") &&
      !header.includes("specificite")
    ) {
      evalPosteIndex = idx
      console.log("[v0] Found 'Evaluation Globale POSTE' at index:", idx, "- Header:", headers[idx])
    }
  }

  const evaluations: PlayerEvaluation[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)

    console.log(`[v0] Row ${i} - Parsed ${values.length} values (expected ${headers.length})`)

    if (values.length < 20) continue

    const horodateur = values[0]?.trim() || ""
    const evaluatorName = values[1]?.trim() || ""
    const category = values[2]?.trim() || ""
    const playerName = playerNameIndex >= 0 ? values[playerNameIndex]?.trim() || "" : ""
    const position = posteXVIndex >= 0 ? values[posteXVIndex]?.trim() || "" : ""
    const evalPosteRaw = evalPosteIndex >= 0 ? values[evalPosteIndex]?.trim() || "" : ""

    console.log(`[v0] Row ${i} - Player: ${playerName}, Position: ${position}, EvalPoste raw: ${evalPosteRaw}`)

    if (!playerName || !evaluatorName) {
      console.log(`[v0] Row ${i} - Skipped (missing player or evaluator)`)
      continue
    }

    const timestamp = parseHorodateur(horodateur)

    // Intelligence de jeu - colonnes après nom joueur
    const jeuStartIdx = playerNameIndex + 1
    const jeuVert = parseNumber(values[jeuStartIdx])
    const jeuRouge = parseNumber(values[jeuStartIdx + 1])
    const lancementOff = parseNumber(values[jeuStartIdx + 2])
    const lancementDef = parseNumber(values[jeuStartIdx + 3])
    const rapportForce = parseNumber(values[jeuStartIdx + 4])
    const obsJeu = values[jeuStartIdx + 5]?.trim() || ""
    const evalJeu = parseNumber(values[jeuStartIdx + 6])

    // Manipulation
    const manipStartIdx = jeuStartIdx + 7
    const passeGauche = parseNumber(values[manipStartIdx])
    const passeDroite = parseNumber(values[manipStartIdx + 1])
    const offload = parseNumber(values[manipStartIdx + 2])
    const obsManipulation = values[manipStartIdx + 3]?.trim() || ""
    const evalManipulation = parseNumber(values[manipStartIdx + 4])

    // Duel Offensif
    const duelStartIdx = manipStartIdx + 5
    const joueDuel = parseNumber(values[duelStartIdx])
    const gagneContacts = parseNumber(values[duelStartIdx + 1])
    const joueDebout = parseNumber(values[duelStartIdx + 2])
    const attitudeSol = parseNumber(values[duelStartIdx + 3])
    const soutien = parseNumber(values[duelStartIdx + 4])
    const obsDuel = values[duelStartIdx + 5]?.trim() || ""
    const evalDuel = parseNumber(values[duelStartIdx + 6])

    // Défense
    const defStartIdx = duelStartIdx + 7
    const identifieRole = parseNumber(values[defStartIdx])
    const chop = parseNumber(values[defStartIdx + 1])
    const plaqueurBas = parseNumber(values[defStartIdx + 2])
    const contest = parseNumber(values[defStartIdx + 3])
    const chasse = parseNumber(values[defStartIdx + 4])
    const obsDefense = values[defStartIdx + 5]?.trim() || ""
    const evalDefense = parseNumber(values[defStartIdx + 6])

    const positionSpecifics: Record<string, number> = {}

    for (let col = 0; col < headers.length; col++) {
      const header = headers[col] || ""
      const value = values[col]

      // Détecter les sous-compétences qui commencent par un numéro de poste
      // Ex: "15 Couvre champ profond et contre attaque"
      const positionMatch = header.match(/^(\d+(?:\/\d+)?)\s+(.+)/)

      if (positionMatch && value && !isNaN(Number.parseFloat(value))) {
        const posteNum = positionMatch[1] // "15" ou "12/13" ou "1/3"
        const skillName = positionMatch[2] // "Couvre champ profond et contre attaque"

        // Créer une clé normalisée
        const key = `pos${posteNum.replace(/\//g, "")}_${cleanSkillName(skillName)}`
        positionSpecifics[key] = parseNumber(value)

        console.log(`[v0] Row ${i} - Position specific: ${key} = ${value}`)
      }
    }

    const evalPoste = parseNumber(evalPosteRaw)
    console.log(`[v0] Row ${i} - Final evalPoste: ${evalPoste}`)

    const obsPoste = "" // À localiser si besoin

    // État d'esprit
    let volonteDominer = 0
    let solidariteRespect = 0
    let leadershipPositionnement = 0
    let engagementDur = 0
    let concentrationReconcentration = 0
    let preparationCompetition = 0
    let obsEtatEsprit = ""
    let evalEtatEsprit = 0

    // Trouver où commencent les observations d'état d'esprit
    let etatEspritStartIdx = -1
    for (let idx = defStartIdx + 7; idx < headers.length; idx++) {
      const header = headers[idx]?.toLowerCase() || ""
      if (header.includes("volonté de dominer") || header.includes("volonte de dominer")) {
        etatEspritStartIdx = idx
        break
      }
    }

    if (etatEspritStartIdx > 0) {
      volonteDominer = parseNumber(values[etatEspritStartIdx])
      solidariteRespect = parseNumber(values[etatEspritStartIdx + 1])
      leadershipPositionnement = parseNumber(values[etatEspritStartIdx + 2])
      engagementDur = parseNumber(values[etatEspritStartIdx + 3])
      concentrationReconcentration = parseNumber(values[etatEspritStartIdx + 4])
      preparationCompetition = parseNumber(values[etatEspritStartIdx + 5])
      obsEtatEsprit = values[etatEspritStartIdx + 6]?.trim() || ""
      evalEtatEsprit = parseNumber(values[etatEspritStartIdx + 7])
    }

    // Superpouvoirs
    const superpouvoirs: string[] = []
    let superpouvoirsStr = ""
    for (let idx = etatEspritStartIdx + 8; idx < values.length - 5; idx++) {
      const header = headers[idx]?.toLowerCase() || ""
      if (header.includes("super pouvoirs") || header.includes("superpouvoirs")) {
        superpouvoirsStr = values[idx]?.trim() || ""
        if (superpouvoirsStr && superpouvoirsStr !== "#N/A") {
          superpouvoirs.push(
            ...superpouvoirsStr
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          )
        }
        break
      }
    }

    // Photo URL
    let playerPhotoUrl = ""
    for (let i = values.length - 1; i >= 0; i--) {
      const val = values[i]?.trim()
      if (val && (val.startsWith("http://") || val.startsWith("https://"))) {
        playerPhotoUrl = convertGoogleDriveUrl(val)
        break
      }
    }

    const globalRating = Math.round(
      (evalJeu + evalManipulation + evalDuel + evalDefense + evalPoste + evalEtatEsprit) / 6,
    )

    const evaluation: PlayerEvaluation = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp,
      evaluator: evaluatorName,
      category,
      playerName,
      playerPhotoUrl,
      injured: false,
      position,

      jeuVert,
      jeuRouge,
      lancementOff,
      lancementDef,
      rapportForce,
      obsJeu,
      evalJeu,

      passeGauche,
      passeDroite,
      offload,
      obsManipulation,
      evalManipulation,

      joueDuel,
      gagneContacts,
      joueDebout,
      attitudeSol,
      soutien,
      obsDuel,
      evalDuel,

      identifieRole,
      chop,
      plaqueurBas,
      contest,
      chasse,
      obsDefense,
      evalDefense,

      positionSpecifics,
      obsPoste,
      evalPoste,

      volonteDominer,
      solidariteRespect,
      leadershipPositionnement,
      engagementDur,
      concentrationReconcentration,
      preparationCompetition,
      obsEtatEsprit,
      evalEtatEsprit,

      superpouvoirs,

      globalRating,
    }

    console.log(`[v0] Created evaluation for ${playerName} with position: ${position}`)
    evaluations.push(evaluation)
  }

  console.log(`[v0] Total evaluations imported: ${evaluations.length}`)
  return evaluations
}

// Helper pour trouver et parser une colonne par nom
function findAndParseColumn(headers: string[], values: string[], searchTerm: string): number {
  const idx = headers.findIndex((h) => h.includes(searchTerm))
  if (idx >= 0 && values[idx]) {
    return parseNumber(values[idx])
  }
  return 0
}

// Helper pour parser une ligne CSV avec gestion des virgules dans les guillemets
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false
  let i = 0

  while (i < line.length) {
    const char = line[i]
    const nextChar = line[i + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Guillemet double échappé "" -> un seul guillemet
        current += '"'
        i += 2
        continue
      } else {
        // Début ou fin de guillemets
        inQuotes = !inQuotes
        i++
        continue
      }
    }

    if (char === "," && !inQuotes) {
      // Fin de colonne
      result.push(current.trim())
      current = ""
      i++
      continue
    }

    current += char
    i++
  }

  // Ajouter la dernière colonne
  result.push(current.trim())

  return result
}

// Helper pour parser les nombres
function parseNumber(value: string | undefined): number {
  if (!value || value === "#N/A" || value === "" || value === "undefined") return 0
  const num = Number.parseFloat(value)
  return isNaN(num) ? 0 : Math.min(5, Math.max(0, Math.round(num)))
}

// Helper pour parser l'horodateur
function parseHorodateur(horodateur: string): string {
  if (!horodateur) {
    return new Date().toLocaleString("fr-FR")
  }

  // Format "23-10" -> "23/10/2024 00:00:00"
  if (/^\d{1,2}-\d{1,2}$/.test(horodateur)) {
    const [day, month] = horodateur.split("-")
    const year = new Date().getFullYear()
    return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year} 00:00:00`
  }

  return horodateur
}

// Helper pour nettoyer les en-têtes et créer des clés
function cleanHeaderForKey(header: string): string {
  // Extraire la partie pertinente de l'en-tête
  // Ex: "1/3 Mêlée-arrive à être et rester bas" -> "melee-arrive-etre-rester-bas"
  let cleaned = header

  // Mapper les préfixes de postes vers les clés standards
  const positionMappings: Record<string, string> = {
    "12/13": "pos12_",
    "12": "pos12_",
    "13": "pos12_",
    "1/3": "pos13_",
    "2": "pos2_",
    "4/5": "pos45_",
    "6/7": "pos67_",
    "8": "pos8_",
    "9": "pos9_",
    "10": "pos10_",
    "11/14": "pos1114_",
    "11-14": "pos1114_",
    "15": "pos15_",
  }

  // Trouver le bon préfixe de poste
  let prefix = ""
  for (const [postePattern, postePrefix] of Object.entries(positionMappings)) {
    if (header.startsWith(postePattern) || header.startsWith(`${postePattern} `)) {
      prefix = postePrefix
      cleaned = header.replace(new RegExp(`^${postePattern.replace("/", "\\/")}\\s*`), "")
      break
    }
  }

  // Nettoyer le reste du nom
  cleaned = cleaned
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Retirer les accents
    .replace(/[^\w\s-]/g, "") // Garder lettres, chiffres, espaces, tirets
    .replace(/\s+/g, "") // Retirer les espaces
    .replace(/-+/g, "") // Retirer les tirets
    .trim()

  // Mapper vers les noms de propriétés standards
  const propertyMappings: Record<string, string> = {
    // Mêlée
    meleearriveetreresterbas: "meleeBas",
    meleejeugagneimpact: "meleeImpact",
    meleejeuimpactefficace: "meleeImpact",
    meleepousseeeefficace: "meleePousse",
    meleetalonnageefficace: "meleeTalonnage",
    meleecontrolleballonenmeleepiedetmain: "meleeControle",
    meleegeresabreakfootarriveetreresterabs: "meleeBas",
    meleeintroduitenmeleeeefficaceetpertinent: "meleeIntro",

    // Touche
    toucheefficaciteaulift: "toucheLift",
    toucheliftmaintientlastructuresurballonporte: "toucheStructure",
    toucheefficaciteliftrace: "toucheRCE",
    touchepertinencedesannoncesoucomprehension: "toucheAnnonce",
    touchesauteurefficaceenz1z2z3: "toucheSauteur",
    touchesauteurefficacerace: "toucheRCE",
    touchesauteurleftefficace: "toucheLift",
    toucheconnaitlannoncelajoneletemps: "toucheAnnonce",
    lancerlanceenzone123: "toucheZone",
    lancerlanceefficacementlobeoutenduenavancantenreculant: "toucheLancer",
    conduitballonporte: "toucheBallon",

    // Ballon porté
    ballonporteeefficaciteaulift: "ballonLift",
    ballonportesauteefficacement: "ballonSaute",

    // Défense
    defendle1errideau: "defRideau",
    defendle1errideauconnecte8et9: "defRideau",
    defendle1errideauconnecte67et9: "defRideau",
    "1errideaudedefense": "defRideau",

    // Passes
    passeepreciseetrapidedusolaupresetauloin: "passeSol",
    passejoueapresunouplusieurspaschassescoordinationalappui: "passeJoue",

    // Jeu au pied
    boxkickouboitillon: "boxKick",
    jeuaupiedtactiquecourt: "piedCourt",
    jeuaupiedtactiquededebordement: "piedDebord",
    jeuaupieddesortiedecamp: "piedSortie",
    jeuaupiedderenvoisurballonquirouletapeenchandelleoucoupdepieddesortie: "piedRenvoi",

    // Jeu général
    lancementdujeuconnaitappliqueslesorganisationsetespaces: "lancementJeu",
    lancementdujeuconnaitappliqueslesorganisationsetspacesdejeu: "lancementJeu",
    pivotdefensifadaptedefenselinemonteepression: "pivotDef",

    // Arrières et ailiers
    qualitedereplacementaprescoupdepiedadverse: "replacement",
    receptionrelancecontreattaquecoordinationconfiance: "reception",
    vitesseetexplosivite: "vitesse",
    organisationdelalignedefensivearriere: "orgaDef",
    organisationdelalignedefensivearriereparlepositionnenantipe: "orgaDef",
    chassedujeuaupiedreplacementsconnecteciblevitesse: "chasse",
  }

  const mappedProperty = propertyMappings[cleaned] || cleaned

  return prefix + mappedProperty
}

function cleanSkillName(skillName: string): string {
  return skillName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 30) // Limiter la longueur
}

// Export vers le format actuel de l'application
export function downloadGoogleFormsCSV(evaluations: PlayerEvaluation[], filename = "evaluations.csv") {
  // Utiliser le format CSV existant de l'application
  const headers = [
    "ID",
    "Date",
    "Évaluateur",
    "Catégorie",
    "Nom Joueur",
    "Poste",
    "Jeu Vert",
    "Jeu Rouge",
    "Lancement Off",
    "Lancement Def",
    "Rapport Force",
    "Obs Jeu",
    "Eval Jeu",
    "Passe Gauche",
    "Passe Droite",
    "Offload",
    "Obs Manipulation",
    "Eval Manipulation",
    "Joue Duel",
    "Gagne Contacts",
    "Joue Debout",
    "Attitude Sol",
    "Soutien",
    "Obs Duel",
    "Eval Duel",
    "Identifie Role",
    "Chop",
    "Plaqueur Bas",
    "Contest",
    "Chasse",
    "Obs Defense",
    "Eval Defense",
    "Obs Poste",
    "Eval Poste",
    "Volonte Dominer",
    "Solidarite Respect",
    "Leadership",
    "Engagement",
    "Concentration",
    "Preparation",
    "Obs Etat Esprit",
    "Eval Etat Esprit",
    "Superpouvoirs",
    "Note Globale",
    "Photo URL",
    "Blessé",
  ]

  const rows = evaluations.map((e) => {
    return [
      e.id,
      e.timestamp,
      e.evaluator,
      e.category,
      e.playerName,
      e.position || "",
      e.jeuVert || "",
      e.jeuRouge || "",
      e.lancementOff || "",
      e.lancementDef || "",
      e.rapportForce || "",
      e.obsJeu || "",
      e.evalJeu || "",
      e.passeGauche || "",
      e.passeDroite || "",
      e.offload || "",
      e.obsManipulation || "",
      e.evalManipulation || "",
      e.joueDuel || "",
      e.gagneContacts || "",
      e.joueDebout || "",
      e.attitudeSol || "",
      e.soutien || "",
      e.obsDuel || "",
      e.evalDuel || "",
      e.identifieRole || "",
      e.chop || "",
      e.plaqueurBas || "",
      e.contest || "",
      e.chasse || "",
      e.obsDefense || "",
      e.evalDefense || "",
      e.obsPoste || "",
      e.evalPoste || "",
      e.volonteDominer || "",
      e.solidariteRespect || "",
      e.leadershipPositionnement || "",
      e.engagementDur || "",
      e.concentrationReconcentration || "",
      e.preparationCompetition || "",
      e.obsEtatEsprit || "",
      e.evalEtatEsprit || "",
      (e.superpouvoirs || []).join(";"),
      e.globalRating || "",
      e.playerPhotoUrl || "",
      e.injured ? "OUI" : "NON",
    ]
      .map((v) => {
        const str = String(v)
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`
        }
        return str
      })
      .join(",")
  })

  const csvContent = [headers.join(","), ...rows].join("\n")
  const BOM = "\uFEFF"
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
}
