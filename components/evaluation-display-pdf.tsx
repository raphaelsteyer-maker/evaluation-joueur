"use client"

import type { PlayerEvaluation } from "@/lib/types"
import { loadSkillsConfig } from "@/lib/skills-config"
import { RadarChartComponent } from "@/components/radar-chart"
import { useEffect, useState } from "react"
import type { SubSkill } from "@/lib/types" // Assuming SubSkill type is defined in types.ts
import { formatDateSafe } from "@/lib/date-utils"

interface EvaluationDisplayForPDFProps {
  evaluation: PlayerEvaluation
}

export function EvaluationDisplayForPDF({ evaluation }: EvaluationDisplayForPDFProps) {
  const [skillsConfig, setSkillsConfig] = useState(loadSkillsConfig())

  useEffect(() => {
    setSkillsConfig(loadSkillsConfig())
  }, [])

  const getLogoForRating = (rating: number) => {
    const roundedRating = Math.round(rating)
    const logos: Record<number, string> = {
      1: "/images/rct-rouge.png",
      2: "/images/rct-gris.jpeg",
      3: "/images/rct-jaune.png",
      4: "/images/rct-vert.png",
      5: "/images/rct-bleu.png",
    }
    return logos[roundedRating] || logos[3]
  }

  const getAverageRating = () => {
    const ratings = [
      evaluation.evalJeu,
      evaluation.evalManipulation,
      evaluation.evalDuel,
      evaluation.evalDefense,
      evaluation.evalEtatEsprit,
    ].filter((r) => r !== undefined && r !== null) as number[]

    if (ratings.length === 0) return null
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length
    return avg.toFixed(1)
  }

  const avgRating = getAverageRating()

  const getPositionSkillLabel = (key: string): { category: string; description: string } => {
    console.log("[v0] Recherche skill pour key:", key)
    console.log("[v0] Position:", evaluation.position)

    const parts = key.split("_")
    if (parts.length < 3) {
      return { category: "Compétence", description: key }
    }

    // Extraire la catégorie (2ème partie après pos2)
    const categoryPart = parts[1].toLowerCase()
    let category = ""

    if (categoryPart.includes("melee")) category = "Mêlée"
    else if (categoryPart.includes("touche")) category = "Touche"
    else if (categoryPart.includes("ballon")) category = "Ballon porté"
    else if (categoryPart.includes("def")) category = "Défense"
    else if (categoryPart.includes("passe")) category = "Passe"
    else if (categoryPart.includes("pied")) category = "Jeu au pied"
    else if (categoryPart.includes("lancement") || categoryPart.includes("lancer")) category = "Lancement"
    else if (categoryPart.includes("pivot")) category = "Pivot"
    else if (categoryPart.includes("replacement")) category = "Replacement"
    else if (categoryPart.includes("reception")) category = "Réception"
    else if (categoryPart.includes("vitesse")) category = "Vitesse"
    else if (categoryPart.includes("orga")) category = "Organisation"
    else if (categoryPart.includes("chasse")) category = "Chasse"
    else if (categoryPart.includes("lift")) category = "Lift"
    else if (categoryPart.includes("sauteur")) category = "Sauteur"
    else if (categoryPart.includes("conduit")) category = "Conduite"
    else category = categoryPart.charAt(0).toUpperCase() + categoryPart.slice(1)

    // Extraire la description (parties restantes, en retirant la catégorie du début)
    const descriptionParts = parts
      .slice(1)
      .join("_")
      .replace(categoryPart, "")
      .split("_")
      .filter((p) => p)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(" ")

    return { category, description: descriptionParts || "Compétence" }
  }

  const renderPositionSkills = () => {
    const posNum = Number.parseInt(evaluation.position || "0")

    // Poste 2 (Talonneur)
    if (posNum === 2) {
      return (
        <>
          <div className="pdf-subskill-group">
            <div className="pdf-subskill-category">Mêlée</div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Gère son breakfoot, arrive à être et rester bas</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_meleeBas || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Jeu - Gagne l'impact</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_meleeImpact || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Poussée efficace</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_meleePousse || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Talonnage efficace</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_meleeTalonnage || 0}</span>
            </div>
          </div>
          <div className="pdf-subskill-group">
            <div className="pdf-subskill-category">Lancer en touche</div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Connaît l'annonce, la zone, le tempo</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_toucheAnnonce || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Lance en zone 1, 2, 3</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_toucheZone || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Lance efficacement</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_toucheLancer || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Conduit le ballon porté</span>
              <span className="pdf-subskill-value">: {evaluation.pos2_toucheBallon || 0}</span>
            </div>
          </div>
        </>
      )
    }

    // Postes 1 et 3 (Piliers)
    if (posNum === 1 || posNum === 3) {
      return (
        <>
          <div className="pdf-subskill-group">
            <div className="pdf-subskill-category">Mêlée</div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Arrive à être et rester bas</span>
              <span className="pdf-subskill-value">: {evaluation.pos13_meleeBas || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Jeu - Impact efficace</span>
              <span className="pdf-subskill-value">: {evaluation.pos13_meleeImpact || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Poussée efficace</span>
              <span className="pdf-subskill-value">: {evaluation.pos13_meleePousse || 0}</span>
            </div>
          </div>
          <div className="pdf-subskill-group">
            <div className="pdf-subskill-category">Touche</div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Efficacité au Lift</span>
              <span className="pdf-subskill-value">: {evaluation.pos13_toucheLift || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Lift - Maintient la structure</span>
              <span className="pdf-subskill-value">: {evaluation.pos13_toucheStructure || 0}</span>
            </div>
            <div className="pdf-subskill-item">
              <span className="pdf-subskill-label">Efficacité lift RCE</span>
              <span className="pdf-subskill-value">: {evaluation.pos13_toucheRCE || 0}</span>
            </div>
          </div>
        </>
      )
    }

    // Ajoutez les autres postes ici si nécessaire...
    return <div className="pdf-subskill-item">Aucune compétence spécifique</div>
  }

  const getSkillInfo = (category: keyof typeof skillsConfig, skillId: string) => {
    const skills = skillsConfig[category] as SubSkill[]
    const skill = skills?.find((s) => s.id === skillId)
    return skill || { id: skillId, label: skillId, description: undefined }
  }

  return (
    <div style={{ paddingTop: "10mm", background: "white" }}>
      <div className="pdf-page-container">
        {/* Ligne 1: NOM + EVALUATEUR + DATE + EVA GLOBALE */}
        <div className="pdf-header-row">
          <div className="pdf-header-info">
            <div className="pdf-info-item">
              <strong>NOM JOUEUR:</strong> {evaluation.playerName}
            </div>
            <div className="pdf-info-item">
              <strong>NOM EVALUATEUR:</strong> {evaluation.evaluator}
            </div>
            <div className="pdf-info-item">
              <strong>DATE:</strong> {formatDateSafe(evaluation.timestamp)}
            </div>
          </div>
          <div className="pdf-header-global">
            <strong>EVA GLOBALE</strong>
            {evaluation.globalRating > 0 && (
              <img
                src={getLogoForRating(evaluation.globalRating) || "/placeholder.svg"}
                alt={`Note ${evaluation.globalRating}`}
                className="pdf-logo-large"
              />
            )}
          </div>
        </div>

        {/* Ligne 2: PROFIL CIBLE + PHOTO + SUPER POUVOIR + MOYENNE */}
        <div className="pdf-top-row">
          <div className="pdf-radar-box">
            <h3 className="pdf-box-title">PROFIL CIBLE</h3>
            <RadarChartComponent evaluation={evaluation} compact />
          </div>

          <div className="pdf-photo-box">
            <h3 className="pdf-box-title">PHOTO</h3>
            {evaluation.playerPhotoUrl && (
              <img
                src={evaluation.playerPhotoUrl || "/placeholder.svg"}
                alt={evaluation.playerName}
                className="pdf-player-photo"
                loading="eager"
              />
            )}
          </div>

          <div className="pdf-summary-box">
            <div className="pdf-summary-item">
              <strong>SUPER POUVOIR</strong>
              <div className="pdf-summary-value">
                {evaluation.superpouvoirs && evaluation.superpouvoirs.length > 0
                  ? evaluation.superpouvoirs.join(", ")
                  : "Non défini"}
              </div>
            </div>
            <div className="pdf-summary-item">
              <strong>MOYENNE</strong>
              <div className="pdf-summary-value">{avgRating ? `${avgRating}/5` : "N/A"}</div>
            </div>
          </div>
        </div>

        {/* Lignes 3-5: Grille 2x3 des compétences */}
        <div className="pdf-competences-grid">
          {/* Ligne 3: Intelligence + Manipulation */}
          <div className="pdf-competence-card">
            <div className="pdf-competence-header">
              <h4 className="pdf-competence-title">INTELLIGENCE DE JEU</h4>
              {evaluation.evalJeu > 0 && (
                <img
                  src={getLogoForRating(evaluation.evalJeu) || "/placeholder.svg"}
                  alt="Logo"
                  className="pdf-logo-small"
                  loading="eager"
                />
              )}
            </div>
            <div className="pdf-subskills-list">
              {(() => {
                const jeuVert = getSkillInfo("intelligenceJeu", "jeuVert")
                const jeuRouge = getSkillInfo("intelligenceJeu", "jeuRouge")
                const lancementOff = getSkillInfo("intelligenceJeu", "lancementOff")
                const lancementDef = getSkillInfo("intelligenceJeu", "lancementDef")
                const rapportForce = getSkillInfo("intelligenceJeu", "rapportForce")

                return (
                  <>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{jeuVert.label}</div>
                      <div className="pdf-subskill-desc">
                        {jeuVert.description} : {evaluation.jeuVert || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{jeuRouge.label}</div>
                      <div className="pdf-subskill-desc">
                        {jeuRouge.description} : {evaluation.jeuRouge || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{lancementOff.label}</div>
                      <div className="pdf-subskill-desc">
                        {lancementOff.description} : {evaluation.lancementOff || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{lancementDef.label}</div>
                      <div className="pdf-subskill-desc">
                        {lancementDef.description} : {evaluation.lancementDef || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{rapportForce.label}</div>
                      <div className="pdf-subskill-desc">
                        {rapportForce.description} : {evaluation.rapportForce || 0}
                      </div>
                    </div>
                  </>
                )
              })()}
            </div>
            <div className="pdf-observation-box">
              <strong>OBSERVATION:</strong>
            </div>
          </div>

          <div className="pdf-competence-card">
            <div className="pdf-competence-header">
              <h4 className="pdf-competence-title">MANIPULATION</h4>
              {evaluation.evalManipulation > 0 && (
                <img
                  src={getLogoForRating(evaluation.evalManipulation) || "/placeholder.svg"}
                  alt="Logo"
                  className="pdf-logo-small"
                  loading="eager"
                />
              )}
            </div>
            <div className="pdf-subskills-list">
              {(() => {
                const passeGauche = getSkillInfo("manipulation", "passeGauche")
                const passeDroite = getSkillInfo("manipulation", "passeDroite")
                const offload = getSkillInfo("manipulation", "offload")

                return (
                  <>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{passeGauche.label}</div>
                      <div className="pdf-subskill-desc">: {evaluation.passeGauche || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{passeDroite.label}</div>
                      <div className="pdf-subskill-desc">: {evaluation.passeDroite || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{offload.label}</div>
                      <div className="pdf-subskill-desc">: {evaluation.offload || 0}</div>
                    </div>
                  </>
                )
              })()}
            </div>
            <div className="pdf-observation-box">
              <strong>OBSERVATION:</strong>
            </div>
          </div>

          {/* Ligne 4: Duel Off + Défense */}
          <div className="pdf-competence-card">
            <div className="pdf-competence-header">
              <h4 className="pdf-competence-title">DUEL OFFENSIF</h4>
              {evaluation.evalDuel > 0 && (
                <img
                  src={getLogoForRating(evaluation.evalDuel) || "/placeholder.svg"}
                  alt="Logo"
                  className="pdf-logo-small"
                  loading="eager"
                />
              )}
            </div>
            <div className="pdf-subskills-list">
              {(() => {
                const joueDuel = getSkillInfo("duelOffensif", "joueDuel")
                const gagneContacts = getSkillInfo("duelOffensif", "gagneContacts")
                const joueDebout = getSkillInfo("duelOffensif", "joueDebout")
                const attitudeSol = getSkillInfo("duelOffensif", "attitudeSol")
                const soutien = getSkillInfo("duelOffensif", "soutien")

                return (
                  <>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{joueDuel.label}</div>
                      <div className="pdf-subskill-desc">
                        {joueDuel.description} : {evaluation.joueDuel || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{gagneContacts.label}</div>
                      <div className="pdf-subskill-desc">
                        {gagneContacts.description} : {evaluation.gagneContacts || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{joueDebout.label}</div>
                      <div className="pdf-subskill-desc">: {evaluation.joueDebout || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{attitudeSol.label}</div>
                      <div className="pdf-subskill-desc">
                        {attitudeSol.description} : {evaluation.attitudeSol || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{soutien.label}</div>
                      <div className="pdf-subskill-desc">: {evaluation.soutien || 0}</div>
                    </div>
                  </>
                )
              })()}
            </div>
            <div className="pdf-observation-box">
              <strong>OBSERVATION:</strong>
            </div>
          </div>

          <div className="pdf-competence-card">
            <div className="pdf-competence-header">
              <h4 className="pdf-competence-title">DÉFENSE</h4>
              {evaluation.evalDefense > 0 && (
                <img
                  src={getLogoForRating(evaluation.evalDefense) || "/placeholder.svg"}
                  alt="Logo"
                  className="pdf-logo-small"
                  loading="eager"
                />
              )}
            </div>
            <div className="pdf-subskills-list">
              {(() => {
                const identifieRole = getSkillInfo("defense", "identifieRole")
                const chop = getSkillInfo("defense", "chop")
                const plaqueurBas = getSkillInfo("defense", "plaqueurBas")
                const contest = getSkillInfo("defense", "contest")
                const chasse = getSkillInfo("defense", "chasse")

                return (
                  <>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{identifieRole?.label || "Identifie vite son rôle"}</div>
                      {identifieRole?.description && (
                        <div className="pdf-subskill-desc">{identifieRole.description}</div>
                      )}
                      <div className="pdf-subskill-value">: {evaluation.identifieRole || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{chop?.label || "Fait tomber vite et vite debout"}</div>
                      {chop?.description && <div className="pdf-subskill-desc">{chop.description}</div>}
                      <div className="pdf-subskill-value">: {evaluation.chop || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{plaqueurBas?.label || "Plaqueur bas"}</div>
                      {plaqueurBas?.description && <div className="pdf-subskill-desc">{plaqueurBas.description}</div>}
                      <div className="pdf-subskill-value">: {evaluation.plaqueurBas || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{contest?.label || "Contest utile"}</div>
                      {contest?.description && <div className="pdf-subskill-desc">{contest.description}</div>}
                      <div className="pdf-subskill-value">: {evaluation.contest || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{chasse?.label || "Sur chasse"}</div>
                      {chasse?.description && <div className="pdf-subskill-desc">{chasse.description}</div>}
                      <div className="pdf-subskill-value">: {evaluation.chasse || 0}</div>
                    </div>
                  </>
                )
              })()}
            </div>
            <div className="pdf-observation-box">
              <strong>OBSERVATION:</strong>
            </div>
          </div>

          {/* Ligne 5: Jeu au Poste + État d'esprit */}
          <div className="pdf-competence-card">
            <div className="pdf-competence-header">
              <h4 className="pdf-competence-title">JEU AU POSTE</h4>
              {evaluation.evalPoste > 0 && (
                <img
                  src={getLogoForRating(evaluation.evalPoste) || "/placeholder.svg"}
                  alt="Logo"
                  className="pdf-logo-small"
                  loading="eager"
                />
              )}
            </div>
            <div className="pdf-subskills-list">{renderPositionSkills()}</div>
            <div className="pdf-observation-box">
              <strong>OBSERVATION:</strong>
            </div>
          </div>

          <div className="pdf-competence-card">
            <div className="pdf-competence-header">
              <h4 className="pdf-competence-title">ÉTAT D'ESPRIT</h4>
              {evaluation.evalEtatEsprit > 0 && (
                <img
                  src={getLogoForRating(evaluation.evalEtatEsprit) || "/placeholder.svg"}
                  alt="Logo"
                  className="pdf-logo-small"
                  loading="eager"
                />
              )}
            </div>
            <div className="pdf-subskills-list">
              {(() => {
                const volonteDominer = getSkillInfo("etatEsprit", "volonteDominer")
                const solidarite = getSkillInfo("etatEsprit", "solidariteRespect")
                const leadership = getSkillInfo("etatEsprit", "leadershipPositionnement")
                const engagement = getSkillInfo("etatEsprit", "engagementDur")
                const concentration = getSkillInfo("etatEsprit", "concentrationReconcentration")
                const preparation = getSkillInfo("etatEsprit", "preparationCompetition")

                return (
                  <>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">
                        {volonteDominer?.label || "Volonté de dominer son adversaire"}
                      </div>
                      <div className="pdf-subskill-desc">: {evaluation.etatEsprit?.volonteDominer || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{solidarite?.label || "Solidarité/Respect"}</div>
                      <div className="pdf-subskill-desc">: {evaluation.etatEsprit?.solidariteRespect || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">
                        {leadership?.label || "Leadership/Positionnement efficace"}
                      </div>
                      <div className="pdf-subskill-desc">: {evaluation.etatEsprit?.leadershipPositionnement || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">{engagement?.label || "Engagement/Dur au mal"}</div>
                      <div className="pdf-subskill-desc">: {evaluation.etatEsprit?.engagementDur || 0}</div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">
                        {concentration?.label || "Concentration/Reconcentration"}
                      </div>
                      <div className="pdf-subskill-desc">
                        : {evaluation.etatEsprit?.concentrationReconcentration || 0}
                      </div>
                    </div>
                    <div className="pdf-subskill-item">
                      <div className="pdf-subskill-label">
                        {preparation?.label || "Préparation à la compétition/gestion des émotions"}
                      </div>
                      <div className="pdf-subskill-desc">: {evaluation.etatEsprit?.preparationCompetition || 0}</div>
                    </div>
                  </>
                )
              })()}
            </div>
            <div className="pdf-observation-box">
              <strong>OBSERVATION:</strong>
            </div>
          </div>
        </div>

        <div className="pdf-general-observation">
          <strong>OBSERVATION GÉNÉRALE:</strong>
          <div className="pdf-observation-content"></div>
        </div>
      </div>
    </div>
  )
}

export default EvaluationDisplayForPDF
