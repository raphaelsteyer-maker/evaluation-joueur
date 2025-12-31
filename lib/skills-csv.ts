import type { SkillsConfig } from "./skills-config"

export function exportSkillsConfigToCSV(config: SkillsConfig): string {
  const rows: string[] = []

  // Header
  rows.push('"Type","Sous-type","ID","Label","Description"')

  // Intelligence de jeu
  config.intelligenceJeu.forEach((skill) => {
    rows.push(`"Intelligence de jeu","","${skill.id}","${skill.label}","${skill.description || ""}"`)
  })

  // Manipulation
  config.manipulation.forEach((skill) => {
    rows.push(`"Manipulation","","${skill.id}","${skill.label}","${skill.description || ""}"`)
  })

  // Duel Offensif
  config.duelOffensif.forEach((skill) => {
    rows.push(`"Duel Offensif","","${skill.id}","${skill.label}","${skill.description || ""}"`)
  })

  // Défense
  config.defense.forEach((skill) => {
    rows.push(`"Défense","","${skill.id}","${skill.label}","${skill.description || ""}"`)
  })

  // État d'esprit
  config.etatEsprit.forEach((skill) => {
    rows.push(`"État d'esprit","","${skill.id}","${skill.label}","${skill.description || ""}"`)
  })

  // Superpouvoirs
  config.superpouvoirs.forEach((sp, index) => {
    rows.push(`"Superpouvoirs","","superpouvoir_${index}","${sp}",""`)
  })

  // Postes
  Object.entries(config.postes).forEach(([posteKey, skills]) => {
    skills.forEach((skill) => {
      rows.push(`"Poste","${posteKey}","${skill.id}","${skill.label}","${skill.description || ""}"`)
    })
  })

  return rows.join("\n")
}

export function importSkillsConfigFromCSV(csvContent: string): SkillsConfig {
  const lines = csvContent.split("\n")
  const config: SkillsConfig = {
    intelligenceJeu: [],
    manipulation: [],
    duelOffensif: [],
    defense: [],
    etatEsprit: [],
    superpouvoirs: [],
    postes: {},
  }

  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    // Parse CSV line (simple parser for quoted values)
    const values = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map((v) => v.replace(/^"|"$/g, "").trim()) || []

    if (values.length < 4) continue

    const [type, subType, id, label, description] = values

    if (type === "Intelligence de jeu") {
      config.intelligenceJeu.push({ id, label, description })
    } else if (type === "Manipulation") {
      config.manipulation.push({ id, label, description })
    } else if (type === "Duel Offensif") {
      config.duelOffensif.push({ id, label, description })
    } else if (type === "Défense") {
      config.defense.push({ id, label, description })
    } else if (type === "État d'esprit") {
      config.etatEsprit.push({ id, label, description })
    } else if (type === "Superpouvoirs") {
      config.superpouvoirs.push(label)
    } else if (type === "Poste" && subType) {
      if (!config.postes[subType]) {
        config.postes[subType] = []
      }
      config.postes[subType].push({ id, label, description })
    }
  }

  return config
}

export function downloadSkillsCSV(content: string, filename: string) {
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
