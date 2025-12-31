"use client"

// import type React from "react" // Redeclared React, this line should be removed.
import React from "react" // Correct import of React
import { useState, useEffect, useCallback } from "react" // useCallback imported
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Download, FileText, Edit2, X, Upload, Trash2, Filter, Pencil, Database } from "lucide-react"
import type { User, PlayerEvaluation, UserRole, AboveAverageConfig, Player } from "@/lib/types"
import { downloadExampleFile, downloadReadmeAsPDF } from "@/lib/utils" // Importing the missing functions
import { toggleEvaluatorSelection, handleSaveSupervisorConfig } from "@/lib/supervisor-config" // Importing the missing functions
import { saveAboveAverageConfig, defaultAboveAverageConfig } from "@/lib/above-average-config"
import { convertGoogleDriveUrl } from "@/lib/photo-utils"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import {
  getDatabases,
  saveDatabases,
  getCurrentDatabaseId,
  createNewDatabase,
  exportCurrentDatabase,
  loadDatabase,
  checkPlayerExists,
  getUniquePlayerNames,
  createBackup,
  restoreFromBackup,
  getBackupHistory,
  switchToMainDatabase,
  renameDatabase, // Ajout import renameDatabase
  renameBackup, // Ajout import renameBackup
} from "@/lib/database-manager"

