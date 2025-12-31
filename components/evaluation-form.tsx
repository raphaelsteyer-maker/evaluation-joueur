"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { PlayerEvaluation } from "@/lib/types"
import { Save, X } from "lucide-react"
import { RatingInput } from "@/components/rating-input"
import { PositionSpecificFields } from "@/components/position-specific-fields"
import { Trash2 } from "lucide-react"

interface EvaluationFormProps {
  evaluation?: PlayerEvaluation | null
  onSave: (evaluation: PlayerEvaluation) => void
  onCancel: () => void
  onDelete?: (id: string) => void
  currentUser?: { name: string; role: string; category?: string } | null
}

export function EvaluationForm({ evaluation, onSave, onCancel, onDelete, currentUser }: EvaluationFormProps) {
  const [availablePlayers, setAvailablePlayers] = useState<string[]>([])
  const [availableEvaluators, setAvailableEvaluators] = useState<{ name: string; category?: string }[]>([])

  const [formData, setFormData] = useState<PlayerEvaluation>({
    id: "",
    timestamp: new Date().toISOString(),
    evaluator: currentUser?.name || "",
    category: currentUser?.category || "",
    playerName: "",
    position: "",
    specialites: "",
    obsPoste: "",
    injured: false,
    jeuVert: 0,
    jeuRouge: 0,
    lancementOff: 0,
    lancementDef: 0,
    rapportForce: 0,
    evalJeu: 0,
    passeGauche: 0,
    passeDroite: 0,
    offload: 0,
    obsManipulation: "",
    evalManipulation: 0,
    joueDuel: 0,
    gagneContacts: 0,
    joueDebout: 0,
    attitudeSol: 0,
    soutien: 0,
    obsDuel: "",
    evalDuel: 0,
    identifieRole: 0,
    chop: 0,
    plaqueurBas: 0,
    contest: 0,
    chasse: 0,
    obsDefense: "",
    evalDefense: 0,
    globalRating: 0,
    evalPoste: 0,
    volonteDominer: 0,
    solidariteRespect: 0,
    leadershipPositionnement: 0,
    engagementDur: 0,
    concentrationReconcentration: 0,
    preparationCompetition: 0,
    evalEtatEsprit: 0,
    obsEtatEsprit: "",
    obsSuperpouvoir: "",
    superpouvoirs: [],
    ...evaluation,
  })

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("rct_evaluations")
      if (stored) {
        try {
          const evaluations = JSON.parse(stored)
          const playerNames = Array.from(new Set(evaluations.map((e: any) => e.playerName))).sort()
          setAvailablePlayers(playerNames as string[])
        } catch (error) {
          console.error("Error loading players:", error)
        }
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined" && currentUser?.role === "admin") {
      const storedUsers = localStorage.getItem("rct_users")
      if (storedUsers) {
        try {
          const users = JSON.parse(storedUsers)
          const evaluators = users
            .filter((u: any) => u.role === "evaluator" || u.role === "admin")
            .map((u: any) => ({ name: u.name, category: u.category }))
          setAvailableEvaluators(evaluators)
        } catch (error) {
          console.error("Error loading evaluators:", error)
        }
      }
    }
  }, [currentUser])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("rct_evaluations")
      if (stored) {
        try {
          const evaluations = JSON.parse(stored)
          const filteredEvaluations = evaluations.filter((e: any) => e.category === formData.category)
          const playerNames = Array.from(new Set(filteredEvaluations.map((e: any) => e.playerName))).sort()
          setAvailablePlayers(playerNames as string[])
        } catch (error) {
          console.error("Error loading players:", error)
        }
      }
    }
  }, [formData.category])

  const handleEvaluatorChange = (evaluatorName: string) => {
    updateField("evaluator", evaluatorName)
    const evaluator = availableEvaluators.find((e) => e.name === evaluatorName)
    if (evaluator?.category && currentUser?.role !== "admin") {
      updateField("category", evaluator.category)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      ...formData,
      timestamp: evaluation ? formData.timestamp : new Date().toISOString(),
    })
  }

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleDelete = () => {
    if (evaluation && onDelete && window.confirm("Êtes-vous sûr de vouloir supprimer cette évaluation ?")) {
      onDelete(evaluation.id)
    }
  }

  const formatDisplayDate = (timestamp: string): string => {
    const parts = timestamp.split(" ")
    if (parts.length >= 1) {
      return parts[0] // Retourner seulement jj/mm/aaaa
    }
    return timestamp
  }

  const handleCycleEvaluation = (
    category: "jeu" | "manipulation" | "duel" | "defense" | "etatEsprit",
    e: React.MouseEvent,
  ) => {
    e.stopPropagation()

    const currentValues = {
      jeu: formData.evalJeu || 0,
      manipulation: formData.evalManipulation || 0,
      duel: formData.evalDuel || 0,
      defense: formData.evalDefense || 0,
      etatEsprit: formData.evalEtatEsprit || 0,
    }

    const currentValue = currentValues[category]
    const nextValue = currentValue === 5 ? 0 : currentValue + 1

    switch (category) {
      case "jeu":
        updateField("evalJeu", nextValue)
        break
      case "manipulation":
        updateField("evalManipulation", nextValue)
        break
      case "duel":
        updateField("evalDuel", nextValue)
        break
      case "defense":
        updateField("evalDefense", nextValue)
        break
      case "etatEsprit":
        updateField("evalEtatEsprit", nextValue)
        break
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>{evaluation ? "Modifier l'évaluation" : "Nouvelle évaluation"}</CardTitle>
          <CardDescription>
            {evaluation
              ? "Modifiez les informations de l'évaluation du joueur"
              : "Remplissez le formulaire d'évaluation pour le joueur"}
          </CardDescription>
          {evaluation && formData.timestamp && (
            <div className="mt-2 text-sm text-muted-foreground">
              Date de l'évaluation : {formatDisplayDate(formData.timestamp)}
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Informations de base */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="evaluator">Nom de l'évaluateur *</Label>
              {currentUser?.role === "admin" ? (
                <Select value={formData.evaluator} onValueChange={handleEvaluatorChange} required>
                  <SelectTrigger id="evaluator" className="max-w-full">
                    <SelectValue placeholder="Sélectionner un évaluateur" />
                  </SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-2rem)]">
                    {availableEvaluators.map((evaluator) => (
                      <SelectItem key={evaluator.name} value={evaluator.name}>
                        {evaluator.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input id="evaluator" value={formData.evaluator} readOnly className="bg-muted cursor-not-allowed" />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Catégorie *</Label>
              {currentUser?.role === "admin" ? (
                <Select value={formData.category} onValueChange={(v) => updateField("category", v)} required>
                  <SelectTrigger id="category" className="max-w-full">
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-2rem)]">
                    <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                    <SelectItem value="Alamercery">Alamercery</SelectItem>
                    <SelectItem value="Crabos">Crabos</SelectItem>
                    <SelectItem value="Cadettes">Cadettes</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input id="category" value={formData.category} readOnly className="bg-muted cursor-not-allowed" />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="playerName">Nom du joueur *</Label>
              <Select
                value={formData.playerName || "__no_player__"}
                onValueChange={(v) => updateField("playerName", v)}
                required
              >
                <SelectTrigger id="playerName" className="max-w-full">
                  <SelectValue placeholder="Sélectionner un joueur" />
                </SelectTrigger>
                <SelectContent className="max-w-[calc(100vw-2rem)]">
                  {availablePlayers.length === 0 ? (
                    <SelectItem value="__no_player__" disabled>
                      Aucun joueur dans cette catégorie
                    </SelectItem>
                  ) : (
                    availablePlayers.map((player) => (
                      <SelectItem key={player} value={player}>
                        {player}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">Poste à XV *</Label>
              <Select value={formData.position || ""} onValueChange={(v) => updateField("position", v)} required>
                <SelectTrigger id="position" className="max-w-full">
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent className="max-w-[calc(100vw-2rem)]">
                  <SelectItem value="1/3">1/3 - Piliers</SelectItem>
                  <SelectItem value="2">2 - Talonneur</SelectItem>
                  <SelectItem value="4/5">4/5 - 2e ligne</SelectItem>
                  <SelectItem value="6/7">6/7 - 3e ligne aile</SelectItem>
                  <SelectItem value="8">8 - 3e ligne centre</SelectItem>
                  <SelectItem value="9">9 - Demi de mêlée</SelectItem>
                  <SelectItem value="10">10 - Demi d'ouverture</SelectItem>
                  <SelectItem value="11/14">11/14 - Ailiers</SelectItem>
                  <SelectItem value="12/13">12/13 - Centres</SelectItem>
                  <SelectItem value="15">15 - Arrière</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Statut du joueur */}
          <div className="space-y-2">
            <Label>Statut du joueur</Label>
            <Button
              type="button"
              variant={formData.injured ? "destructive" : "outline"}
              onClick={() => updateField("injured", !formData.injured)}
              className="w-full"
            >
              {formData.injured ? "Joueur blessé" : "Marquer comme blessé"}
            </Button>
          </div>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Note globale du joueur</CardTitle>
              <CardDescription>Notez de 1 à 5 étoiles la prestation du joueur</CardDescription>
            </CardHeader>
            <CardContent>
              <RatingInput
                label="Note de performance globale"
                value={formData.globalRating}
                onChange={(v) => updateField("globalRating", v)}
              />
            </CardContent>
          </Card>

          <Accordion type="multiple" className="w-full">
            {/* Intelligence de jeu */}
            <AccordionItem value="jeu">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>Intelligence de jeu</span>
                  <img
                    src={`/images/rct-${
                      formData.evalJeu === 1
                        ? "rouge"
                        : formData.evalJeu === 2
                          ? "gris"
                          : formData.evalJeu === 3
                            ? "jaune"
                            : formData.evalJeu === 4
                              ? "vert"
                              : formData.evalJeu === 5
                                ? "bleu"
                                : "gris"
                    }.png`}
                    alt={`Note ${formData.evalJeu || 0}`}
                    className="h-20 w-20 object-contain cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => handleCycleEvaluation("jeu", e)}
                    title={`Cliquez pour changer la note (actuellement: ${formData.evalJeu || 0}/5)`}
                  />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-6 pt-4">
                  <RatingInput
                    label="Efficacité du jeu en vert"
                    description="Garde le tempo-momentum/fait le bon choix/garde/passe"
                    value={formData.jeuVert}
                    onChange={(v) => updateField("jeuVert", v)}
                  />
                  <RatingInput
                    label="Efficacité du jeu en rouge"
                    description="Respecte les organisations/recharge/passe de plus/reste debout"
                    value={formData.jeuRouge}
                    onChange={(v) => updateField("jeuRouge", v)}
                  />
                  <RatingInput
                    label="Lancement de jeu offensif"
                    description="Connaît/applique les positionnements et les déplacements de joueurs"
                    value={formData.lancementOff}
                    onChange={(v) => updateField("lancementOff", v)}
                  />
                  <RatingInput
                    label="Lancement de jeu défensif"
                    description="Connaît/applique les cibles et les déplacements sur les premiers et deuxièmes temps"
                    value={formData.lancementDef}
                    onChange={(v) => updateField("lancementDef", v)}
                  />
                  <RatingInput
                    label="Défense: rapport de force"
                    description="Identifie et adapte son comportement (SMASH / CONTROLE / MAYDAY)"
                    value={formData.rapportForce}
                    onChange={(v) => updateField("rapportForce", v)}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="obsJeu">Observations intelligence de jeu</Label>
                    <Textarea
                      id="obsJeu"
                      value={formData.obsJeu || ""}
                      onChange={(e) => updateField("obsJeu", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <RatingInput
                    label="Évaluation globale Intelligence de jeu"
                    value={formData.evalJeu}
                    onChange={(v) => updateField("evalJeu", v)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Manipulation */}
            <AccordionItem value="manipulation">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>Manipulation</span>
                  <img
                    src={`/images/rct-${
                      formData.evalManipulation === 1
                        ? "rouge"
                        : formData.evalManipulation === 2
                          ? "gris"
                          : formData.evalManipulation === 3
                            ? "jaune"
                            : formData.evalManipulation === 4
                              ? "vert"
                              : formData.evalManipulation === 5
                                ? "bleu"
                                : "gris"
                    }.png`}
                    alt={`Note ${formData.evalManipulation || 0}`}
                    className="h-20 w-20 object-contain cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => handleCycleEvaluation("manipulation", e)}
                    title={`Cliquez pour changer la note (actuellement: ${formData.evalManipulation || 0}/5)`}
                  />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-6 pt-4">
                  <RatingInput
                    label="Fluidité passes main gauche"
                    value={formData.passeGauche}
                    onChange={(v) => updateField("passeGauche", v)}
                  />
                  <RatingInput
                    label="Fluidité passes main droite"
                    value={formData.passeDroite}
                    onChange={(v) => updateField("passeDroite", v)}
                  />
                  <RatingInput label="Offload" value={formData.offload} onChange={(v) => updateField("offload", v)} />
                  <div className="space-y-2">
                    <Label htmlFor="obsManipulation">Observations Manipulation</Label>
                    <Textarea
                      id="obsManipulation"
                      value={formData.obsManipulation || ""}
                      onChange={(e) => updateField("obsManipulation", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <RatingInput
                    label="Évaluation globale Manipulation"
                    value={formData.evalManipulation}
                    onChange={(v) => updateField("evalManipulation", v)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Duel Offensif */}
            <AccordionItem value="duel">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>Duel Offensif</span>
                  <img
                    src={`/images/rct-${
                      formData.evalDuel === 1
                        ? "rouge"
                        : formData.evalDuel === 2
                          ? "gris"
                          : formData.evalDuel === 3
                            ? "jaune"
                            : formData.evalDuel === 4
                              ? "vert"
                              : formData.evalDuel === 5
                                ? "bleu"
                                : "gris"
                    }.png`}
                    alt={`Note ${formData.evalDuel || 0}`}
                    className="h-20 w-20 object-contain cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => handleCycleEvaluation("duel", e)}
                    title={`Cliquez pour changer la note (actuellement: ${formData.evalDuel || 0}/5)`}
                  />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-6 pt-4">
                  <RatingInput
                    label="Joue son duel"
                    description="Appuis forts, plonge dans l'espace"
                    value={formData.joueDuel}
                    onChange={(v) => updateField("joueDuel", v)}
                  />
                  <RatingInput
                    label="Gagne les contacts"
                    description="Sort le train moteur"
                    value={formData.gagneContacts}
                    onChange={(v) => updateField("gagneContacts", v)}
                  />
                  <RatingInput
                    label="Joue debout"
                    value={formData.joueDebout}
                    onChange={(v) => updateField("joueDebout", v)}
                  />
                  <RatingInput
                    label="Attitude au sol"
                    description="Carré i, v, est sur la hanche"
                    value={formData.attitudeSol}
                    onChange={(v) => updateField("attitudeSol", v)}
                  />
                  <RatingInput
                    label="Soutien blast/rade"
                    value={formData.soutien}
                    onChange={(v) => updateField("soutien", v)}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="obsDuel">Observations Duel Offensif</Label>
                    <Textarea
                      id="obsDuel"
                      value={formData.obsDuel || ""}
                      onChange={(e) => updateField("obsDuel", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <RatingInput
                    label="Évaluation Duel Offensif"
                    value={formData.evalDuel}
                    onChange={(v) => updateField("evalDuel", v)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Défense */}
            <AccordionItem value="defense">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>Défense</span>
                  <img
                    src={`/images/rct-${
                      formData.evalDefense === 1
                        ? "rouge"
                        : formData.evalDefense === 2
                          ? "gris"
                          : formData.evalDefense === 3
                            ? "jaune"
                            : formData.evalDefense === 4
                              ? "vert"
                              : formData.evalDefense === 5
                                ? "bleu"
                                : "gris"
                    }.png`}
                    alt={`Note ${formData.evalDefense || 0}`}
                    className="h-20 w-20 object-contain cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => handleCycleEvaluation("defense", e)}
                    title={`Cliquez pour changer la note (actuellement: ${formData.evalDefense || 0}/5)`}
                  />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-6 pt-4">
                  <RatingInput
                    label="Identifie vite son rôle"
                    description="-2-1 1 2 P Cox"
                    value={formData.identifieRole}
                    onChange={(v) => updateField("identifieRole", v)}
                  />
                  <RatingInput
                    label="Fait tomber vite et vite debout"
                    description="CHOP"
                    value={formData.chop}
                    onChange={(v) => updateField("chop", v)}
                  />
                  <RatingInput
                    label="Plaqueur bas"
                    description="Gagne l'impact, engage l'épaule, le cou, travaille avec les jambes"
                    value={formData.plaqueurBas}
                    onChange={(v) => updateField("plaqueurBas", v)}
                  />
                  <RatingInput
                    label="Contest utile"
                    description="Ballon/contre ruck ou replacement"
                    value={formData.contest}
                    onChange={(v) => updateField("contest", v)}
                  />
                  <RatingInput
                    label="Sur chasse"
                    description="Se répartit, se connecte"
                    value={formData.chasse}
                    onChange={(v) => updateField("chasse", v)}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="obsDefense">Observations Défense</Label>
                    <Textarea
                      id="obsDefense"
                      value={formData.obsDefense || ""}
                      onChange={(e) => updateField("obsDefense", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <RatingInput
                    label="Évaluation globale Défense"
                    value={formData.evalDefense}
                    onChange={(v) => updateField("evalDefense", v)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Spécificités du poste */}
            <AccordionItem value="poste">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>Spécificités du poste</span>
                  {formData.evalPoste > 0 && (
                    <img
                      src={`/images/rct-${
                        formData.evalPoste === 1
                          ? "rouge"
                          : formData.evalPoste === 2
                            ? "gris"
                            : formData.evalPoste === 3
                              ? "jaune"
                              : formData.evalPoste === 4
                                ? "vert"
                                : "bleu"
                      }.png`}
                      alt={`Note ${formData.evalPoste}`}
                      className="h-20 w-20 object-contain"
                    />
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-6 pt-4">
                  <PositionSpecificFields
                    position={formData.position || ""}
                    formData={formData}
                    updateField={updateField}
                  />

                  <div className="mt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="specialites">Spécialités</Label>
                      <Input
                        id="specialites"
                        placeholder="ex: Buteur/droppeur, Leader défensif..."
                        value={formData.specialites || ""}
                        onChange={(e) => updateField("specialites", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="obsPoste">Observations générales</Label>
                      <Textarea
                        id="obsPoste"
                        value={formData.obsPoste || ""}
                        onChange={(e) => updateField("obsPoste", e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* État d'esprit */}
            <AccordionItem value="etat-esprit">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>État d'esprit</span>
                  <img
                    src={`/images/rct-${
                      formData.evalEtatEsprit === 1
                        ? "rouge"
                        : formData.evalEtatEsprit === 2
                          ? "gris"
                          : formData.evalEtatEsprit === 3
                            ? "jaune"
                            : formData.evalEtatEsprit === 4
                              ? "vert"
                              : formData.evalEtatEsprit === 5
                                ? "bleu"
                                : "gris"
                    }.png`}
                    alt={`Note ${formData.evalEtatEsprit || 0}`}
                    className="h-20 w-20 object-contain cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => handleCycleEvaluation("etatEsprit", e)}
                    title={`Cliquez pour changer la note (actuellement: ${formData.evalEtatEsprit || 0}/5)`}
                  />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-6 pt-4">
                  <RatingInput
                    label="Volonté de dominer son adversaire"
                    value={formData.volonteDominer}
                    onChange={(v) => updateField("volonteDominer", v)}
                  />
                  <RatingInput
                    label="Solidarité/Respect"
                    value={formData.solidariteRespect}
                    onChange={(v) => updateField("solidariteRespect", v)}
                  />
                  <RatingInput
                    label="Leadership/Positionnement efficace"
                    value={formData.leadershipPositionnement}
                    onChange={(v) => updateField("leadershipPositionnement", v)}
                  />
                  <RatingInput
                    label="Engagement/Dur au mal"
                    value={formData.engagementDur}
                    onChange={(v) => updateField("engagementDur", v)}
                  />
                  <RatingInput
                    label="Concentration/Reconcentration"
                    value={formData.concentrationReconcentration}
                    onChange={(v) => updateField("concentrationReconcentration", v)}
                  />
                  <RatingInput
                    label="Préparation à la compétition/gestion des émotions"
                    value={formData.preparationCompetition}
                    onChange={(v) => updateField("preparationCompetition", v)}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="obsEtatEsprit">Observations État d'esprit</Label>
                    <Textarea
                      id="obsEtatEsprit"
                      value={formData.obsEtatEsprit || ""}
                      onChange={(e) => updateField("obsEtatEsprit", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <RatingInput
                    label="Évaluation globale État d'esprit"
                    value={formData.evalEtatEsprit}
                    onChange={(v) => updateField("evalEtatEsprit", v)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Superpouvoir */}
            <AccordionItem value="superpouvoir">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>Superpouvoir</span>
                  {/* Placeholder for image if needed */}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-6 pt-4">
                  <div className="space-y-2">
                    <Label>Sélectionnez les superpouvoirs du joueur</Label>
                    <div className="flex flex-col gap-2">
                      {[
                        "Hyperactif",
                        "Playmaker (meneur de jeu)",
                        "Duelliste",
                        "Tryscorer",
                        "Specialiste Breakdown",
                        "Line breaker (Franchisseur)",
                        "Leader défensif",
                        "Pied (CE/jeu courant)",
                        "Aérien (CE/Touche/DA)",
                        "Leader de Touche",
                        "Buteur/droppeur",
                      ].map((superpower) => {
                        const isActive = formData.superpouvoirs?.includes(superpower) || false
                        return (
                          <Button
                            key={superpower}
                            type="button"
                            variant={isActive ? "default" : "outline"}
                            className={
                              isActive
                                ? "bg-green-600 hover:bg-green-700 w-full"
                                : "bg-gray-200 hover:bg-gray-300 text-gray-700 w-full"
                            }
                            onClick={() => {
                              const current = formData.superpouvoirs || []
                              const updated = isActive
                                ? current.filter((s) => s !== superpower)
                                : [...current, superpower]
                              updateField("superpouvoirs", updated)
                            }}
                          >
                            {superpower}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="flex justify-end gap-2 pt-6">
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 sm:flex-none bg-transparent">
              <X className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Annuler</span>
            </Button>
            {evaluation && onDelete && (
              <Button type="button" variant="destructive" onClick={handleDelete} className="flex-1 sm:flex-none">
                <Trash2 className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Supprimer</span>
              </Button>
            )}
            <Button type="submit" className="flex-1 sm:flex-none">
              <Save className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{evaluation ? "Mettre à jour" : "Enregistrer"}</span>
            </Button>
          </div>
        </CardContent>
      </form>
    </Card>
  )
}
