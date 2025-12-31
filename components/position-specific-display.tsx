"use client"

import { Label } from "@/components/ui/label"

interface PositionSpecificDisplayProps {
  position: string
  formData: any
}

export function PositionSpecificDisplay({ position, formData }: PositionSpecificDisplayProps) {
  const posNum = Number.parseInt(position)

  const displayRating = (value: number | undefined) => {
    return value !== undefined && value > 0 ? `${value}/5` : "Non évalué"
  }

  // Postes 1 et 3 (Piliers)
  if (posNum === 1 || posNum === 3) {
    return (
      <div className="grid gap-6">
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Mêlée</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Arrive à être et rester bas</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos13_meleeBas)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Jeu - Impact efficace</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos13_meleeImpact)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Poussée efficace</Label>
            <p className="text-xs text-muted-foreground/70">Ne se déforme pas, pousse droit, conserve les liaisons</p>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos13_meleePousse)}</p>
          </div>
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Touche</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Efficacité au Lift</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos13_toucheLift)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Lift - Maintient la structure sur ballon porté</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos13_toucheStructure)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Efficacité lift RCE</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos13_toucheRCE)}</p>
          </div>
        </div>
      </div>
    )
  }

  // Poste 2 (Talonneur)
  if (posNum === 2) {
    return (
      <div className="grid gap-6">
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Mêlée</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Gère son breakfoot, arrive à être et rester bas</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_meleeBas)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Jeu - Gagne l'impact</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_meleeImpact)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Poussée efficace</Label>
            <p className="text-xs text-muted-foreground/70">Ne se déforme pas, pousse droit, conserve les liaisons</p>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_meleePousse)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Talonnage efficace</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_meleeTalonnage)}</p>
          </div>
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Lancer en touche</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Connaît l'annonce, la zone, le tempo</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_toucheAnnonce)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Lance en zone 1, 2, 3</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_toucheZone)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Lance efficacement</Label>
            <p className="text-xs text-muted-foreground/70">Lobé ou tendu, en avançant, en reculant</p>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_toucheLancer)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Conduit le ballon porté</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos2_toucheBallon)}</p>
          </div>
        </div>
      </div>
    )
  }

  // Postes 4 et 5 (Deuxième ligne)
  if (posNum === 4 || posNum === 5) {
    return (
      <div className="grid gap-6">
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Touche</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Pertinence des annonces et/ou Compréhension</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_toucheAnnonce)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Sauteur - Efficace en Z1, Z2, Z3</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_toucheSauteur)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Sauteur - Lift efficace</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_toucheLift)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Sauteur - Efficace en RCE</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_toucheRCE)}</p>
          </div>
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Mêlée</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Poussée efficace</Label>
            <p className="text-xs text-muted-foreground/70">Ne se déforme pas, pousse droit, conserve les liaisons</p>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_meleePousse)}</p>
          </div>
        </div>
        <div className="rounded-lg border p-4 space-y-4 bg-muted/20">
          <h4 className="font-semibold text-sm text-muted-foreground">Ballon porté</h4>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Efficace au lift</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_ballonLift)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Saute efficacement</Label>
            <p className="text-sm text-muted-foreground">{displayRating(formData.pos45_ballonSaute)}</p>
          </div>
        </div>
      </div>
    )
  }

  // Postes 6 et 7 (Troisième ligne aile)
  if (posNum === 6 || posNum === 7) {
    return (
      <div className="grid gap-6">
        <div className="space-y-1">
          <Label className="text-sm font-medium">Touche - Efficace au lift</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos67_toucheLift)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Touche - Sauteur efficace</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos67_toucheSauteur)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Mêlée - Poussée efficace</Label>
          <p className="text-xs text-muted-foreground/70">Ne se déforme pas, pousse droit, conserve les liaisons</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos67_meleePousse)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Défend le 1er rideau</Label>
          <p className="text-xs text-muted-foreground/70">Connecte 8 et 9</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos67_defRideau)}</p>
        </div>
      </div>
    )
  }

  // Poste 8 (Troisième ligne centre)
  if (posNum === 8) {
    return (
      <div className="grid gap-6">
        <div className="space-y-1">
          <Label className="text-sm font-medium">Contrôle le ballon en mêlée</Label>
          <p className="text-xs text-muted-foreground/70">Pied et main</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos8_meleeControle)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Touche - Efficace au lift</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos8_toucheLift)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Touche - Sauteur efficace</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos8_toucheSauteur)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Défend le 1er rideau</Label>
          <p className="text-xs text-muted-foreground/70">Connecte 6, 7 et 9</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos8_defRideau)}</p>
        </div>
      </div>
    )
  }

  // Poste 9 (Demi de mêlée)
  if (posNum === 9) {
    return (
      <div className="grid gap-6">
        <div className="space-y-1">
          <Label className="text-sm font-medium">Passe précise et rapide du sol au près et au loin</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos9_passeSol)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Passe joue</Label>
          <p className="text-xs text-muted-foreground/70">Après un ou plusieurs pas chassés/coordination à l'appui</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos9_passeJoue)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Introduit en mêlée</Label>
          <p className="text-xs text-muted-foreground/70">Efficace et pertinent</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos9_meleeIntro)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Box kick (ou Boitillon)</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos9_boxKick)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">1er rideau de défense</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos9_defRideau)}</p>
        </div>
      </div>
    )
  }

  // Poste 10 (Demi d'ouverture)
  if (posNum === 10) {
    return (
      <div className="grid gap-6">
        <div className="space-y-1">
          <Label className="text-sm font-medium">Lancement du jeu</Label>
          <p className="text-xs text-muted-foreground/70">Connaît et applique les organisations et espaces de jeu</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos10_lancementJeu)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Pivot défensif</Label>
          <p className="text-xs text-muted-foreground/70">Adapte la défense (ligne, montée, pression)</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos10_pivotDef)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Jeu au pied tactique court</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos10_piedCourt)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Jeu au pied tactique de débordement</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos10_piedDebord)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Jeu au pied de sortie de camp</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos10_piedSortie)}</p>
        </div>
      </div>
    )
  }

  // Postes 11 et 14 (Ailiers)
  if (posNum === 11 || posNum === 14) {
    return (
      <div className="grid gap-6">
        <div className="space-y-1">
          <Label className="text-sm font-medium">Qualité de replacement après coup de pied adverse</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos1114_replacement)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Réception/relance/contre-attaque</Label>
          <p className="text-xs text-muted-foreground/70">Coordination/confiance</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos1114_reception)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Vitesse et explosivité</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos1114_vitesse)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Organisation de la ligne défensive arrière</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos1114_orgaDef)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Chasse du jeu au pied</Label>
          <p className="text-xs text-muted-foreground/70">Replacements, connecte, cible, vitesse</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos1114_chasse)}</p>
        </div>
      </div>
    )
  }

  // Poste 15 (Arrière)
  if (posNum === 15) {
    return (
      <div className="grid gap-6">
        <div className="space-y-1">
          <Label className="text-sm font-medium">Qualité de replacement après coup de pied adverse</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos15_replacement)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Réception/relance/contre-attaque</Label>
          <p className="text-xs text-muted-foreground/70">Coordination/confiance</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos15_reception)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Vitesse et explosivité</Label>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos15_vitesse)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Organisation de la ligne défensive arrière</Label>
          <p className="text-xs text-muted-foreground/70">Parle/positionne/anticipe</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos15_orgaDef)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Chasse du jeu au pied</Label>
          <p className="text-xs text-muted-foreground/70">Replacements, connecte, cible, vitesse</p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos15_chasse)}</p>
        </div>
        <div className="space-y-1">
          <Label className="text-sm font-medium">Jeu au pied de renvoi</Label>
          <p className="text-xs text-muted-foreground/70">
            Sur ballon qui roule, tape en chandelle ou coup de pied de sortie
          </p>
          <p className="text-sm text-muted-foreground">{displayRating(formData.pos15_piedRenvoi)}</p>
        </div>
      </div>
    )
  }

  // Si aucun poste valide n'est sélectionné
  return null
}
