"use client"

import { RatingInput } from "@/components/rating-input"

interface PositionSpecificFieldsProps {
  position: string
  formData: any
  updateField: (field: string, value: any) => void
}

export function PositionSpecificFields({ position, formData, updateField }: PositionSpecificFieldsProps) {
  const posNum = Number.parseInt(position)

  const renderEvalPoste = () => (
    <div className="mt-6 rounded-lg border-2 border-primary/30 p-4 space-y-4 bg-primary/5">
      <h4 className="font-semibold text-base text-primary">Évaluation globale du poste</h4>
      <RatingInput
        label="Évaluation globale Spécificités du poste"
        value={formData.evalPoste || 0}
        onChange={(v) => updateField("evalPoste", v)}
      />
    </div>
  )

  // Postes 1 et 3 (Piliers)
  if (posNum === 1 || posNum === 3) {
    return (
      <div className="grid gap-6">
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Mêlée</h4>
          <RatingInput
            label="Arrive à être et rester bas"
            value={formData.pos13_meleeBas}
            onChange={(v) => updateField("pos13_meleeBas", v)}
          />
          <RatingInput
            label="Jeu - Impact efficace"
            value={formData.pos13_meleeImpact}
            onChange={(v) => updateField("pos13_meleeImpact", v)}
          />
          <RatingInput
            label="Poussée efficace"
            description="Ne se déforme pas, pousse droit, conserve les liaisons"
            value={formData.pos13_meleePousse}
            onChange={(v) => updateField("pos13_meleePousse", v)}
          />
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Touche</h4>
          <RatingInput
            label="Efficacité au Lift"
            value={formData.pos13_toucheLift}
            onChange={(v) => updateField("pos13_toucheLift", v)}
          />
          <RatingInput
            label="Lift - Maintient la structure sur ballon porté"
            value={formData.pos13_toucheStructure}
            onChange={(v) => updateField("pos13_toucheStructure", v)}
          />
          <RatingInput
            label="Efficacité lift RCE"
            value={formData.pos13_toucheRCE}
            onChange={(v) => updateField("pos13_toucheRCE", v)}
          />
        </div>
        {renderEvalPoste()}
      </div>
    )
  }

  // Poste 2 (Talonneur)
  if (posNum === 2) {
    return (
      <div className="grid gap-6">
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Mêlée</h4>
          <RatingInput
            label="Gère son breakfoot, arrive à être et rester bas"
            value={formData.pos2_meleeBas}
            onChange={(v) => updateField("pos2_meleeBas", v)}
          />
          <RatingInput
            label="Jeu - Gagne l'impact"
            value={formData.pos2_meleeImpact}
            onChange={(v) => updateField("pos2_meleeImpact", v)}
          />
          <RatingInput
            label="Poussée efficace"
            description="Ne se déforme pas, pousse droit, conserve les liaisons"
            value={formData.pos2_meleePousse}
            onChange={(v) => updateField("pos2_meleePousse", v)}
          />
          <RatingInput
            label="Talonnage efficace"
            value={formData.pos2_meleeTalonnage}
            onChange={(v) => updateField("pos2_meleeTalonnage", v)}
          />
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Lancer en touche</h4>
          <RatingInput
            label="Connaît l'annonce, la zone, le tempo"
            value={formData.pos2_toucheAnnonce}
            onChange={(v) => updateField("pos2_toucheAnnonce", v)}
          />
          <RatingInput
            label="Lance en zone 1, 2, 3"
            value={formData.pos2_toucheZone}
            onChange={(v) => updateField("pos2_toucheZone", v)}
          />
          <RatingInput
            label="Lance efficacement"
            description="Lobé ou tendu, en avançant, en reculant"
            value={formData.pos2_toucheLancer}
            onChange={(v) => updateField("pos2_toucheLancer", v)}
          />
          <RatingInput
            label="Conduit le ballon porté"
            value={formData.pos2_toucheBallon}
            onChange={(v) => updateField("pos2_toucheBallon", v)}
          />
        </div>
        {renderEvalPoste()}
      </div>
    )
  }

  // Postes 4 et 5 (Deuxième ligne)
  if (posNum === 4 || posNum === 5) {
    return (
      <div className="grid gap-6">
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Touche</h4>
          <RatingInput
            label="Pertinence des annonces et/ou Compréhension"
            value={formData.pos45_toucheAnnonce}
            onChange={(v) => updateField("pos45_toucheAnnonce", v)}
          />
          <RatingInput
            label="Sauteur - Efficace en Z1, Z2, Z3"
            value={formData.pos45_toucheSauteur}
            onChange={(v) => updateField("pos45_toucheSauteur", v)}
          />
          <RatingInput
            label="Sauteur - Lift efficace"
            value={formData.pos45_toucheLift}
            onChange={(v) => updateField("pos45_toucheLift", v)}
          />
          <RatingInput
            label="Sauteur - Efficace en RCE"
            value={formData.pos45_toucheRCE}
            onChange={(v) => updateField("pos45_toucheRCE", v)}
          />
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Mêlée</h4>
          <RatingInput
            label="Poussée efficace"
            description="Ne se déforme pas, pousse droit, conserve les liaisons"
            value={formData.pos45_meleePousse}
            onChange={(v) => updateField("pos45_meleePousse", v)}
          />
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Ballon porté</h4>
          <RatingInput
            label="Efficace au lift"
            value={formData.pos45_ballonLift}
            onChange={(v) => updateField("pos45_ballonLift", v)}
          />
          <RatingInput
            label="Saute efficacement"
            value={formData.pos45_ballonSaute}
            onChange={(v) => updateField("pos45_ballonSaute", v)}
          />
        </div>
        {renderEvalPoste()}
      </div>
    )
  }

  // Postes 6 et 7 (Troisième ligne aile)
  if (posNum === 6 || posNum === 7) {
    return (
      <div className="grid gap-6">
        <RatingInput
          label="Touche - Efficace au lift"
          value={formData.pos67_toucheLift}
          onChange={(v) => updateField("pos67_toucheLift", v)}
        />
        <RatingInput
          label="Touche - Sauteur efficace"
          value={formData.pos67_toucheSauteur}
          onChange={(v) => updateField("pos67_toucheSauteur", v)}
        />
        <RatingInput
          label="Mêlée - Poussée efficace"
          description="Ne se déforme pas, pousse droit, conserve les liaisons"
          value={formData.pos67_meleePousse}
          onChange={(v) => updateField("pos67_meleePousse", v)}
        />
        <RatingInput
          label="Défend le 1er rideau"
          description="Connecte 8 et 9"
          value={formData.pos67_defRideau}
          onChange={(v) => updateField("pos67_defRideau", v)}
        />
        {renderEvalPoste()}
      </div>
    )
  }

  // Poste 8 (Troisième ligne centre)
  if (posNum === 8) {
    return (
      <div className="grid gap-6">
        <RatingInput
          label="Contrôle le ballon en mêlée"
          description="Pied et main"
          value={formData.pos8_meleeControle}
          onChange={(v) => updateField("pos8_meleeControle", v)}
        />
        <RatingInput
          label="Touche - Efficace au lift"
          value={formData.pos8_toucheLift}
          onChange={(v) => updateField("pos8_toucheLift", v)}
        />
        <RatingInput
          label="Touche - Sauteur efficace"
          value={formData.pos8_toucheSauteur}
          onChange={(v) => updateField("pos8_toucheSauteur", v)}
        />
        <RatingInput
          label="Défend le 1er rideau"
          description="Connecte 6, 7 et 9"
          value={formData.pos8_defRideau}
          onChange={(v) => updateField("pos8_defRideau", v)}
        />
        {renderEvalPoste()}
      </div>
    )
  }

  // Poste 9 (Demi de mêlée)
  if (posNum === 9) {
    return (
      <div className="grid gap-6">
        <RatingInput
          label="Passe précise et rapide du sol au près et au loin"
          value={formData.pos9_passeSol}
          onChange={(v) => updateField("pos9_passeSol", v)}
        />
        <RatingInput
          label="Passe joue"
          description="Après un ou plusieurs pas chassés/coordination à l'appui"
          value={formData.pos9_passeJoue}
          onChange={(v) => updateField("pos9_passeJoue", v)}
        />
        <RatingInput
          label="Introduit en mêlée"
          description="Efficace et pertinent"
          value={formData.pos9_meleeIntro}
          onChange={(v) => updateField("pos9_meleeIntro", v)}
        />
        <RatingInput
          label="Box kick (ou Boitillon)"
          value={formData.pos9_boxKick}
          onChange={(v) => updateField("pos9_boxKick", v)}
        />
        <RatingInput
          label="1er rideau de défense"
          value={formData.pos9_defRideau}
          onChange={(v) => updateField("pos9_defRideau", v)}
        />
        {renderEvalPoste()}
      </div>
    )
  }

  // Postes 10, 12, 13 et 12/13 (Demi d'ouverture et Centres)
  if (posNum === 10 || posNum === 12 || posNum === 13 || position === "12/13") {
    return (
      <div className="grid gap-6">
        <RatingInput
          label="Lancement du jeu"
          description="Connaît et applique les organisations et espaces de jeu"
          value={formData.pos12_lancementJeu || formData.pos10_lancementJeu}
          onChange={(v) => updateField(posNum === 10 ? "pos10_lancementJeu" : "pos12_lancementJeu", v)}
        />
        <RatingInput
          label="Pivot défensif"
          description="Adapte la défense (ligne, montée, pression)"
          value={formData.pos12_pivotDef || formData.pos10_pivotDef}
          onChange={(v) => updateField(posNum === 10 ? "pos10_pivotDef" : "pos12_pivotDef", v)}
        />
        <RatingInput
          label="Jeu au pied tactique court"
          value={formData.pos12_piedCourt || formData.pos10_piedCourt}
          onChange={(v) => updateField(posNum === 10 ? "pos10_piedCourt" : "pos12_piedCourt", v)}
        />
        <RatingInput
          label="Jeu au pied tactique de débordement"
          value={formData.pos12_piedDebord || formData.pos10_piedDebord}
          onChange={(v) => updateField(posNum === 10 ? "pos10_piedDebord" : "pos12_piedDebord", v)}
        />
        <RatingInput
          label="Jeu au pied de sortie de camp"
          value={formData.pos12_piedSortie || formData.pos10_piedSortie}
          onChange={(v) => updateField(posNum === 10 ? "pos10_piedSortie" : "pos12_piedSortie", v)}
        />
        {renderEvalPoste()}
      </div>
    )
  }

  // Postes 11 et 14 (Ailiers)
  if (posNum === 11 || posNum === 14) {
    return (
      <div className="grid gap-6">
        <RatingInput
          label="Qualité de replacement après coup de pied adverse"
          value={formData.pos1114_replacement}
          onChange={(v) => updateField("pos1114_replacement", v)}
        />
        <RatingInput
          label="Réception/relance/contre-attaque"
          description="Coordination/confiance"
          value={formData.pos1114_reception}
          onChange={(v) => updateField("pos1114_reception", v)}
        />
        <RatingInput
          label="Vitesse et explosivité"
          value={formData.pos1114_vitesse}
          onChange={(v) => updateField("pos1114_vitesse", v)}
        />
        <RatingInput
          label="Organisation de la ligne défensive arrière"
          value={formData.pos1114_orgaDef}
          onChange={(v) => updateField("pos1114_orgaDef", v)}
        />
        <RatingInput
          label="Chasse du jeu au pied"
          description="Replacements, connecte, cible, vitesse"
          value={formData.pos1114_chasse}
          onChange={(v) => updateField("pos1114_chasse", v)}
        />
        {renderEvalPoste()}
      </div>
    )
  }

  // Poste 15 (Arrière)
  if (posNum === 15) {
    return (
      <div className="grid gap-6">
        <RatingInput
          label="Qualité de replacement après coup de pied adverse"
          value={formData.pos15_replacement}
          onChange={(v) => updateField("pos15_replacement", v)}
        />
        <RatingInput
          label="Réception/relance/contre-attaque"
          description="Coordination/confiance"
          value={formData.pos15_reception}
          onChange={(v) => updateField("pos15_reception", v)}
        />
        <RatingInput
          label="Vitesse et explosivité"
          value={formData.pos15_vitesse}
          onChange={(v) => updateField("pos15_vitesse", v)}
        />
        <RatingInput
          label="Organisation de la ligne défensive arrière"
          description="Parle/positionne/anticipe"
          value={formData.pos15_orgaDef}
          onChange={(v) => updateField("pos15_orgaDef", v)}
        />
        <RatingInput
          label="Chasse du jeu au pied"
          description="Replacements, connecte, cible, vitesse"
          value={formData.pos15_chasse}
          onChange={(v) => updateField("pos15_chasse", v)}
        />
        <RatingInput
          label="Jeu au pied de renvoi"
          description="Sur ballon qui roule, tape en chandelle ou coup de pied de sortie"
          value={formData.pos15_piedRenvoi}
          onChange={(v) => updateField("pos15_piedRenvoi", v)}
        />
        {renderEvalPoste()}
      </div>
    )
  }

  // Si aucun poste valide n'est sélectionné
  return (
    <div className="text-center py-8 text-muted-foreground">
      <p>Veuillez sélectionner un poste (1-15) pour afficher les spécificités</p>
    </div>
  )
}
