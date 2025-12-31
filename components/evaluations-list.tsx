"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { PlayerEvaluation } from "@/lib/types"
import { Edit, Trash2, User, Calendar, TrendingUp, BarChart3, Download, FileText, Printer } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { RadarChartComponent } from "@/components/radar-chart"
import { useState, useEffect } from "react"
import Image from "next/image"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { loadAboveAverageConfig } from "@/lib/above-average-config"
import { calculateAboveAverage } from "@/lib/above-average-calculator"
import type { AboveAverageConfig } from "@/lib/types"
import { EvaluationDisplayForPDF } from "@/components/evaluation-display-pdf"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { formatDateSafe } from "@/lib/date-utils"

interface EvaluationsListProps {
  evaluations: PlayerEvaluation[]
  onEdit: (evaluation: PlayerEvaluation) => void
  onDelete: (id: string) => void
  onDisplay: (evaluation: PlayerEvaluation, allEvaluations: PlayerEvaluation[]) => void
}

export function EvaluationsList({ evaluations, onEdit, onDelete, onDisplay }: EvaluationsListProps) {
  const [showRadar, setShowRadar] = useState<Record<string, boolean>>({})
  const [selectedDateByPlayer, setSelectedDateByPlayer] = useState<Record<string, string>>({})
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [aboveConfig, setAboveConfig] = useState<AboveAverageConfig>({
    enabled: true,
    modes: {
      global: false,
      category: false,
      position: false,
      ownAverage: false,
    },
  })
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [evaluationsToExport, setEvaluationsToExport] = useState<PlayerEvaluation[]>([])

  useEffect(() => {
    setAboveConfig(loadAboveAverageConfig())
  }, [])

  const formatDate = (dateString: string) => {
    return formatDateSafe(dateString)
  }

  const parseTimestamp = (timestamp: string): Date => {
    const parts = timestamp.split(" ")
    if (parts.length === 2) {
      const [datePart, timePart] = parts
      const [day, month, year] = datePart.split("/")
      const isoDate = `${year}-${month}-${day}T${timePart}`
      return new Date(isoDate)
    }
    return new Date(timestamp)
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Gaudermen: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      Alamercery: "bg-green-500/10 text-green-500 border-green-500/20",
      Crabos: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      Cadettes: "bg-pink-500/10 text-pink-500 border-pink-500/20",
    }
    return colors[category] || "bg-muted text-muted-foreground"
  }

  const getLogoForRating = (rating: number) => {
    const roundedRating = Math.round(rating)
    const logos: Record<number, string> = {
      1: "/images/rct-rouge.png",
      2: "/images/rct-gris.png",
      3: "/images/rct-jaune.png",
      4: "/images/rct-vert.png",
      5: "/images/rct-bleu.png",
    }
    return logos[roundedRating] || logos[3]
  }

  const getAverageRating = (evaluation: PlayerEvaluation) => {
    const ratings = [
      evaluation.evalJeu,
      evaluation.evalManipulation,
      evaluation.evalDuel,
      evaluation.evalDefense,
    ].filter((r) => r !== undefined && r !== null) as number[]

    if (ratings.length === 0) return null
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length
    return avg.toFixed(1)
  }

  const groupedByPlayer = evaluations.reduce(
    (acc, evaluation) => {
      const key = evaluation.playerName
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(evaluation)
      return acc
    },
    {} as Record<string, PlayerEvaluation[]>,
  )

  const displayedEvaluations = Object.entries(groupedByPlayer).map(([playerName, playerEvaluations]) => {
    const sorted = [...playerEvaluations].sort((a, b) => {
      return parseTimestamp(b.timestamp).getTime() - parseTimestamp(a.timestamp).getTime()
    })

    const selectedDate = selectedDateByPlayer[playerName]
    const evaluation = selectedDate ? sorted.find((e) => e.timestamp === selectedDate) || sorted[0] : sorted[0]

    return {
      evaluation,
      allEvaluations: sorted,
      hasMultipleDates: sorted.length > 1,
    }
  })

  const handleExportCategoryPDF = async () => {
    if (!selectedCategory || selectedCategory === "all") {
      alert("Veuillez d'abord filtrer par catégorie")
      return
    }

    const filteredEvaluations = evaluations.filter((e) => e.category === selectedCategory)

    if (filteredEvaluations.length === 0) {
      alert("Aucune évaluation trouvée pour cette catégorie")
      return
    }

    setEvaluationsToExport(filteredEvaluations)
    setShowExportDialog(true)
  }

  const handlePrintPDF = async () => {
    try {
      console.log("[v0] Début de la génération du PDF")

      const style = document.createElement("style")
      style.id = "pdf-export-override"
      style.textContent = `
        .pdf-export-fullscreen * {
          color: #000 !important;
          border-color: #d0d0d0 !important;
        }
        .pdf-export-fullscreen .pdf-page-container {
          background: #ffffff !important;
        }
        .pdf-export-fullscreen .pdf-competence-card,
        .pdf-export-fullscreen .pdf-radar-box,
        .pdf-export-fullscreen .pdf-photo-box,
        .pdf-export-fullscreen .pdf-summary-box,
        .pdf-export-fullscreen .pdf-header-global {
          border-color: #d0d0d0 !important;
          background: #ffffff !important;
        }
      `
      document.head.appendChild(style)

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      const pageWrappers = document.querySelectorAll(".pdf-page-wrapper")
      console.log("[v0] Nombre de pages à capturer:", pageWrappers.length)

      const A4_WIDTH_MM = 210
      const A4_HEIGHT_MM = 297

      for (let i = 0; i < pageWrappers.length; i++) {
        const wrapper = pageWrappers[i] as HTMLElement
        console.log("[v0] Capture de la page", i + 1)

        // Capture l'élément en canvas
        const canvas = await html2canvas(wrapper, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
          onclone: (clonedDoc) => {
            const clonedElements = clonedDoc.querySelectorAll("*")
            clonedElements.forEach((el: Element) => {
              const htmlEl = el as HTMLElement
              const computedStyle = window.getComputedStyle(el)

              // Forcer les couleurs en RGB
              if (computedStyle.color && computedStyle.color.includes("oklch")) {
                htmlEl.style.color = "#000000"
              }
              if (computedStyle.backgroundColor && computedStyle.backgroundColor.includes("oklch")) {
                htmlEl.style.backgroundColor = "#ffffff"
              }
              if (computedStyle.borderColor && computedStyle.borderColor.includes("oklch")) {
                htmlEl.style.borderColor = "#d0d0d0"
              }
            })
          },
        })

        console.log("[v0] Canvas capturé pour la page", i + 1, "taille:", canvas.width, "x", canvas.height)

        const imgData = canvas.toDataURL("image/png")

        // Calculer le ratio pour que l'image tienne en hauteur sur une page A4
        const canvasAspectRatio = canvas.width / canvas.height
        const a4AspectRatio = A4_WIDTH_MM / A4_HEIGHT_MM

        let imgWidth: number
        let imgHeight: number
        let xOffset = 0
        let yOffset = 0

        // Si le canvas est plus haut que large comparé à A4, on scale par la hauteur
        if (canvasAspectRatio < a4AspectRatio) {
          // L'image est plus haute : on utilise toute la hauteur A4
          imgHeight = A4_HEIGHT_MM
          imgWidth = imgHeight * canvasAspectRatio
          xOffset = (A4_WIDTH_MM - imgWidth) / 2 // Centrer horizontalement
        } else {
          // L'image est plus large : on utilise toute la largeur A4
          imgWidth = A4_WIDTH_MM
          imgHeight = imgWidth / canvasAspectRatio
          yOffset = (A4_HEIGHT_MM - imgHeight) / 2 // Centrer verticalement
        }

        console.log("[v0] Dimensions PDF:", imgWidth, "x", imgHeight, "mm, offset:", xOffset, yOffset)

        // Ajoute une nouvelle page si ce n'est pas la première
        if (i > 0) {
          pdf.addPage()
        }

        // Ajoute l'image au PDF avec les dimensions ajustées
        pdf.addImage(imgData, "PNG", xOffset, yOffset, imgWidth, imgHeight)
        console.log("[v0] Image ajoutée au PDF pour la page", i + 1)
      }

      document.head.removeChild(style)

      // Télécharge le PDF
      const filename = `evaluations-${selectedCategory}-${new Date().toISOString().split("T")[0]}.pdf`
      pdf.save(filename)
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error)
      alert("Erreur lors de la génération du PDF: " + (error instanceof Error ? error.message : String(error)))
    }
  }

  const categories = Array.from(new Set(evaluations.map((e) => e.category)))

  return (
    <div className="space-y-4">
      {categories.length > 0 && (
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="flex-1 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <label className="text-sm font-medium whitespace-nowrap">Filtrer par catégorie:</label>
              <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value)}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Toutes les catégories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCategoryPDF}
                disabled={!selectedCategory || selectedCategory === "all"}
                className="flex-1 sm:flex-initial bg-transparent"
              >
                <Download className="mr-2 h-4 w-4" />
                Exporter PDF
              </Button>
            </div>
          </div>
        </Card>
      )}

      {showExportDialog && (
        <div className="fixed inset-0 z-50 bg-background overflow-y-auto pdf-export-fullscreen">
          <div className="min-h-screen p-8">
            <div className="max-w-[210mm] mx-auto">
              <div className="screen-only mb-6 flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-2xl font-bold">Export PDF - {selectedCategory}</h2>
                  <p className="text-sm text-muted-foreground">{evaluationsToExport.length} évaluation(s)</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handlePrintPDF}>
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimer en PDF
                  </Button>
                  <Button variant="outline" onClick={() => setShowExportDialog(false)}>
                    Fermer
                  </Button>
                </div>
              </div>
              <div className="space-y-8 pdf-print-container">
                {evaluationsToExport.map((evaluation, index) => (
                  <div key={evaluation.id} className="pdf-page-wrapper">
                    <EvaluationDisplayForPDF evaluation={evaluation} />
                    {index < evaluationsToExport.length - 1 && (
                      <div className="border-b-2 border-dashed border-muted-foreground/30 my-8 screen-only" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {displayedEvaluations
          .filter(({ evaluation }) => selectedCategory === "all" || evaluation.category === selectedCategory)
          .map(({ evaluation, allEvaluations, hasMultipleDates }) => {
            const avgRating = getAverageRating(evaluation)
            const isAboveAverage = calculateAboveAverage(evaluation, evaluations, aboveConfig)

            return (
              <Card
                key={evaluation.id}
                className={`relative overflow-hidden hover:border-primary/50 transition-colors ${
                  isAboveAverage ? "ring-2 ring-primary/20" : ""
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    {evaluation.playerPhotoUrl && (
                      <div className="flex-shrink-0">
                        <Image
                          src={evaluation.playerPhotoUrl || "/placeholder.svg"}
                          alt={evaluation.playerName}
                          width={48}
                          height={48}
                          className="rounded-full object-cover border-2 border-primary/10"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{evaluation.playerName}</CardTitle>
                      <CardDescription className="flex flex-col gap-1 mt-1">
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3" />
                          <span className="text-xs truncate">{evaluation.evaluator}</span>
                        </div>
                        <Badge variant="outline" className={`${getCategoryColor(evaluation.category)} w-fit`}>
                          {evaluation.category}
                        </Badge>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {hasMultipleDates ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                        <Calendar className="h-3 w-3 flex-shrink-0" />
                        <span className="font-medium">Date d'évaluation:</span>
                      </div>
                      <Select
                        value={selectedDateByPlayer[evaluation.playerName] || evaluation.timestamp}
                        onValueChange={(value) => {
                          setSelectedDateByPlayer((prev) => ({
                            ...prev,
                            [evaluation.playerName]: value,
                          }))
                        }}
                      >
                        <SelectTrigger className="w-full text-xs h-9 min-w-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="max-w-[calc(100vw-2rem)]">
                          {allEvaluations.map((ev, index) => (
                            <SelectItem key={ev.id} value={ev.timestamp} className="text-xs">
                              {formatDate(ev.timestamp)}
                              {index === 0 && " (plus récente)"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{formatDate(evaluation.timestamp)}</span>
                    </div>
                  )}

                  {evaluation.globalRating !== undefined && evaluation.globalRating !== null && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex-1">
                        <div className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-2">
                          Note globale du joueur
                          {evaluation.injured && (
                            <div className="relative inline-flex items-center justify-center bg-white rounded-md border-2 border-red-500 p-1">
                              <Image
                                src="/images/infirmerie.jpg"
                                alt="Blessé"
                                width={40}
                                height={40}
                                className="object-contain"
                              />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-white bg-popover">
                          <div className="bg-white rounded-lg p-2">
                            <Image
                              src={getLogoForRating(evaluation.globalRating) || "/placeholder.svg"}
                              alt={`Note ${evaluation.globalRating}`}
                              width={64}
                              height={64}
                              className="object-contain text-left"
                            />
                          </div>
                          {isAboveAverage && (
                            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-1">
                              <TrendingUp className="h-3 w-3" />
                              Au-dessus
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {evaluation.superpouvoirs && evaluation.superpouvoirs.length > 0 && (
                    <div className="space-y-2 p-3 rounded-lg bg-green-50 border border-green-100">
                      <div className="text-xs font-medium text-green-800">Superpouvoirs</div>
                      <div className="space-y-1">
                        {evaluation.superpouvoirs.map((superpower, index) => (
                          <div
                            key={index}
                            className="text-xs text-green-700 bg-white px-2 py-1 rounded border border-green-200"
                          >
                            {superpower}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {avgRating && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">Moyenne catégories:</span>
                      <div className="flex items-center gap-1">
                        <div className="text-lg font-semibold text-foreground">{avgRating}</div>
                        <div className="text-xs text-muted-foreground">/ 5</div>
                      </div>
                    </div>
                  )}

                  {evaluation.position && (
                    <div className="text-xs">
                      <span className="font-medium text-muted-foreground">Poste: </span>
                      <span className="text-foreground">{evaluation.position}</span>
                    </div>
                  )}

                  {showRadar[evaluation.id] && (
                    <div className="pt-2 overflow-hidden">
                      <RadarChartComponent evaluation={evaluation} />
                    </div>
                  )}

                  <div className="space-y-2 pt-2">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowRadar((prev) => ({ ...prev, [evaluation.id]: !prev[evaluation.id] }))}
                        className="flex-1"
                      >
                        <BarChart3 className="mr-1 h-3 w-3" />
                        {showRadar[evaluation.id] ? "Masquer" : "Graphique"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => onEdit(evaluation)} className="flex-1">
                        <Edit className="mr-1 h-3 w-3" />
                        Modifier
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => onDisplay(evaluation, allEvaluations)}
                        className="flex-1"
                      >
                        <FileText className="mr-1 h-3 w-3" />
                        Présentation
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm("Êtes-vous sûr de vouloir supprimer cette évaluation ?")) {
                            onDelete(evaluation.id)
                          }
                        }}
                        className="flex-1 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
      </div>
    </div>
  )
}
