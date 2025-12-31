"use client"

import { EvaluationDisplayForPDF } from "@/components/evaluation-display-pdf"
import type { PlayerEvaluation } from "@/lib/types"

export default function ExamplePDFPage() {
  const exampleEvaluation: PlayerEvaluation = {
    id: "example-1",
    playerName: "DUPONT JEAN",
    evaluator: "Coach Martin",
    category: "U18",
    position: "9",
    timestamp: new Date().toISOString(),
    playerPhotoUrl: "/images/rct-bleu.jpg",

    // Notes globales
    evalJeu: 4,
    evalManipulation: 3,
    evalDuel: 4,
    evalDefense: 3,
    evalPoste: 4,
    evalEtatEsprit: 5,
    globalRating: 3.83,

    // Intelligence de jeu (sous-compétences)
    jeuVert: 4,
    jeuRouge: 3,
    lancementOff: 4,
    lancementDef: 4,
    rapportForce: 4,

    // Manipulation
    passeGauche: 3,
    passeDroite: 3,
    offload: 4,

    // Duel Offensif
    joueDuel: 4,
    gagneContacts: 4,
    joueDebout: 3,
    attitudeSol: 4,
    soutien: 4,

    // Défense
    plaquage: 3,
    pressing: 3,

    // État d'esprit
    etatEsprit: {
      volonteDominer: 5,
      solidarite: 5,
      leadership: 4,
    },

    // Spécificités poste (exemple demi de mêlée)
    positionSpecifics: {
      "passe-transmission": 4,
      "jeu-au-pied": 3,
      "vitesse-transmission": 4,
      "lecture-jeu": 4,
    },

    superpower: "Excellente lecture du jeu et capacité à accélérer le tempo",
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto mb-8 screen-only">
        <h1 className="text-3xl font-bold mb-4">Exemple de PDF - Fiche d'Évaluation</h1>
        <p className="text-muted-foreground mb-4">
          Ceci est un aperçu du layout PDF. Utilisez Ctrl+P (Cmd+P sur Mac) pour voir le rendu final d'impression.
        </p>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
        >
          Imprimer / Sauvegarder en PDF
        </button>
      </div>

      <div className="bg-white pdf-export-view">
        <EvaluationDisplayForPDF evaluation={exampleEvaluation} allEvaluations={[exampleEvaluation]} />
      </div>
    </div>
  )
}
