"use client"
import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { PlayerEvaluation } from "@/lib/types"
import { ChevronsDown, ChevronsUp, Download, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RadarChartComponent } from "@/components/radar-chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "lucide-react"
import Image from "next/image"
import { PositionSpecificDisplay } from "@/components/position-specific-display"
import { loadSkillsConfig } from "@/lib/skills-config"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { EvaluationDisplayForPDF } from "@/components/evaluation-display-pdf"
import { formatDateSafe } from "@/lib/date-utils"

interface EvaluationDisplayProps {
  evaluation: PlayerEvaluation
  allEvaluations: PlayerEvaluation[]
  onBack: () => void
}

export function EvaluationDisplay({ evaluation: initialEvaluation, allEvaluations, onBack }: EvaluationDisplayProps) {
  const [selectedDate, setSelectedDate] = useState(initialEvaluation.timestamp)
  const [evaluation, setEvaluation] = useState(initialEvaluation)
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [showPdfFullscreen, setShowPdfFullscreen] = useState(false)

  const printRef = useRef<HTMLDivElement>(null)
  const [skillsConfig, setSkillsConfig] = useState(loadSkillsConfig())

  const getSkillDescription = (category: string, skillId: string): string | undefined => {
    const categoryMap: Record<string, any[]> = {
      intelligenceJeu: skillsConfig.intelligenceJeu,
      manipulation: skillsConfig.manipulation,
      duelOffensif: skillsConfig.duelOffensif,
      defense: skillsConfig.defense,
      etatEsprit: skillsConfig.etatEsprit,
    }

    const skills = categoryMap[category]
    if (!skills) return undefined

    const skill = skills.find((s) => s.id === skillId)
    return skill?.description
  }

  const formatDate = (dateString: string) => {
    return formatDateSafe(dateString)
  }

  const sortedEvaluations = [...allEvaluations].sort((a, b) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  })

  useEffect(() => {
    const selectedEval = sortedEvaluations.find((e) => e.timestamp === selectedDate)
    if (selectedEval) {
      setEvaluation(selectedEval)
    }
  }, [selectedDate, sortedEvaluations])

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

  const toggleAll = () => {
    const allItems = ["intelligence", "manipulation", "duel", "defense", "poste", "etatEsprit", "superpouvoirs"]
    if (expandedItems.length === allItems.length) {
      setExpandedItems(["superpouvoirs"])
    } else {
      setExpandedItems(allItems)
    }
  }

  const handleExportPDF = async () => {
    try {
      console.log("[v0] Début de la génération du PDF pour l'évaluation")

      // Afficher la vue plein écran temporairement
      setShowPdfFullscreen(true)

      // Attendre que le DOM se mette à jour
      await new Promise((resolve) => setTimeout(resolve, 500))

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

      const pageWrapper = document.querySelector(".pdf-page-wrapper-single") as HTMLElement
      if (!pageWrapper) {
        throw new Error("Impossible de trouver le conteneur PDF")
      }

      console.log("[v0] Capture de l'évaluation en cours...")

      const canvas = await html2canvas(pageWrapper, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          const clonedElements = clonedDoc.querySelectorAll("*")
          clonedElements.forEach((el: Element) => {
            const htmlEl = el as HTMLElement
            const computedStyle = window.getComputedStyle(el)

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

      console.log("[v0] Canvas capturé, taille:", canvas.width, "x", canvas.height)

      const imgData = canvas.toDataURL("image/png")

      const A4_WIDTH_MM = 210
      const A4_HEIGHT_MM = 297
      const canvasAspectRatio = canvas.width / canvas.height
      const a4AspectRatio = A4_WIDTH_MM / A4_HEIGHT_MM

      let imgWidth: number
      let imgHeight: number
      let xOffset = 0
      let yOffset = 0

      if (canvasAspectRatio < a4AspectRatio) {
        imgHeight = A4_HEIGHT_MM
        imgWidth = imgHeight * canvasAspectRatio
        xOffset = (A4_WIDTH_MM - imgWidth) / 2
      } else {
        imgWidth = A4_WIDTH_MM
        imgHeight = imgWidth / canvasAspectRatio
        yOffset = (A4_HEIGHT_MM - imgHeight) / 2
      }

      console.log("[v0] Ajout image au PDF:", imgWidth, "x", imgHeight, "mm")

      pdf.addImage(imgData, "PNG", xOffset, yOffset, imgWidth, imgHeight)

      document.head.removeChild(style)
      setShowPdfFullscreen(false)

      let dateStr = ""
      try {
        const timestamp = evaluation.timestamp || new Date().toISOString()
        dateStr = new Date(timestamp).toISOString().split("T")[0]
      } catch (e) {
        dateStr = new Date().toISOString().split("T")[0]
      }
      const filename = `evaluation-${evaluation.playerName}-${dateStr}.pdf`
      pdf.save(filename)

      console.log("[v0] PDF généré avec succès:", filename)
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error)
      setShowPdfFullscreen(false)
      alert("Erreur lors de la génération du PDF: " + (error instanceof Error ? error.message : String(error)))
    }
  }

  const avgRating = getAverageRating(initialEvaluation)

  return (
    <>
      {showPdfFullscreen && (
        <div className="pdf-export-fullscreen">
          <div className="pdf-page-wrapper-single">
            <EvaluationDisplayForPDF evaluation={evaluation} />
          </div>
        </div>
      )}

      <div ref={printRef} id="evaluation-display" className="max-w-5xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack} className="print:hidden">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex-1 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {evaluation.playerPhotoUrl && (
                    <Image
                      src={evaluation.playerPhotoUrl || "/placeholder.svg"}
                      alt={evaluation.playerName}
                      width={80}
                      height={80}
                      className="rounded-full object-cover"
                    />
                  )}
                  <div>
                    <CardTitle className="text-3xl">{evaluation.playerName}</CardTitle>
                    <CardDescription className="mt-2 space-y-1">
                      {evaluation.globalRating !== undefined &&
                        evaluation.globalRating !== null &&
                        evaluation.globalRating > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">Note globale:</span>
                            <span className="text-lg font-bold text-primary">{evaluation.globalRating}/5</span>
                            <Image
                              src={getLogoForRating(evaluation.globalRating) || "/placeholder.svg"}
                              alt={`Note ${evaluation.globalRating}`}
                              width={40}
                              height={40}
                              className="object-contain"
                            />
                          </div>
                        )}
                      {avgRating && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">Moyenne des catégories:</span>
                          <span className="text-lg font-bold text-primary">{avgRating}/5</span>
                        </div>
                      )}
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
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleExportPDF}
                  title="Exporter en PDF"
                  className="print:hidden bg-transparent"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="pt-4">
              <Button variant="outline" size="sm" onClick={toggleAll}>
                {expandedItems.length === 0 || expandedItems.length === 1 ? (
                  <>
                    <ChevronsDown className="mr-2 h-4 w-4" />
                    Tout déplier
                  </>
                ) : (
                  <>
                    <ChevronsUp className="mr-2 h-4 w-4" />
                    Tout replier
                  </>
                )}
              </Button>
            </div>

            {sortedEvaluations.length > 1 && (
              <div className="pt-4 space-y-2">
                <Label htmlFor="date-selector">Date de l'évaluation</Label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <Select value={selectedDate} onValueChange={setSelectedDate}>
                    <SelectTrigger id="date-selector" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sortedEvaluations.map((ev, index) => (
                        <SelectItem key={ev.id} value={ev.timestamp}>
                          {formatDate(ev.timestamp)}
                          {index === 0 && " (plus récente)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            {sortedEvaluations.length === 1 && (
              <div className="pt-4">
                <Label>Date de l'évaluation</Label>
                <p className="text-sm text-muted-foreground">{formatDate(evaluation.timestamp)}</p>
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="rounded-lg border p-4 bg-card">
              <h3 className="text-lg font-semibold mb-4">Profil de compétences</h3>
              <RadarChartComponent evaluation={evaluation} />
            </div>

            {/* Informations générales */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Évaluateur</Label>
                <p className="text-sm text-muted-foreground">{evaluation.evaluator}</p>
              </div>
              <div className="space-y-2">
                <Label>Catégorie</Label>
                <p className="text-sm text-muted-foreground">{evaluation.category}</p>
              </div>
              <div className="space-y-2">
                <Label>Poste</Label>
                <p className="text-sm text-muted-foreground">{evaluation.position}</p>
              </div>
              {evaluation.specialites && (
                <div className="space-y-2">
                  <Label>Spécialités</Label>
                  <p className="text-sm text-muted-foreground">{evaluation.specialites}</p>
                </div>
              )}
            </div>

            <Accordion type="multiple" className="w-full" value={expandedItems} onValueChange={setExpandedItems}>
              {/* Intelligence de jeu */}
              <AccordionItem value="intelligence">
                <AccordionTrigger className="text-lg font-semibold">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>Intelligence de jeu</span>
                    {evaluation.evalJeu > 0 && (
                      <Image
                        src={getLogoForRating(evaluation.evalJeu) || "/placeholder.svg"}
                        alt={`Note ${evaluation.evalJeu}`}
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pt-4">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Efficacité du jeu en vert</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.jeuVert}/5</p>
                      {getSkillDescription("intelligenceJeu", "jeuVert") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("intelligenceJeu", "jeuVert")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Efficacité du jeu en rouge</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.jeuRouge}/5</p>
                      {getSkillDescription("intelligenceJeu", "jeuRouge") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("intelligenceJeu", "jeuRouge")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Lancement de jeu offensif</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.lancementOff}/5</p>
                      {getSkillDescription("intelligenceJeu", "lancementOff") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("intelligenceJeu", "lancementOff")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Lancement de jeu défensif</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.lancementDef}/5</p>
                      {getSkillDescription("intelligenceJeu", "lancementDef") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("intelligenceJeu", "lancementDef")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Défense: rapport de force</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.rapportForce}/5</p>
                      {getSkillDescription("intelligenceJeu", "rapportForce") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("intelligenceJeu", "rapportForce")}
                        </p>
                      )}
                    </div>
                    {evaluation.obsJeu && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Observations</Label>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{evaluation.obsJeu}</p>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Manipulation */}
              <AccordionItem value="manipulation">
                <AccordionTrigger className="text-lg font-semibold">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>Manipulation</span>
                    {evaluation.evalManipulation > 0 && (
                      <Image
                        src={getLogoForRating(evaluation.evalManipulation) || "/placeholder.svg"}
                        alt={`Note ${evaluation.evalManipulation}`}
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pt-4">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Fluidité passes main gauche</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.passeGauche}/5</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Fluidité passes main droite</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.passeDroite}/5</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Offload</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.offload}/5</p>
                    </div>
                    {evaluation.obsManipulation && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Observations</Label>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {evaluation.obsManipulation}
                        </p>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Duel Offensif */}
              <AccordionItem value="duel">
                <AccordionTrigger className="text-lg font-semibold">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>Duel Offensif</span>
                    {evaluation.evalDuel > 0 && (
                      <Image
                        src={getLogoForRating(evaluation.evalDuel) || "/placeholder.svg"}
                        alt={`Note ${evaluation.evalDuel}`}
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pt-4">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Joue son duel</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.joueDuel}/5</p>
                      {getSkillDescription("duelOffensif", "joueDuel") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("duelOffensif", "joueDuel")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Gagne les contacts</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.gagneContacts}/5</p>
                      {getSkillDescription("duelOffensif", "gagneContacts") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("duelOffensif", "gagneContacts")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Joue debout</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.joueDebout}/5</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Attitude au sol</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.attitudeSol}/5</p>
                      {getSkillDescription("duelOffensif", "attitudeSol") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("duelOffensif", "attitudeSol")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Soutien blast/rade</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.soutien}/5</p>
                    </div>
                    {evaluation.obsDuel && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Observations</Label>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{evaluation.obsDuel}</p>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Défense */}
              <AccordionItem value="defense">
                <AccordionTrigger className="text-lg font-semibold">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>Défense</span>
                    {evaluation.evalDefense > 0 && (
                      <Image
                        src={getLogoForRating(evaluation.evalDefense) || "/placeholder.svg"}
                        alt={`Note ${evaluation.evalDefense}`}
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pt-4">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Identifie vite son rôle</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.identifieRole}/5</p>
                      {getSkillDescription("defense", "identifieRole") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("defense", "identifieRole")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Fait tomber vite et vite debout (CHOP)</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.chop}/5</p>
                      {getSkillDescription("defense", "chop") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("defense", "chop")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Plaqueur bas</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.plaqueurBas}/5</p>
                      {getSkillDescription("defense", "plaqueurBas") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("defense", "plaqueurBas")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Contest utile</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.contest}/5</p>
                      {getSkillDescription("defense", "contest") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("defense", "contest")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Sur chasse</Label>
                      <p className="text-sm text-muted-foreground">Note: {evaluation.chasse}/5</p>
                      {getSkillDescription("defense", "chasse") && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          {getSkillDescription("defense", "chasse")}
                        </p>
                      )}
                    </div>
                    {evaluation.obsDefense && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Observations</Label>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{evaluation.obsDefense}</p>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Spécificités du poste */}
              <AccordionItem value="poste">
                <AccordionTrigger className="text-lg font-semibold">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>Spécificités du poste</span>
                    {evaluation.evalPoste > 0 && (
                      <Image
                        src={getLogoForRating(evaluation.evalPoste) || "/placeholder.svg"}
                        alt={`Note ${evaluation.evalPoste}`}
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-4">
                    <PositionSpecificDisplay position={evaluation.position || ""} formData={evaluation} />

                    {evaluation.specialites && (
                      <div className="space-y-1 mt-6">
                        <Label className="text-sm font-medium">Spécialités</Label>
                        <p className="text-sm text-muted-foreground">{evaluation.specialites}</p>
                      </div>
                    )}
                    {evaluation.obsPoste && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Observations générales</Label>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{evaluation.obsPoste}</p>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* État d'esprit */}
              <AccordionItem value="etatEsprit">
                <AccordionTrigger className="text-lg font-semibold">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>État d'esprit</span>
                    {evaluation.evalEtatEsprit !== undefined &&
                      evaluation.evalEtatEsprit !== null &&
                      evaluation.evalEtatEsprit > 0 && (
                        <Image
                          src={getLogoForRating(evaluation.evalEtatEsprit) || "/placeholder.svg"}
                          alt={`Note ${evaluation.evalEtatEsprit}`}
                          width={80}
                          height={80}
                          className="object-contain"
                        />
                      )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pt-4">
                    {evaluation.etatEsprit?.volonteDominer !== undefined &&
                      evaluation.etatEsprit.volonteDominer > 0 && (
                        <div className="space-y-1">
                          <Label className="text-sm font-medium">Volonté de dominer son adversaire</Label>
                          <div className="flex items-center gap-2">
                            <div className="text-2xl font-bold text-primary">
                              {evaluation.etatEsprit.volonteDominer}
                            </div>
                            <div className="text-sm text-muted-foreground">/ 5</div>
                          </div>
                          {getSkillDescription("etatEsprit", "volonteDominer") && (
                            <p className="text-xs text-muted-foreground italic">
                              {getSkillDescription("etatEsprit", "volonteDominer")}
                            </p>
                          )}
                        </div>
                      )}
                    {evaluation.etatEsprit?.solidarite !== undefined && evaluation.etatEsprit.solidarite > 0 && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Solidarité/Respect</Label>
                        <div className="flex items-center gap-2">
                          <div className="text-2xl font-bold text-primary">{evaluation.etatEsprit.solidarite}</div>
                          <div className="text-sm text-muted-foreground">/ 5</div>
                        </div>
                        {getSkillDescription("etatEsprit", "solidarite") && (
                          <p className="text-xs text-muted-foreground italic">
                            {getSkillDescription("etatEsprit", "solidarite")}
                          </p>
                        )}
                      </div>
                    )}
                    {evaluation.etatEsprit?.leadership !== undefined && evaluation.etatEsprit.leadership > 0 && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Leadership/Positionnement efficace</Label>
                        <div className="flex items-center gap-2">
                          <div className="text-2xl font-bold text-primary">{evaluation.etatEsprit.leadership}</div>
                          <div className="text-sm text-muted-foreground">/ 5</div>
                        </div>
                        {getSkillDescription("etatEsprit", "leadership") && (
                          <p className="text-xs text-muted-foreground italic">
                            {getSkillDescription("etatEsprit", "leadership")}
                          </p>
                        )}
                      </div>
                    )}
                    {evaluation.etatEsprit?.engagement !== undefined && evaluation.etatEsprit.engagement > 0 && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Engagement/Dur au mal</Label>
                        <div className="flex items-center gap-2">
                          <div className="text-2xl font-bold text-primary">{evaluation.etatEsprit.engagement}</div>
                          <div className="text-sm text-muted-foreground">/ 5</div>
                        </div>
                        {getSkillDescription("etatEsprit", "engagement") && (
                          <p className="text-xs text-muted-foreground italic">
                            {getSkillDescription("etatEsprit", "engagement")}
                          </p>
                        )}
                      </div>
                    )}
                    {evaluation.etatEsprit?.concentration !== undefined && evaluation.etatEsprit.concentration > 0 && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Concentration/Reconcentration</Label>
                        <div className="flex items-center gap-2">
                          <div className="text-2xl font-bold text-primary">{evaluation.etatEsprit.concentration}</div>
                          <div className="text-sm text-muted-foreground">/ 5</div>
                        </div>
                        {getSkillDescription("etatEsprit", "concentration") && (
                          <p className="text-xs text-muted-foreground italic">
                            {getSkillDescription("etatEsprit", "concentration")}
                          </p>
                        )}
                      </div>
                    )}
                    {evaluation.etatEsprit?.preparation !== undefined && evaluation.etatEsprit.preparation > 0 && (
                      <div className="space-y-1">
                        <Label className="text-sm font-medium">Préparation à la compétition/gestion des émotions</Label>
                        <div className="flex items-center gap-2">
                          <div className="text-2xl font-bold text-primary">{evaluation.etatEsprit.preparation}</div>
                          <div className="text-sm text-muted-foreground">/ 5</div>
                        </div>
                        {getSkillDescription("etatEsprit", "preparation") && (
                          <p className="text-xs text-muted-foreground italic">
                            {getSkillDescription("etatEsprit", "preparation")}
                          </p>
                        )}
                      </div>
                    )}
                    {evaluation.obsEtatEsprit && (
                      <div className="space-y-1 pt-2 border-t">
                        <Label className="text-sm font-medium">Observations</Label>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{evaluation.obsEtatEsprit}</p>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Superpouvoir */}
              <AccordionItem value="superpouvoirs">
                <AccordionTrigger>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-semibold">Superpouvoirs</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pt-4">
                    {evaluation.superpouvoirs && evaluation.superpouvoirs.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {evaluation.superpouvoirs.map((superpower) => (
                          <div
                            key={superpower}
                            className="px-3 py-2 bg-green-600 text-white rounded-md text-sm font-medium whitespace-normal text-center"
                          >
                            {superpower}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Aucun superpouvoir défini</p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <div className="flex justify-end pt-6">
              <Button variant="outline" onClick={onBack} className="print:hidden bg-transparent">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

function getAverageRating(initialEvaluation: PlayerEvaluation) {
  const ratings = [
    initialEvaluation.evalJeu,
    initialEvaluation.evalManipulation,
    initialEvaluation.evalDuel,
    initialEvaluation.evalDefense,
    initialEvaluation.evalEtatEsprit,
  ].filter((r) => r !== undefined && r !== null) as number[]

  if (ratings.length === 0) return null
  const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length
  return avg.toFixed(1)
}