export default function AdminClient({ initialPlayers }: { initialPlayers: Player[] }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [newUser, setNewUser] = useState("")
  const [newUserPassword, setNewUserPassword] = useState("")
  const [newUserRole, setNewUserRole] = useState<UserRole>("evaluator")
  const [newUserCategory, setNewUserCategory] = useState("")
  const [editingPassword, setEditingPassword] = useState<string | null>(null)
  const [playerPhotos, setPlayerPhotos] = useState<{ [playerName: string]: string }>({})
  const [newPhotoPlayer, setNewPhotoPlayer] = useState("")
  const [newPhotoUrl, setNewPhotoUrl] = useState("")
  const [supervisorConfig, setSupervisorConfig] = useState<{ [supervisorId: string]: string[] }>({})
  const [editingSupervisorId, setEditingSupervisorId] = useState<string | null>(null)
  const [selectedEvaluators, setSelectedEvaluators] = useState<string[]>([])
  const [availablePlayers, setAvailablePlayers] = useState<string[]>([])
  const [aboveConfig, setAboveConfig] = useState<AboveAverageConfig>(defaultAboveAverageConfig)

  const [authModule, setAuthModule] = useState<any>(null)
  const [csvModule, setCsvModule] = useState<any>(null)
  const [skillsModule, setSkillsModule] = useState<any>(null)
  const [googleFormsModule, setGoogleFormsModule] = useState<any>(null) // Import du module Google Forms pour parser le format spécifique
  const router = useRouter()

  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [importMode, setImportMode] = useState<"replace" | "merge" | "update">("merge")
  const [pendingImport, setPendingImport] = useState<{
    type: "evaluations" | "evaluators" | "google-forms"
    data: any
    file: File
  } | null>(null)

  const [databases, setDatabases] = useState<Database[]>([])
  const [currentDbId, setCurrentDbId] = useState<string>("default") // Renamed from currentDatabaseId to currentDbId
  const [newDatabaseName, setNewDatabaseName] = useState("")
  const [showDatabaseDialog, setShowDatabaseDialog] = useState(false)
  const [isNumberedPlayer, setIsNumberedPlayer] = useState(false)
  const [playerNumber, setPlayerNumber] = useState("")
  const [playerColor, setPlayerColor] = useState("")
  const [newPlayerName, setNewPlayerName] = useState("")
  const [newPlayerCategory, setNewPlayerCategory] = useState("") // Déclarée ici
  const [newPlayerPosition, setNewPlayerPosition] = useState("") // Déclarée ici
  const [newPlayerPhotoUrl, setNewPlayerPhotoUrl] = useState("") // Déclarée ici
  const [showAddPlayerDialog, setShowAddPlayerDialog] = useState(false) // Déclarée ici
  const [showEditPlayerDialog, setShowEditPlayerDialog] = useState(false)
  const [selectedPlayerToEdit, setSelectedPlayerToEdit] = useState("")
  const [editPlayerFirstName, setEditPlayerFirstName] = useState("")
  const [editPlayerLastName, setEditPlayerLastName] = useState("")
  const [editPlayerNumber, setEditPlayerNumber] = useState("")
  const [editPlayerColor, setEditPlayerColor] = useState("")
  const [editIsNumbered, setEditIsNumbered] = useState(false)

  const [editPlayerCategory, setEditPlayerCategory] = useState("")
  const [editPlayerPosition, setEditPlayerPosition] = useState("")
  const [editPlayerPhotoUrl, setEditPlayerPhotoUrl] = useState("")

  const [playerToEdit, setPlayerToEdit] = useState<Player | null>(null) // Added state for the player being edited

  // État pour gérer la dialog de backup et l'historique
  const [showBackupDialog, setShowBackupDialog] = useState(false)
  const [backupHistory, setBackupHistory] = useState<any[]>([])

  const [selectedDbId, setSelectedDbId] = useState<string>(currentDbId)

  const [playerFilterCategory, setPlayerFilterCategory] = React.useState<string>("all")
  const [playerFilterPosition, setPlayerFilterPosition] = React.useState<string>("all")

  const [playersRefreshTrigger, setPlayersRefreshTrigger] = React.useState(0)

  const refreshDatabaseStats = useCallback(() => {
    const allDatabases = getDatabases()
    const currentEvals = getCurrentEvaluationsCount()
    const currentUsers = getCurrentUsersCount()

    const uniqueDatabases = allDatabases.filter(
      (db, index, self) =>
        db.id !== "default" && db.name !== "Base principale" && index === self.findIndex((d) => d.id === db.id),
    )

    setDatabases(uniqueDatabases)
  }, [currentDbId]) // Added currentDbId to dependencies

  const getCurrentEvaluationsCount = () => {
    if (typeof window === "undefined") return 0
    const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
    return evaluations.length
  }

  // Fonction pour obtenir le nombre d'utilisateurs dans la base actuelle (à adapter si les users sont stockés différemment par DB)
  const getCurrentUsersCount = () => {
    if (typeof window === "undefined") return 0
    // Pour l'instant, les utilisateurs sont globaux, donc on retourne le nombre total
    // Si les utilisateurs deviennent spécifiques à chaque DB, cette fonction devra être modifiée
    const users = JSON.parse(localStorage.getItem("rct_users") || "[]")
    return users.length
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      Promise.all([
        import("@/lib/auth"),
        import("@/lib/csv-utils"),
        import("@/lib/skills-csv"),
        import("@/lib/csv-google-forms-import"), // Ajout du module Google Forms
      ]).then(([authMod, csvMod, skillsMod, googleFormsMod]) => {
        setAuthModule(authMod)
        setCsvModule(csvMod)
        setSkillsModule(skillsMod)
        setGoogleFormsModule(googleFormsMod) // Stockage du module Google Forms
      })
    }
  }, [])

  useEffect(() => {
    if (authModule && typeof window !== "undefined") {
      const user = authModule.getCurrentUser()
      if (!user || user.role !== "admin") {
        router.push("/")
        return
      }
      setCurrentUser(user)
      loadUsers()
      loadPlayerPhotos()
      loadSupervisorConfig()
      loadAvailablePlayers()
      refreshDatabaseStats()
      setBackupHistory(getBackupHistory())
      // Initialiser selectedDbId après le chargement initial
      setSelectedDbId(getCurrentDatabaseId() || "default")
    }
  }, [authModule, router, refreshDatabaseStats]) // Added refreshDatabaseStats to dependencies

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshDatabaseStats()
        loadAvailablePlayers()
        // Mettre à jour l'historique des backups quand la page redevient visible
        setBackupHistory(getBackupHistory())
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [refreshDatabaseStats]) // Added refreshDatabaseStats to dependencies

  const loadUsers = () => {
    if (authModule) {
      const allUsers = authModule.getUsers()
      setUsers(allUsers)
    }
  }

  const loadPlayerPhotos = () => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("playerPhotos")
      if (stored) {
        setPlayerPhotos(JSON.parse(stored))
      }
    }
  }

  const loadSupervisorConfig = () => {
    if (typeof window !== "undefined") {
      const allUsers = authModule?.getUsers() || []
      const config: { [supervisorId: string]: string[] } = {}
      allUsers.forEach((user: User) => {
        if (user.role === "supervisor" && user.canViewEvaluators) {
          config[user.id] = user.canViewEvaluators
        }
      })
      setSupervisorConfig(config)
    }
  }

  const loadAvailablePlayers = () => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("rct_evaluations")
      if (stored) {
        const evals = JSON.parse(stored)
        const uniquePlayers = Array.from(new Set(evals.map((e: PlayerEvaluation) => e.playerName))).sort()
        setAvailablePlayers(uniquePlayers)
      }
      refreshDatabaseStats()
    }
  }

  const savePlayerPhotos = (photos: { [playerName: string]: string }) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("playerPhotos", JSON.stringify(photos))
      setPlayerPhotos(photos)
    }
  }

  const handleLogout = () => {
    if (authModule) {
      authModule.logout()
      router.push("/")
    }
  }

  const handleAddUser = () => {
    if (newUser && newUserPassword && authModule) {
      const success = authModule.addUser(newUser, newUserPassword, newUserRole, undefined)
      if (success) {
        if (newUserRole === "evaluator" && newUserCategory) {
          authModule.updateUserCategory(newUser, newUserCategory)
        }
        setNewUser("")
        setNewUserPassword("")
        setNewUserRole("evaluator")
        setNewUserCategory("")
        loadUsers()
      }
    }
  }

  const handleRemoveUser = (userId: string) => {
    if (authModule && window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      authModule.removeUser(userId)
      loadUsers()
    }
  }

  const handleUpdatePassword = (userId: string) => {
    if (editingPassword) {
      if (authModule) {
        authModule.updateUserPassword(userId, editingPassword)
        setEditingPassword(null)
        loadUsers()
      }
    }
  }

  const handleAddPhoto = () => {
    if (newPhotoPlayer && newPhotoUrl) {
      const convertedUrl = convertGoogleDriveUrl(newPhotoUrl)
      const updated = { ...playerPhotos, [newPhotoPlayer]: convertedUrl }
      savePlayerPhotos(updated)
      setNewPhotoPlayer("")
      setNewPhotoUrl("")
    }
  }

  const handleRemovePhoto = (playerName: string) => {
    const updated = { ...playerPhotos }
    delete updated[playerName]
    savePlayerPhotos(updated)
  }

  const handleExportEvaluations = () => {
    if (csvModule && typeof window !== "undefined") {
      const evaluationsData = localStorage.getItem("rct_evaluations")
      const evaluations = evaluationsData ? JSON.parse(evaluationsData) : []
      const csvContent = csvModule.exportEvaluationsToCSV(evaluations)
      csvModule.downloadCSV(csvContent, `evaluations-${new Date().toISOString().split("T")[0]}.csv`)
    }
  }

  const handleExportEvaluators = () => {
    if (authModule && csvModule && typeof window !== "undefined") {
      const users = authModule.getUsers()
      const evaluators = users.filter((u) => u.role === "evaluator" || u.role === "supervisor")
      const csvContent = csvModule.exportEvaluatorsToCSV(evaluators)
      csvModule.downloadCSV(csvContent, `evaluateurs-${new Date().toISOString().split("T")[0]}.csv`)
    }
  }

  const handleExportPlayers = () => {
    if (csvModule && typeof window !== "undefined") {
      const evaluationsData = localStorage.getItem("rct_evaluations")
      const evaluations = evaluationsData ? JSON.parse(evaluationsData) : []
      const csvContent = csvModule.exportPlayersToCSV(evaluations)
      csvModule.downloadCSV(csvContent, `joueurs-${new Date().toISOString().split("T")[0]}.csv`)
    }
  }

  const handleExportCategories = () => {
    if (csvModule && typeof window !== "undefined") {
      const evaluationsData = localStorage.getItem("rct_evaluations")
      const evaluations = evaluationsData ? JSON.parse(evaluationsData) : []
      const csvContent = csvModule.exportCategoriesToCSV(evaluations)
      csvModule.downloadCSV(csvContent, `categories-${new Date().toISOString().split("T")[0]}.csv`)
    }
  }

  const handleExportSkills = async () => {
    if (!skillsModule) return

    try {
      const { loadSkillsConfig } = await import("@/lib/skills-config")
      const config = loadSkillsConfig()
      const csvContent = skillsModule.exportSkillsConfigToCSV(config)

      skillsModule.downloadSkillsCSV(csvContent, `sous-competences-${new Date().toISOString().split("T")[0]}.csv`)

      alert("Configuration des sous-competences exportée avec succès")
    } catch (error) {
      console.error("Erreur lors de l'export:", error)
      alert("Erreur lors de l'export de la configuration")
    }
  }

  const handleImportEvaluators = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && csvModule && authModule) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const newUsers = csvModule.importEvaluatorsFromCSV(text)

        setPendingImport({ type: "evaluators", data: newUsers, file })
        setImportDialogOpen(true)
      }
      reader.readAsText(file)
    }
    // Réinitialiser l'input pour permettre de réimporter le même fichier
    event.target.value = ""
  }

  const handleImportEvaluations = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && csvModule && typeof window !== "undefined") {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const newEvaluations = csvModule.importEvaluationsFromCSV(text)

        setPendingImport({ type: "evaluations", data: newEvaluations, file })
        setImportDialogOpen(true)
      }
      reader.readAsText(file)
    }
    event.target.value = ""
  }

  const handleImportPlayers = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && csvModule && typeof window !== "undefined") {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const players = csvModule.importPlayersFromCSV(text)

        // Les joueurs sont déjà dans les évaluations, pas besoin de stockage séparé
        // Cette import pourrait servir à créer des évaluations vides pour de nouveaux joueurs
        alert(`${players.length} joueurs importés avec succès`)
      }
      reader.readAsText(file)
    }
  }

  const handleImportCategories = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && csvModule) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const categories = csvModule.importCategoriesFromCSV(text)

        // Les catégories sont déjà dans les évaluations, pas besoin de stockage séparé
        alert(`${categories.length} catégories importées avec succès`)
      }
      reader.readAsText(file)
    }
  }

  const handleImportSkills = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !skillsModule) return

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string
        const config = skillsModule.importSkillsConfigFromCSV(text)

        const { saveSkillsConfig } = await import("@/lib/skills-config")
        saveSkillsConfig(config)

        alert("Configuration des sous-compétences importée avec succès. Rechargez la page pour voir les changements.")
      } catch (error) {
        console.error("Erreur lors de l'import:", error)
        alert("Erreur lors de l'import de la configuration")
      }
    }
    reader.readAsText(file)
  }

  const handleResetSkills = async () => {
    if (!confirm("Êtes-vous sûr de vouloir réinitialiser toutes les sous-compétences aux valeurs par défaut ?")) {
      return
    }

    try {
      const { resetToDefaultSkills } = await import("@/lib/skills-config")
      resetToDefaultSkills()
      alert("Configuration réinitialisée avec succès. Rechargez la page pour voir les changements.")
    } catch (error) {
      console.error("Erreur lors de la réinitialisation:", error)
      alert("Erreur lors de la réinitialisation")
    }
  }

  const handleImportGoogleFormsEvaluations = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && googleFormsModule && typeof window !== "undefined") {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const newEvaluations = googleFormsModule.parseGoogleFormsCSV(text)

        setPendingImport({ type: "google-forms", data: newEvaluations, file })
        setImportDialogOpen(true)
      }
      reader.readAsText(file)
    }
    event.target.value = ""
  }

  const handleImportModeConfirm = () => {
    if (!pendingImport) return

    const { type, data } = pendingImport

    if (type === "evaluations" || type === "google-forms") {
      const existingData = localStorage.getItem("rct_evaluations")
      const existingEvaluations = existingData ? JSON.parse(existingData) : []
      let finalEvaluations: any[] = []

      if (importMode === "replace") {
        // Remplacer toutes les données
        finalEvaluations = data
      } else if (importMode === "merge") {
        // Fusionner: ajouter toutes les nouvelles aux existantes
        finalEvaluations = [...existingEvaluations, ...data]
      } else if (importMode === "update") {
        // Mettre à jour: remplacer les doublons par ID, ajouter les nouveaux
        const existingMap = new Map(existingEvaluations.map((e: any) => [e.id, e]))
        data.forEach((newEval: any) => {
          existingMap.set(newEval.id, newEval)
        })
        finalEvaluations = Array.from(existingMap.values())
      }

      localStorage.setItem("rct_evaluations", JSON.stringify(finalEvaluations))
      alert(
        `${data.length} évaluation(s) importée(s) avec succès (mode: ${importMode === "replace" ? "remplacement" : importMode === "merge" ? "fusion" : "mise à jour"})`,
      )
    } else if (type === "evaluators") {
      const existingUsers = authModule.getUsers()

      if (importMode === "replace") {
        // Supprimer tous les évaluateurs et ajouter les nouveaux
        existingUsers.forEach((u: User) => {
          if (u.role === "evaluator") {
            authModule.removeUser(u.name)
          }
        })
        data.forEach((newUser: any) => {
          authModule.addUser(newUser.name, newUser.password, "evaluator")
        })
      } else if (importMode === "merge") {
        // Ajouter uniquement les nouveaux
        data.forEach((newUser: any) => {
          const exists = existingUsers.find((u: User) => u.name === newUser.name)
          if (!exists) {
            authModule.addUser(newUser.name, newUser.password, "evaluator")
          }
        })
      } else if (importMode === "update") {
        // Mettre à jour les existants, ajouter les nouveaux
        data.forEach((newUser: any) => {
          const existing = existingUsers.find((u: User) => u.name === newUser.name)
          if (existing) {
            authModule.removeUser(existing.name)
            authModule.addUser(newUser.name, newUser.password, "evaluator")
          } else {
            authModule.addUser(newUser.name, newUser.password, "evaluator")
          }
        })
      }

      alert(
        `Évaluateurs importés avec succès (mode: ${importMode === "replace" ? "remplacement" : importMode === "merge" ? "fusion" : "mise à jour"})`,
      )
    }

    setImportDialogOpen(false)
    setPendingImport(null)
    window.location.reload()
  }

  const handleDeleteAllEvaluations = () => {
    if (
      window.confirm(
        "⚠️ ATTENTION : Êtes-vous sûr de vouloir supprimer TOUTES les évaluations ? Cette action est irréversible !",
      )
    ) {
      if (
        window.confirm("Dernière confirmation : Toutes les évaluations seront définitivement supprimées. Continuer ?")
      ) {
        localStorage.removeItem("rct_evaluations")
        alert("Toutes les évaluations ont été supprimées avec succès.")
        // Recharger la page pour mettre à jour l'interface
        window.location.reload()
      }
    }
  }

  const handleKeepOnlyPlayer = () => {
    const playerName = prompt("Entrez le nom exact du joueur à garder :")
    if (!playerName) return

    if (typeof window !== "undefined") {
      const evaluationsStr = localStorage.getItem("rct_evaluations")
      if (!evaluationsStr) {
        alert("Aucune évaluation trouvée")
        return
      }

      const evaluations = JSON.parse(evaluationsStr)
      const filtered = evaluations.filter(
        (e: PlayerEvaluation) => e.playerName.toLowerCase() === playerName.toLowerCase(),
      )

      if (filtered.length === 0) {
        alert(`Aucune évaluation trouvée pour le joueur "${playerName}".`)
        return
      }

      if (
        window.confirm(
          `${filtered.length} évaluation(s) trouvée(s) pour ${playerName}.\n` +
            `Les ${evaluations.length - filtered.length} autres évaluations seront supprimées.\n\n` +
            `Confirmer cette action ?`,
        )
      ) {
        localStorage.setItem("rct_evaluations", JSON.stringify(filtered))
        alert(`Seules les évaluations de ${playerName} ont été conservées.`)
        window.location.reload()
      }
    }
  }

  const handleEditPhoto = (playerName: string) => {
    setNewPhotoPlayer(playerName)
    setNewPhotoUrl(playerPhotos[playerName] || "")
  }

  const handleSaveAboveConfig = () => {
    saveAboveAverageConfig(aboveConfig)
    alert('Configuration du logo "Au-dessus" enregistrée avec succès')
  }

  const handleCreateDatabase = () => {
    if (!newDatabaseName.trim()) {
      alert("Veuillez entrer un nom pour la nouvelle base de données")
      return
    }

    createBackup()

    if (currentDbId !== "default") {
      const currentDb = exportCurrentDatabase()
      const allDatabases = getDatabases()
      const existingIndex = allDatabases.findIndex((db) => db.id === currentDbId)

      if (existingIndex >= 0) {
        allDatabases[existingIndex] = currentDb
      } else {
        allDatabases.push(currentDb)
      }
      saveDatabases(allDatabases)
    }

    const newDb = createNewDatabase(newDatabaseName.trim())

    loadDatabase(newDb)

    const allDatabases = getDatabases()
    allDatabases.push(newDb)
    saveDatabases(allDatabases)

    setCurrentDbId(newDb.id)
    setNewDatabaseName("")
    setShowDatabaseDialog(false)
    refreshDatabaseStats()
    setBackupHistory(getBackupHistory())

    alert(`Base de données "${newDb.name}" créée et activée avec succès. Les données précédentes ont été sauvegardées.`)
    window.location.reload() // Recharger pour s'assurer que tout est bien pris en compte
  }

  // Modifié pour utiliser switchToMainDatabase et intégrer la logique de backup
  const handleSwitchDatabase = async (dbId: string) => {
    const currentCount = getCurrentEvaluationsCount()

    if (dbId === "default") {
      if (
        !confirm(
          `Revenir à la base principale ? Un backup de la base actuelle (${currentCount} évaluations) sera créé automatiquement.`,
        )
      ) {
        return
      }
      switchToMainDatabase()
    } else {
      const dbs = getDatabases()
      const targetDb = dbs.find((db) => db.id === dbId)

      if (!targetDb) return

      if (
        !confirm(
          `Charger la base "${targetDb.name}" (${targetDb.evaluations?.length || 0} évaluations) ? Un backup de la base actuelle (${currentCount} évaluations) sera créé automatiquement.`,
        )
      ) {
        return
      }

      loadDatabase(targetDb)
    }

    setCurrentDbId(dbId)
    refreshDatabaseStats()
    setBackupHistory(getBackupHistory()) // Mettre à jour l'historique des backups
    alert("Base de données changée avec succès. Les données précédentes ont été sauvegardées.")
    window.location.reload() // Recharger pour s'assurer que tout est bien pris en compte
  }

  const handleValidateSwitch = () => {
    if (selectedDbId === currentDbId) {
      alert("Cette base est déjà active.")
      return
    }
    handleSwitchDatabase(selectedDbId)
  }

  // Nouvelle fonction pour restaurer un backup
  const handleRestoreBackup = (backupIndex: number) => {
    const backup = backupHistory[backupIndex]
    if (!backup) return

    if (
      !confirm(
        `Restaurer le backup du ${new Date(backup.timestamp).toLocaleString()} (${backup.evaluationsCount} évaluations) ? Cela remplacera les données actuelles.`,
      )
    ) {
      return
    }

    const success = restoreFromBackup(backupIndex)
    if (success) {
      alert("Backup restauré avec succès ! Rechargez la page pour voir les modifications.")
      window.location.reload()
    } else {
      alert("Erreur lors de la restauration du backup")
    }
  }

  // Nouvelle fonction pour créer un backup manuel
  const handleCreateManualBackup = () => {
    createBackup()
    setBackupHistory(getBackupHistory())
    alert("Backup manuel créé avec succès")
  }

  const handleRenameBackup = (index: number, currentName: string) => {
    const newName = prompt("Nouveau nom du backup:", currentName)
    if (newName && newName.trim() && newName !== currentName) {
      const success = renameBackup(index, newName.trim())
      if (success) {
        setBackupHistory(getBackupHistory())
      } else {
        alert("Erreur lors du renommage du backup")
      }
    }
  }

  const handleExportDatabase = () => {
    const currentDb = exportCurrentDatabase()
    const dataStr = JSON.stringify(currentDb, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `base-${currentDb.name}-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportDatabase = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedDb = JSON.parse(e.target?.result as string) as Database

        if (!importedDb.id || !importedDb.evaluations) {
          alert("Fichier de base de données invalide")
          return
        }

        const allDatabases = getDatabases()
        // Assurer que l'ID est unique
        if (allDatabases.some((db) => db.id === importedDb.id)) {
          importedDb.id = `${importedDb.id}-${Date.now()}` // Générer un nouvel ID si conflit
        }
        importedDb.createdAt = importedDb.createdAt || new Date().toISOString() // Assurer la présence de la date

        allDatabases.push(importedDb)
        saveDatabases(allDatabases)
        setDatabases(allDatabases) // Mettre à jour l'état local

        alert(`Base de données "${importedDb.name}" importée avec succès`)
      } catch (error) {
        alert("Erreur lors de l'import de la base de données")
        console.error(error)
      }
    }
    reader.readAsText(file)
    event.target.value = ""
  }

  const handleDeleteDatabase = (dbId: string) => {
    if (dbId === currentDbId) {
      alert("Vous ne pouvez pas supprimer la base de données active")
      return
    }

    const dbToDelete = databases.find((db) => db.id === dbId)
    if (!dbToDelete) return

    if (!confirm(`Supprimer la base de données "${dbToDelete.name}" ? Cette action est irréversible.`)) {
      return
    }

    const updatedDbs = databases.filter((db) => db.id !== dbId)
    saveDatabases(updatedDbs)
    setDatabases(updatedDbs) // Mettre à jour l'état local
    alert("Base de données supprimée")
  }

  const handleRenameDatabase = (dbId: string) => {
    const dbToRename = databases.find((db) => db.id === dbId)
    if (!dbToRename) return

    const newName = prompt(`Renommer la base de données "${dbToRename.name}"`, dbToRename.name)
    if (!newName || newName.trim() === "") return
    if (newName === dbToRename.name) return

    const success = renameDatabase(dbId, newName.trim())

    if (success) {
      refreshDatabaseStats()
      alert("Base de données renommée avec succès")
    } else {
      alert("Erreur lors du renommage de la base de données")
    }
  }

  const handleAddPlayer = () => {
    let finalPlayerName = ""

    if (isNumberedPlayer) {
      if (!playerNumber || !playerColor) {
        alert("Veuillez sélectionner un numéro et une couleur")
        return
      }
      finalPlayerName = `${playerNumber} ${playerColor.toUpperCase()}`
    } else {
      if (!newPlayerName.trim()) {
        alert("Veuillez entrer un nom de joueur")
        return
      }
      finalPlayerName = newPlayerName.trim()
    }

    // Vérification des doublons
    if (checkPlayerExists(finalPlayerName)) {
      alert(`Le joueur "${finalPlayerName}" existe déjà dans la base de données`)
      return
    }

    // Créer une évaluation vide pour le nouveau joueur
    const newEvaluation = {
      id: `eval_${Date.now()}`,
      timestamp: new Date().toISOString(),
      evaluator: "Admin",
      category: newPlayerCategory || "Non définie",
      playerName: finalPlayerName,
      playerPhotoUrl: newPlayerPhotoUrl ? convertGoogleDriveUrl(newPhotoUrl) : undefined,
      position: newPlayerPosition || undefined,
      globalRating: 0,
    }

    const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
    evaluations.push(newEvaluation)
    localStorage.setItem("rct_evaluations", JSON.stringify(evaluations))

    // Ajouter la photo si fournie
    if (newPlayerPhotoUrl) {
      const photos = JSON.parse(localStorage.getItem("playerPhotos") || "{}")
      photos[finalPlayerName] = convertGoogleDriveUrl(newPhotoUrl)
      localStorage.setItem("playerPhotos", JSON.stringify(photos))
      setPlayerPhotos(photos)
    }

    alert(`Joueur "${finalPlayerName}" ajouté avec succès`)
    setShowAddPlayerDialog(false)
    setIsNumberedPlayer(false)
    setPlayerNumber("")
    setPlayerColor("")
    setNewPlayerName("")
    setNewPlayerCategory("")
    setNewPlayerPosition("")
    setNewPlayerPhotoUrl("")
    setPlayersRefreshTrigger((prev) => prev + 1)
  }

  const handleOpenEditPlayer = (playerName: string) => {
    setSelectedPlayerToEdit(playerName)

    const match = playerName.match(/^(\d+)\s+(BLEU|BLANC|ROUGE|JAUNE|NOIR)$/i)
    if (match) {
      setEditIsNumbered(true)
      setEditPlayerNumber(match[1])
      setEditPlayerColor(match[2].toLowerCase())
      setEditPlayerFirstName("")
      setEditPlayerLastName("")
    } else {
      // Nom classique (format: "Prénom NOM")
      setEditIsNumbered(false)
      const nameParts = playerName.split(" ")
      if (nameParts.length >= 2) {
        setEditPlayerFirstName(nameParts[0])
        setEditPlayerLastName(nameParts.slice(1).join(" "))
      } else {
        setEditPlayerFirstName(playerName)
        setEditPlayerLastName("")
      }
      setEditPlayerNumber("")
      setEditPlayerColor("")
    }

    // Charger les autres détails du joueur si disponibles
    const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
    const playerEval = evaluations.find((e: PlayerEvaluation) => e.playerName === playerName)
    if (playerEval) {
      setEditPlayerCategory(playerEval.category || "")
      setEditPlayerPosition(playerEval.position || "")
    }
    setEditPlayerPhotoUrl(playerPhotos[playerName] || "")

    setShowEditPlayerDialog(true)
  }

  const handleSaveEditPlayer = () => {
    if (!selectedPlayerToEdit) return

    let newPlayerName = ""
    if (editIsNumbered) {
      if (!editPlayerNumber || !editPlayerColor) {
        alert("Veuillez sélectionner un numéro et une couleur")
        return
      }
      newPlayerName = `${editPlayerNumber} ${editPlayerColor.toUpperCase()}`
    } else {
      if (!editPlayerFirstName.trim() || !editPlayerLastName.trim()) {
        alert("Veuillez remplir le prénom et le nom")
        return
      }
      newPlayerName = `${editPlayerFirstName.trim()} ${editPlayerLastName.trim().toUpperCase()}`
    }

    if (newPlayerName === selectedPlayerToEdit) {
      // Si le nom n'a pas changé, on met juste à jour les autres infos
      if (editPlayerCategory || editPlayerPosition || editPlayerPhotoUrl) {
        const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
        evaluations.forEach((evaluation: any) => {
          if (evaluation.playerName === selectedPlayerToEdit) {
            if (editPlayerCategory) evaluation.category = editPlayerCategory
            if (editPlayerPosition) evaluation.position = editPlayerPosition
          }
        })
        localStorage.setItem("rct_evaluations", JSON.stringify(evaluations))

        if (editPlayerPhotoUrl) {
          const photos = JSON.parse(localStorage.getItem("playerPhotos") || "{}")
          photos[selectedPlayerToEdit] = convertGoogleDriveUrl(editPlayerPhotoUrl)
          localStorage.setItem("playerPhotos", JSON.stringify(photos))
          setPlayerPhotos(photos)
        }
        alert(`Détails du joueur "${selectedPlayerToEdit}" mis à jour`)
        setShowEditPlayerDialog(false)
        setSelectedPlayerToEdit("")
        setEditPlayerFirstName("")
        setEditPlayerLastName("")
        setEditPlayerNumber("")
        setEditPlayerColor("")
        setEditPlayerCategory("")
        setEditPlayerPosition("")
        setEditPlayerPhotoUrl("")
        setPlayersRefreshTrigger((prev) => prev + 1)
        return
      }
      setShowEditPlayerDialog(false)
      return
    }

    // Vérifier si le nouveau nom existe déjà
    if (checkPlayerExists(newPlayerName)) {
      alert(`Le joueur "${newPlayerName}" existe déjà`)
      return
    }

    // Mettre à jour toutes les évaluations de ce joueur
    const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
    evaluations.forEach((evaluation: any) => {
      if (evaluation.playerName === selectedPlayerToEdit) {
        evaluation.playerName = newPlayerName
        if (editPlayerCategory) evaluation.category = editPlayerCategory
        if (editPlayerPosition) evaluation.position = editPlayerPosition
      }
    })
    localStorage.setItem("rct_evaluations", JSON.stringify(evaluations))

    // Mettre à jour la photo si elle existe
    const photos = JSON.parse(localStorage.getItem("playerPhotos") || "{}")
    if (photos[selectedPlayerToEdit]) {
      photos[newPlayerName] = photos[selectedPlayerToEdit]
      delete photos[selectedPlayerToEdit]
      localStorage.setItem("playerPhotos", JSON.stringify(photos))
      setPlayerPhotos(photos)
    }

    alert(`Joueur renommé de "${selectedPlayerToEdit}" à "${newPlayerName}"`)
    setShowEditPlayerDialog(false)
    setSelectedPlayerToEdit("")
    setEditPlayerFirstName("")
    setEditPlayerLastName("")
    setEditPlayerNumber("")
    setEditPlayerColor("")
    setEditPlayerCategory("")
    setEditPlayerPosition("")
    setEditPlayerPhotoUrl("")
    setPlayersRefreshTrigger((prev) => prev + 1)
  }

  const handleDeletePlayer = (playerName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le joueur "${playerName}" et toutes ses évaluations ?`)) {
      return
    }

    // Supprimer toutes les évaluations de ce joueur
    const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
    const filtered = evaluations.filter((evaluation: any) => evaluation.playerName !== playerName)
    localStorage.setItem("rct_evaluations", JSON.stringify(filtered))

    // Supprimer la photo
    const photos = JSON.parse(localStorage.getItem("playerPhotos") || "{}")
    delete photos[playerName]
    localStorage.setItem("playerPhotos", JSON.stringify(photos))
    setPlayerPhotos(photos)

    alert(`Joueur "${playerName}" supprimé avec succès`)
    // Mettre à jour la liste des joueurs disponibles après suppression
    loadAvailablePlayers()
    setPlayersRefreshTrigger((prev) => prev + 1)
  }

  // Préparation des données de joueurs pour l'affichage dans la table
  const players = React.useMemo(() => {
    const allEvaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
    const playerMap = new Map<string, Player>()

    allEvaluations.forEach((evalData: PlayerEvaluation) => {
      if (!playerMap.has(evalData.playerName)) {
        playerMap.set(evalData.playerName, {
          name: evalData.playerName,
          category: evalData.category || "",
          position: evalData.position || "",
          photoUrl: playerPhotos[evalData.playerName] || "",
        })
      } else {
        // Mettre à jour les infos si elles sont plus complètes
        const existingPlayer = playerMap.get(evalData.playerName)!
        if (!existingPlayer.category && evalData.category) existingPlayer.category = evalData.category
        if (!existingPlayer.position && evalData.position) existingPlayer.position = evalData.position
        if (!existingPlayer.photoUrl && playerPhotos[evalData.playerName])
          existingPlayer.photoUrl = playerPhotos[evalData.playerName]
      }
    })

    // Ajouter les joueurs créés manuellement mais sans évaluation encore
    const currentPlayers = getUniquePlayerNames().map((name) => ({
      name,
      category: "",
      position: "",
      photoUrl: playerPhotos[name] || "",
    }))
    currentPlayers.forEach((p) => {
      if (!playerMap.has(p.name)) {
        playerMap.set(p.name, p)
      } else {
        const existing = playerMap.get(p.name)!
        if (!existing.photoUrl && p.photoUrl) existing.photoUrl = p.photoUrl
      }
    })

    return Array.from(playerMap.values())
  }, [playerPhotos, playersRefreshTrigger])

  const filteredPlayers = React.useMemo(() => {
    return players.filter((player) => {
      if (playerFilterCategory !== "all" && player.category !== playerFilterCategory) return false
      if (playerFilterPosition !== "all" && player.position !== playerFilterPosition) return false
      return true
    })
  }, [players, playerFilterCategory, playerFilterPosition])

  const positionOptions = ["1/3", "2", "4/5", "6/7", "8", "9", "10", "11/14", "12/13", "15"]

  if (!authModule || !csvModule || !skillsModule || !googleFormsModule) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des fonctionnalités...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return null
  }

  const evaluators = users.filter((u) => u.role === "evaluator")
  const supervisors = users.filter((u) => u.role === "supervisor")

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800"
      case "supervisor":
        return "bg-blue-100 text-blue-800"
      case "evaluator":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Administration</h1>
          <p className="text-muted-foreground mb-3">Connecté en tant que {currentUser.username}</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => (window.location.href = "/")}>
              Retour aux évaluations
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              Déconnexion
            </Button>
          </div>
        </div>

        {currentUser.role === "admin" && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Exporter les données</CardTitle>
                <CardDescription>Télécharger les données au format CSV</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button onClick={handleExportEvaluations} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter les évaluations
                  </Button>
                  <Button onClick={handleExportEvaluators} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter les évaluateurs
                  </Button>
                  <Button onClick={handleExportPlayers} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter les joueurs
                  </Button>
                  <Button onClick={handleExportCategories} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter les catégories
                  </Button>
                  <Button onClick={handleExportSkills} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter les sous-compétences
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Importer les données</CardTitle>
                <CardDescription>Importer des données depuis des fichiers CSV</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="import-evaluations">Importer les évaluations (Format standard)</Label>
                    <Input
                      id="import-evaluations"
                      type="file"
                      accept=".csv"
                      onChange={handleImportEvaluations}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="import-google-forms">Importer depuis Google Forms</Label>
                    <Input
                      id="import-google-forms"
                      type="file"
                      accept=".csv"
                      onChange={handleImportGoogleFormsEvaluations}
                      className="mt-2"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Format: EVA-JOUEUR-RCT-LIGHT-1 (réponses)</p>
                  </div>
                  <div>
                    <Label htmlFor="import-evaluators">Importer les évaluateurs</Label>
                    <Input
                      id="import-evaluators"
                      type="file"
                      accept=".csv"
                      onChange={handleImportEvaluators}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="import-players">Importer les joueurs</Label>
                    <Input
                      id="import-players"
                      type="file"
                      accept=".csv"
                      onChange={handleImportPlayers}
                      className="mt-2"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Format CSV: Nom,Catégorie,Poste,PhotoURL</p>
                  </div>
                  <div>
                    <Label htmlFor="import-categories">Importer les catégories</Label>
                    <Input
                      id="import-categories"
                      type="file"
                      accept=".csv"
                      onChange={handleImportCategories}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="import-skills">Importer les sous-compétences</Label>
                    <Input
                      id="import-skills"
                      type="file"
                      accept=".csv"
                      onChange={handleImportSkills}
                      className="mt-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gestion des photos des joueurs</CardTitle>
                <CardDescription>Ajouter ou modifier les photos des joueurs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="photo-player">Nom du joueur</Label>
                    <Select value={newPhotoPlayer} onValueChange={setNewPhotoPlayer}>
                      <SelectTrigger id="photo-player">
                        <SelectValue placeholder="Sélectionner un joueur" />
                      </SelectTrigger>
                      <SelectContent>
                        {availablePlayers.map((player) => (
                          <SelectItem key={player} value={player}>
                            {player}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="photo-url">URL de la photo</Label>
                    <Input
                      id="photo-url"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleAddPhoto} className="w-full">
                      Ajouter/Modifier
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold">Photos actuelles</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                    {Object.entries(playerPhotos).map(([player, url]) => (
                      <div key={player} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <Image
                            src={url || "/placeholder.svg"}
                            alt={player}
                            width={40}
                            height={40}
                            className="rounded-full object-cover"
                          />
                          <span className="text-sm">{player}</span>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleEditPhoto(player)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleRemovePhoto(player)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration du logo &quot;Au-dessus&quot;</CardTitle>
                <CardDescription>
                  Définissez quand afficher le logo &quot;Au-dessus&quot; sur les évaluations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="above-enabled"
                    checked={aboveConfig.enabled}
                    onChange={(e) => setAboveConfig({ ...aboveConfig, enabled: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="above-enabled">Activer l'affichage du logo &quot;Au-dessus&quot;</Label>
                </div>

                <div className="space-y-3">
                  <Label>Critères de comparaison (cumulables)</Label>
                  <p className="text-sm text-muted-foreground">
                    Le logo s'affiche uniquement si TOUS les critères cochés sont satisfaits
                  </p>

                  <div className="space-y-2 pl-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="mode-global"
                        checked={aboveConfig.modes.global}
                        onChange={(e) =>
                          setAboveConfig({
                            ...aboveConfig,
                            modes: { ...aboveConfig.modes, global: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                      <Label htmlFor="mode-global" className="font-normal">
                        Moyenne globale (toutes les évaluations)
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="mode-category"
                        checked={aboveConfig.modes.category}
                        onChange={(e) =>
                          setAboveConfig({
                            ...aboveConfig,
                            modes: { ...aboveConfig.modes, category: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                      <Label htmlFor="mode-category" className="font-normal">
                        Moyenne par catégorie (Gaudermen, Crabos, etc.)
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="mode-position"
                        checked={aboveConfig.modes.position}
                        onChange={(e) =>
                          setAboveConfig({
                            ...aboveConfig,
                            modes: { ...aboveConfig.modes, position: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                      <Label htmlFor="mode-position" className="font-normal">
                        Moyenne par poste (piliers, talonneurs, etc.)
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="mode-own"
                        checked={aboveConfig.modes.ownAverage}
                        onChange={(e) =>
                          setAboveConfig({
                            ...aboveConfig,
                            modes: { ...aboveConfig.modes, ownAverage: e.target.checked },
                          })
                        }
                        className="h-4 w-4"
                      />
                      <Label htmlFor="mode-own" className="font-normal">
                        Moyenne des 5 sous-compétences principales de l'évaluation
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border p-4 bg-muted/20">
                  <p className="text-sm text-muted-foreground">
                    <strong>Exemple:</strong> Si vous cochez "Moyenne globale" ET "Moyenne par catégorie", le logo
                    s'affichera uniquement si le joueur est au-dessus de la moyenne globale ET au-dessus de la moyenne
                    de sa catégorie.
                  </p>
                </div>

                <Button onClick={handleSaveAboveConfig}>Enregistrer la configuration</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fichiers exemples CSV</CardTitle>
                <CardDescription>Télécharger les fichiers exemples pour comprendre le format attendu</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    onClick={() => downloadExampleFile("exemple-evaluations.csv")}
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Exemple Évaluations
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => downloadExampleFile("exemple-evaluateurs.csv")}
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Exemple Évaluateurs
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => downloadExampleFile("exemple-joueurs.csv")}
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Exemple Joueurs
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => downloadExampleFile("exemple-categories.csv")}
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Exemple Catégories
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => downloadExampleFile("exemple-sous-competences.csv")}
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Exemple Sous-compétences
                  </Button>
                </div>
                <div className="pt-4 border-t">
                  <Button variant="secondary" onClick={downloadReadmeAsPDF} className="w-full">
                    <FileText className="mr-2 h-4 w-4" />
                    Télécharger le guide d'importation (PDF)
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration des sous-compétences</CardTitle>
                <CardDescription>
                  Gérer les sous-compétences pour chaque domaine d'évaluation et les spécificités par poste
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button onClick={handleExportSkills} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter la configuration
                  </Button>
                  <div>
                    <Label htmlFor="import-skills" className="cursor-pointer">
                      <Button type="button" variant="outline" className="w-full bg-transparent" asChild>
                        <span>
                          <Upload className="mr-2 h-4 w-4" />
                          Importer la configuration
                        </span>
                      </Button>
                    </Label>
                    <Input
                      id="import-skills"
                      type="file"
                      accept=".csv"
                      onChange={handleImportSkills}
                      className="hidden"
                    />
                  </div>
                  <Button onClick={handleResetSkills} variant="destructive" className="w-full">
                    <X className="mr-2 h-4 w-4" />
                    Réinitialiser par défaut
                  </Button>
                </div>
                <div className="rounded-lg border p-4 bg-muted/20">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> La configuration des sous-compétences permet de personnaliser les critères
                    d'évaluation pour chaque domaine (Intelligence de jeu, Manipulation, Duel, Défense, État d'esprit)
                    ainsi que les spécificités pour chaque poste (1-15). Exportez la configuration actuelle pour voir le
                    format attendu.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Gestion des données</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Suppression des évaluations (action irréversible)
                  </p>
                  <Button onClick={handleDeleteAllEvaluations} variant="destructive" className="w-full">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer toutes les évaluations
                  </Button>
                  <Button onClick={handleKeepOnlyPlayer} variant="outline" className="w-full mt-2 bg-transparent">
                    <Filter className="mr-2 h-4 w-4" />
                    Garder uniquement un joueur
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Gestion des bases de données
              {currentDbId === "default" ? (
                <span className="ml-auto text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
                  Base principale active
                </span>
              ) : (
                <span className="ml-auto text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">
                  Base secondaire active
                </span>
              )}
            </CardTitle>
            <CardDescription>Basculer entre différentes bases de données ou créer une nouvelle base</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Base de données actuelle</Label>
              <div className="flex items-center gap-2">
                <Select value={selectedDbId} onValueChange={setSelectedDbId}>
                  <SelectTrigger className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">
                      Base principale ({getCurrentEvaluationsCount()} éval.)
                      {currentDbId === "default" && " ✓ Active"}
                    </SelectItem>
                    {databases.map((db) => (
                      <SelectItem key={db.id} value={db.id}>
                        {db.name} ({db.evaluations.length} éval.)
                        {currentDbId === db.id && " ✓ Active"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleValidateSwitch}
                  variant="default"
                  size="sm"
                  disabled={selectedDbId === currentDbId}
                >
                  Appliquer
                </Button>
                <Button onClick={handleExportDatabase} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>
              {selectedDbId !== currentDbId && (
                <p className="text-sm text-amber-600">Cliquez sur "Appliquer" pour charger cette base de données</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setShowDatabaseDialog(true)} variant="outline">
                Créer nouvelle base
              </Button>
              <Button onClick={() => document.getElementById("import-database")?.click()} variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Importer base
              </Button>
              <input
                id="import-database"
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImportDatabase}
              />
            </div>

            {databases.length > 0 && (
              <div className="space-y-2">
                <Label>Bases de données disponibles</Label>
                <div className="space-y-2">
                  {databases.map((db) => (
                    <div key={db.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{db.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {db.evaluations.length} évaluation(s) • Créée le {new Date(db.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={() => handleRenameDatabase(db.id)} variant="ghost" size="sm" title="Renommer">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => handleDeleteDatabase(db.id)}
                          variant="ghost"
                          size="sm"
                          disabled={db.id === currentDbId}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Récupération et Backups</CardTitle>
                <CardDescription>Restaurez vos données à partir des backups automatiques</CardDescription>
              </div>
              <Button onClick={handleCreateManualBackup} variant="outline">
                Créer un backup manuel
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {backupHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun backup disponible</p>
            ) : (
              <div className="space-y-2">
                {backupHistory.map((backup) => (
                  <div key={backup.index} className="flex items-center justify-between border rounded p-3">
                    <div>
                      <p className="font-medium">
                        {backup.databaseName} - {new Date(backup.timestamp).toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {backup.evaluationsCount} évaluation(s), {backup.usersCount} utilisateurs
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleRenameBackup(backup.index, backup.databaseName)}
                        size="sm"
                        variant="outline"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => handleRestoreBackup(backup.index)} size="sm">
                        Restaurer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gestion des joueurs</CardTitle>
            <CardDescription>Ajouter un nouveau joueur avec vérification de doublons</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <Label>Filtrer par catégorie</Label>
                <Select value={playerFilterCategory} onValueChange={setPlayerFilterCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes les catégories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                    <SelectItem value="Alamercery">Alamercery</SelectItem>
                    <SelectItem value="Crabos">Crabos</SelectItem>
                    <SelectItem value="Cadettes">Cadettes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 space-y-2">
                <Label>Filtrer par poste</Label>
                <Select value={playerFilterPosition} onValueChange={setPlayerFilterPosition}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les postes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les postes</SelectItem>
                    {positionOptions.map((pos) => (
                      <SelectItem key={pos} value={pos}>
                        {pos}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Joueurs actuels ({filteredPlayers.length} / {getUniquePlayerNames().length})
              </Label>
              <div className="max-h-60 overflow-y-auto border rounded">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 sticky top-0">
                    <tr>
                      <th className="text-left p-2 font-medium">Nom</th>
                      <th className="text-left p-2 font-medium">Catégorie</th>
                      <th className="text-left p-2 font-medium">Poste</th>
                      <th className="text-right p-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlayers.map((player, idx) => (
                      <tr key={idx} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="p-2">{player.name}</td>
                        <td className="p-2">
                          {player.category ? (
                            <Badge variant="outline" className="text-xs">
                              {player.category}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </td>
                        <td className="p-2">
                          {player.position ? (
                            <span className="text-xs">{player.position}</span>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1 justify-end">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenEditPlayer(player.name)}
                              className="h-7 px-2"
                            >
                              Modifier
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeletePlayer(player.name)}
                              className="h-7 px-2 text-red-600 hover:text-red-700"
                            >
                              Supprimer
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <Button onClick={() => setShowAddPlayerDialog(true)}>Ajouter un nouveau joueur</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gestion des évaluateurs</CardTitle>
            <CardDescription>Ajouter ou supprimer des évaluateurs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentUser.role === "admin" && (
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="new-user">Nom d'utilisateur</Label>
                  <Input
                    id="new-user"
                    placeholder="Nom (ex: DUPONT)"
                    value={newUser}
                    onChange={(e) => setNewUser(e.target.value.toUpperCase())}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-user-password">Mot de passe</Label>
                  <Input
                    id="new-user-password"
                    type="password"
                    placeholder="Mot de passe"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-user-role">Rôle</Label>
                  <Select value={newUserRole} onValueChange={(value) => setNewUserRole(value as UserRole)}>
                    <SelectTrigger id="new-user-role" className="max-w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-w-[calc(100vw-2rem)]">
                      <SelectItem value="evaluator">Évaluateur</SelectItem>
                      <SelectItem value="supervisor">Superviseur</SelectItem>
                      <SelectItem value="admin">Administrateur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {newUserRole === "evaluator" && (
                  <div className="space-y-2">
                    <Label htmlFor="new-user-category">Catégorie</Label>
                    <Select value={newUserCategory} onValueChange={setNewUserCategory}>
                      <SelectTrigger id="new-user-category" className="max-w-full">
                        <SelectValue placeholder="Choisir..." />
                      </SelectTrigger>
                      <SelectContent className="max-w-[calc(100vw-2rem)]">
                        <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                        <SelectItem value="Alamercery">Alamercery</SelectItem>
                        <SelectItem value="Crabos">Crabos</SelectItem>
                        <SelectItem value="Cadettes">Cadettes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={() => {
                if (newUser && authModule) {
                  const password = newUserPassword || newUser
                  const category = newUserRole === "evaluator" ? newUserCategory : undefined
                  const success = authModule.addUser(newUser, password, newUserRole, undefined)
                  if (success) {
                    if (category) {
                      authModule.updateUserCategory(newUser, category)
                    }
                    setNewUser("")
                    setNewUserPassword("")
                    setNewUserRole("evaluator")
                    setNewUserCategory("")
                    loadUsers()
                  }
                }
              }}
            >
              Ajouter un évaluateur
            </Button>

            <div className="space-y-4">
              {users.map((user) => (
                <div key={user.name} className="border rounded-lg p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex-1 min-w-[150px]">
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
                        {user.role === "admin" && <Badge variant="default">Administrateur</Badge>}
                        {user.role === "supervisor" && <Badge variant="secondary">Superviseur</Badge>}
                        {user.role === "evaluator" && <Badge variant="outline">Évaluateur</Badge>}
                        {user.category && <Badge variant="outline">{user.category}</Badge>}
                      </div>
                    </div>
                    {user.role === "evaluator" && currentUser.role === "admin" && (
                      <Select
                        value={user.category || ""}
                        onValueChange={(value) => {
                          if (authModule) {
                            authModule.updateUserCategory(user.name, value)
                            loadUsers()
                          }
                        }}
                      >
                        <SelectTrigger className="w-[140px] min-w-0 max-w-full">
                          <SelectValue placeholder="Catégorie..." />
                        </SelectTrigger>
                        <SelectContent className="max-w-[calc(100vw-2rem)]">
                          <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                          <SelectItem value="Alamercery">Alamercery</SelectItem>
                          <SelectItem value="Crabos">Crabos</SelectItem>
                          <SelectItem value="Cadettes">Cadettes</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    {editingPassword === user.name ? (
                      <div className="flex gap-2 flex-shrink-0">
                        <Input
                          type="password"
                          placeholder="Nouveau mot de passe"
                          className="w-40"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && authModule) {
                              const newPassword = e.currentTarget.value
                              if (newPassword) {
                                authModule.updateUserPassword(user.name, newPassword)
                                setEditingPassword(null)
                                loadUsers()
                              }
                            }
                          }}
                        />
                        <Button variant="ghost" size="sm" onClick={() => setEditingPassword(null)}>
                          Annuler
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2 flex-shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => setEditingPassword(user.name)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        {user.name !== currentUser.name && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (authModule && confirm(`Supprimer ${user.name} ?`)) {
                                authModule.removeUser(user.name)
                                loadUsers()
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {editingSupervisorId && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>
                    Configuration de {supervisors.find((s) => s.id === editingSupervisorId)?.username}
                  </CardTitle>
                  <CardDescription>Sélectionnez les évaluateurs que ce superviseur peut voir</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {evaluators.map((evaluator) => (
                      <div key={evaluator.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`eval-${evaluator.id}`}
                          checked={selectedEvaluators.includes(evaluator.id)}
                          onChange={() => toggleEvaluatorSelection(evaluator.id, setSelectedEvaluators)}
                          className="w-4 h-4"
                        />
                        <label htmlFor={`eval-${evaluator.id}`} className="cursor-pointer">
                          {evaluator.username}
                        </label>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() =>
                        handleSaveSupervisorConfig(
                          editingSupervisorId,
                          selectedEvaluators,
                          setEditingSupervisorId,
                          setSelectedEvaluators,
                        )
                      }
                    >
                      Enregistrer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditingSupervisorId(null)
                        setSelectedEvaluators([])
                      }}
                    >
                      Annuler
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showDatabaseDialog} onOpenChange={setShowDatabaseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Créer une nouvelle base de données</DialogTitle>
            <DialogDescription>La nouvelle base sera vide (sans joueurs ni évaluateurs)</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="db-name">Nom de la base</Label>
              <Input
                id="db-name"
                value={newDatabaseName}
                onChange={(e) => setNewDatabaseName(e.target.value)}
                placeholder="Ex: Base 2024-2025"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDatabaseDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateDatabase}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showAddPlayerDialog} onOpenChange={setShowAddPlayerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un nouveau joueur</DialogTitle>
            <DialogDescription>Le système vérifiera automatiquement les doublons</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="numbered-player"
                checked={isNumberedPlayer}
                onChange={(e) => setIsNumberedPlayer(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="numbered-player">Joueur numéroté avec couleur</Label>
            </div>

            {isNumberedPlayer ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="player-number">Numéro *</Label>
                  <Select value={playerNumber} onValueChange={setPlayerNumber}>
                    <SelectTrigger id="player-number">
                      <SelectValue placeholder="Sélectionner un numéro" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 30 }, (_, i) => i + 1).map((num) => (
                        <SelectItem key={num} value={String(num)}>
                          {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="player-color">Couleur *</Label>
                  <Select value={playerColor} onValueChange={setPlayerColor}>
                    <SelectTrigger id="player-color">
                      <SelectValue placeholder="Sélectionner une couleur" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bleu">BLEU</SelectItem>
                      <SelectItem value="blanc">BLANC</SelectItem>
                      <SelectItem value="rouge">ROUGE</SelectItem>
                      <SelectItem value="jaune">JAUNE</SelectItem>
                      <SelectItem value="noir">NOIR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="player-name">Nom du joueur *</Label>
                <Input
                  id="player-name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  placeholder="Prénom NOM"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="player-category">Catégorie</Label>
              <Select value={newPlayerCategory} onValueChange={setNewPlayerCategory}>
                <SelectTrigger id="player-category">
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                  <SelectItem value="Alamercery">Alamercery</SelectItem>
                  <SelectItem value="Crabos">Crabos</SelectItem>
                  <SelectItem value="Cadettes">Cadettes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="player-position">Poste</Label>
              <Select value={newPlayerPosition} onValueChange={setNewPlayerPosition}>
                <SelectTrigger id="player-position">
                  <SelectValue placeholder="Sélectionner un poste" />
                </SelectTrigger>
                <SelectContent>
                  {positionOptions.map((pos) => (
                    <SelectItem key={pos} value={pos}>
                      {pos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="player-photo">URL Photo (optionnelle)</Label>
              <Input
                id="player-photo"
                value={newPlayerPhotoUrl}
                onChange={(e) => setNewPlayerPhotoUrl(e.target.value)}
                placeholder="URL Google Drive ou directe"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPlayerDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleAddPlayer}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditPlayerDialog} onOpenChange={setShowEditPlayerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le joueur</DialogTitle>
            <DialogDescription>Modifier les informations du joueur "{selectedPlayerToEdit}"</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-numbered-player"
                checked={editIsNumbered}
                onChange={(e) => setEditIsNumbered(e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="edit-numbered-player">Joueur numéroté (numéro + couleur)</Label>
            </div>

            {editIsNumbered ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-player-number">Numéro *</Label>
                  <Select value={editPlayerNumber} onValueChange={setEditPlayerNumber}>
                    <SelectTrigger id="edit-player-number">
                      <SelectValue placeholder="Sélectionner un numéro" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 30 }, (_, i) => i + 1).map((num) => (
                        <SelectItem key={num} value={String(num)}>
                          {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-player-color">Couleur *</Label>
                  <Select value={editPlayerColor} onValueChange={setEditPlayerColor}>
                    <SelectTrigger id="edit-player-color">
                      <SelectValue placeholder="Sélectionner une couleur" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bleu">Bleu</SelectItem>
                      <SelectItem value="blanc">Blanc</SelectItem>
                      <SelectItem value="rouge">Rouge</SelectItem>
                      <SelectItem value="jaune">Jaune</SelectItem>
                      <SelectItem value="noir">Noir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-player-firstname">Prénom *</Label>
                  <Input
                    id="edit-player-firstname"
                    value={editPlayerFirstName}
                    onChange={(e) => setEditPlayerFirstName(e.target.value)}
                    placeholder="Prénom du joueur"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-player-lastname">Nom *</Label>
                  <Input
                    id="edit-player-lastname"
                    value={editPlayerLastName}
                    onChange={(e) => setEditPlayerLastName(e.target.value.toUpperCase())}
                    placeholder="NOM du joueur (en majuscules)"
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="edit-player-category">Catégorie</Label>
              <Select value={editPlayerCategory} onValueChange={setEditPlayerCategory}>
                <SelectTrigger id="edit-player-category">
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Gaudermen">Gaudermen</SelectItem>
                  <SelectItem value="Alamercery">Alamercery</SelectItem>
                  <SelectItem value="Crabos">Crabos</SelectItem>
                  <SelectItem value="Cadettes">Cadettes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-player-position">Poste</Label>
              <Select value={editPlayerPosition} onValueChange={setEditPlayerPosition}>
                <SelectTrigger id="edit-player-position">
                  <SelectValue placeholder="Sélectionner un poste" />
                </SelectTrigger>
                <SelectContent>
                  {positionOptions.map((pos) => (
                    <SelectItem key={pos} value={pos}>
                      {pos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-player-photo">URL Photo (optionnelle)</Label>
              <Input
                id="edit-player-photo"
                value={editPlayerPhotoUrl}
                onChange={(e) => setEditPlayerPhotoUrl(e.target.value)}
                placeholder="URL Google Drive ou directe"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditPlayerDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleSaveEditPlayer}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mode d'import</DialogTitle>
            <DialogDescription>
              Choisissez comment importer les données du fichier <strong>{pendingImport?.file.name}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <RadioGroup
              value={importMode}
              onValueChange={(value) => setImportMode(value as "replace" | "merge" | "update")}
            >
              <div className="flex items-start space-x-3">
                <RadioGroupItem value="replace" id="replace" />
                <div className="space-y-1 leading-none">
                  <Label htmlFor="replace" className="font-semibold cursor-pointer">
                    Remplacer
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Supprime toutes les données existantes et les remplace par les nouvelles
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <RadioGroupItem value="merge" id="merge" />
                <div className="space-y-1 leading-none">
                  <Label htmlFor="merge" className="font-semibold cursor-pointer">
                    Fusionner
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Ajoute les nouvelles données aux existantes (peut créer des doublons)
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <RadioGroupItem value="update" id="update" />
                <div className="space-y-1 leading-none">
                  <Label htmlFor="update" className="font-semibold cursor-pointer">
                    Mettre à jour
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Remplace les données existantes ayant le même ID, ajoute les nouvelles
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setImportDialogOpen(false)
                setPendingImport(null)
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleImportModeConfirm}>Confirmer l'import</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
