"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { EvaluationForm } from "@/components/evaluation-form"
import { EvaluationsList } from "@/components/evaluations-list"
import { LoginForm } from "@/components/login-form"
import { EvaluationDisplay } from "@/components/evaluation-display"
import type { PlayerEvaluation } from "@/lib/types"
import { csvData } from "@/lib/csv-data"
import { Plus, FileText, Filter, Settings, LogOut } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { getCurrentUser, logout } from "@/lib/auth"

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null)
  const [evaluations, setEvaluations] = useState<PlayerEvaluation[]>([])
  const [playerPhotos, setPlayerPhotos] = useState<{ [playerName: string]: string }>({})
  const [showForm, setShowForm] = useState(false)
  const [showDisplay, setShowDisplay] = useState(false)
  const [displayingEvaluation, setDisplayingEvaluation] = useState<PlayerEvaluation | null>(null)
  const [displayAllEvaluations, setDisplayAllEvaluations] = useState<PlayerEvaluation[]>([])
  const [editingEvaluation, setEditingEvaluation] = useState<PlayerEvaluation | null>(null)
  const [selectedPosition, setSelectedPosition] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [savedScrollPosition, setSavedScrollPosition] = useState(0)
  const [savedFilters, setSavedFilters] = useState({ position: "all", category: "all" })
  const router = useRouter()

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      setIsAuthenticated(true)
      setCurrentUser(user)
    }
  }, [])

  useEffect(() => {
    const loadEvaluations = () => {
      const stored = localStorage.getItem("rct_evaluations")
      if (stored) {
        setEvaluations(JSON.parse(stored))
      } else {
        setEvaluations(csvData)
        localStorage.setItem("rct_evaluations", JSON.stringify(csvData))
      }

      const storedPhotos = localStorage.getItem("playerPhotos")
      if (storedPhotos) {
        setPlayerPhotos(JSON.parse(storedPhotos))
      }
    }

    // Charger au montage
    loadEvaluations()

    // Recharger quand la page redevient visible (retour depuis admin)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadEvaluations()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (evaluations.length > 0) {
      localStorage.setItem("rct_evaluations", JSON.stringify(evaluations))
    }
  }, [evaluations])

  const handleLoginSuccess = () => {
    const user = getCurrentUser()
    if (user) {
      setIsAuthenticated(true)
      setCurrentUser(user)
    }
  }

  const handleLogout = () => {
    logout()
    setIsAuthenticated(false)
    setCurrentUser(null)
  }

  const handleSaveEvaluation = (evaluation: PlayerEvaluation) => {
    if (editingEvaluation) {
      setEvaluations(evaluations.map((e) => (e.id === evaluation.id ? evaluation : e)))
      setEditingEvaluation(null)
    } else {
      setEvaluations([...evaluations, { ...evaluation, id: Date.now().toString() }])
    }
    setShowForm(false)
  }

  const handleEditEvaluation = (evaluation: PlayerEvaluation) => {
    setEditingEvaluation(evaluation)
    setShowForm(true)
  }

  const handleDeleteEvaluation = (id: string) => {
    setEvaluations(evaluations.filter((e) => e.id !== id))
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setEditingEvaluation(null)
  }

  const handleDisplayEvaluation = (evaluation: PlayerEvaluation, allEvaluations: PlayerEvaluation[]) => {
    setSavedScrollPosition(window.scrollY)
    setSavedFilters({ position: selectedPosition, category: selectedCategory })
    setDisplayingEvaluation(evaluation)
    setDisplayAllEvaluations(allEvaluations)
    setShowDisplay(true)
  }

  const handleCancelDisplay = () => {
    setShowDisplay(false)
    setDisplayingEvaluation(null)
    setDisplayAllEvaluations([])
    setTimeout(() => {
      setSelectedPosition(savedFilters.position)
      setSelectedCategory(savedFilters.category)
      requestAnimationFrame(() => {
        window.scrollTo(0, savedScrollPosition)
      })
    }, 50)
  }

  const getVisibleEvaluations = () => {
    if (!currentUser) return []

    const evaluationsWithPhotos = evaluations.map((evaluation) => ({
      ...evaluation,
      playerPhotoUrl: playerPhotos[evaluation.playerName] || evaluation.playerPhotoUrl,
    }))

    if (currentUser.role === "admin") {
      return evaluationsWithPhotos
    }

    if (currentUser.role === "supervisor") {
      return evaluationsWithPhotos.filter((e) => {
        const isOwnEvaluation = e.evaluator.toUpperCase().includes(currentUser.name.toUpperCase())

        const isAuthorizedEvaluator = currentUser.canViewEvaluators?.some((authorizedName) =>
          e.evaluator.toUpperCase().includes(authorizedName.toUpperCase()),
        )

        return isOwnEvaluation || isAuthorizedEvaluator
      })
    }

    return evaluationsWithPhotos.filter((e) => {
      const matchesEvaluator = e.evaluator.toUpperCase().includes(currentUser.name.toUpperCase())
      const matchesCategory = !currentUser.category || e.category === currentUser.category
      return matchesEvaluator && matchesCategory
    })
  }

  const visibleEvaluations = getVisibleEvaluations()

  const filteredEvaluations = visibleEvaluations.filter((e) => {
    const categoryMatch = selectedCategory === "all" || e.category === selectedCategory
    const positionMatch = selectedPosition === "all" || e.position === selectedPosition
    return categoryMatch && positionMatch
  })

  const filteredCount = filteredEvaluations.length

  if (!isAuthenticated) {
    return <LoginForm onSuccess={handleLoginSuccess} />
  }

  const getUserRoleText = () => {
    if (!currentUser) return ""
    if (currentUser.role === "admin") return "Administrateur"
    if (currentUser.role === "supervisor") return "Superviseur"
    return "Évaluateur"
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="space-y-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Évaluation Rugby</h1>
              <p className="mt-1 text-sm text-muted-foreground">Système d'évaluation des joueurs</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {currentUser?.role === "admin" && (
                <Button variant="outline" onClick={() => router.push("/admin")}>
                  <Settings className="mr-2 h-4 w-4" />
                  Administration
                </Button>
              )}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Déconnexion
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Connecté: <span className="font-medium text-foreground">{currentUser?.name}</span>
                {" - "}
                <span className="text-xs">{getUserRoleText()}</span>
              </span>
              <span className="text-sm text-muted-foreground">
                {visibleEvaluations.length} évaluation{visibleEvaluations.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {showDisplay ? (
          <div>
            <Button variant="ghost" onClick={handleCancelDisplay} className="mb-4">
              ← Retour à la liste
            </Button>
            {displayingEvaluation && (
              <EvaluationDisplay
                evaluation={displayingEvaluation}
                allEvaluations={displayAllEvaluations}
                onBack={handleCancelDisplay}
              />
            )}
          </div>
        ) : !showForm ? (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button onClick={() => setShowForm(true)} size="lg">
                <Plus className="mr-2 h-5 w-5" />
                Nouvelle évaluation
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Évaluations</h2>
                <p className="text-sm text-muted-foreground">
                  {filteredCount} évaluation{filteredCount !== 1 ? "s" : ""} affichée{filteredCount !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="position-filter" className="sr-only">
                    Filtrer par poste
                  </Label>
                  <Select value={selectedPosition} onValueChange={setSelectedPosition}>
                    <SelectTrigger id="position-filter" className="w-[140px]">
                      <SelectValue placeholder="Tous postes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous postes</SelectItem>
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

                  <Label htmlFor="category-filter" className="sr-only">
                    Filtrer par catégorie
                  </Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger id="category-filter" className="w-[160px]">
                      <SelectValue placeholder="Toutes catégories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes catégories</SelectItem>
                      <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                      <SelectItem value="Alamercery">Alamercery</SelectItem>
                      <SelectItem value="Crabos">Crabos</SelectItem>
                      <SelectItem value="Cadettes">Cadettes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {visibleEvaluations.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <FileText className="mb-4 h-16 w-16 text-muted-foreground/50" />
                  <h3 className="mb-2 text-lg font-semibold text-foreground">Aucune évaluation</h3>
                  <p className="mb-6 text-center text-sm text-muted-foreground">
                    Commencez par créer votre première évaluation de joueur
                  </p>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Créer une évaluation
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <EvaluationsList
                evaluations={filteredEvaluations}
                onEdit={handleEditEvaluation}
                onDelete={handleDeleteEvaluation}
                onDisplay={handleDisplayEvaluation}
              />
            )}
          </div>
        ) : (
          <div>
            <Button variant="ghost" onClick={handleCancelForm} className="mb-4">
              ← Retour à la liste
            </Button>
            <EvaluationForm
              evaluation={editingEvaluation}
              onSave={handleSaveEvaluation}
              onCancel={handleCancelForm}
              onDelete={handleDeleteEvaluation}
              currentUser={currentUser}
            />
          </div>
        )}
      </main>
    </div>
  )
}
