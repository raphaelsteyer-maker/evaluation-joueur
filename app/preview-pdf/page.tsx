"use client"

import { useEffect, useState } from "react"
import { EvaluationDisplayForPDF } from "@/components/evaluation-display-pdf"
import type { PlayerEvaluation } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function PreviewPDFPage() {
  const [evaluations, setEvaluations] = useState<PlayerEvaluation[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const router = useRouter()

  useEffect(() => {
    // Récupérer la catégorie depuis l'URL ou localStorage
    const params = new URLSearchParams(window.location.search)
    const category = params.get("category") || localStorage.getItem("preview_category") || ""

    setSelectedCategory(category)

    const stored = localStorage.getItem("rct_evaluations")
    if (stored) {
      const allEvals: PlayerEvaluation[] = JSON.parse(stored)
      const filtered = category && category !== "all" ? allEvals.filter((e) => e.category === category) : allEvals
      setEvaluations(filtered.slice(0, 10)) // Max 10 évaluations pour la prévisualisation
    }
  }, [])

  const handlePrint = () => {
    window.print()
  }

  if (evaluations.length === 0) {
    return (
      <div className="container mx-auto p-8 space-y-4">
        <Button onClick={() => router.back()} variant="outline" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold mb-4">Prévisualisation PDF</h1>
        <p>Aucune évaluation disponible{selectedCategory && ` pour la catégorie "${selectedCategory}"`}.</p>
        <p className="text-sm text-muted-foreground">
          Retournez à la liste et créez une évaluation ou changez de catégorie.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Barre d'outils (cachée à l'impression) */}
      <div className="screen-only bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.back()} variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div>
                <h1 className="text-xl font-bold">Prévisualisation PDF</h1>
                <p className="text-sm text-muted-foreground">
                  {evaluations.length} évaluation(s)
                  {selectedCategory && selectedCategory !== "all" && ` - Catégorie: ${selectedCategory}`}
                </p>
              </div>
            </div>
            <Button onClick={handlePrint} className="flex items-center gap-2">
              <Printer className="h-4 w-4" />
              Imprimer / Sauvegarder PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Contenu PDF */}
      <div className="pdf-export-view p-8">
        {evaluations.map((evaluation, index) => (
          <div key={evaluation.id} className={index < evaluations.length - 1 ? "pdf-page-break" : ""}>
            <EvaluationDisplayForPDF evaluation={evaluation} allEvaluations={evaluations} />
          </div>
        ))}
      </div>
    </div>
  )
}
