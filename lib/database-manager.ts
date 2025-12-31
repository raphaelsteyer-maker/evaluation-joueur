export interface Database {
  id: string
  name: string
  createdAt: string
  evaluations: any[]
  users: any[]
  playerPhotos: { [key: string]: string }
}

export function getDatabases(): Database[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem("rct_databases")
  return stored ? JSON.parse(stored) : []
}

export function saveDatabases(databases: Database[]) {
  if (typeof window === "undefined") return
  localStorage.setItem("rct_databases", JSON.stringify(databases))
}

export function getCurrentDatabaseId(): string {
  if (typeof window === "undefined") return "default"
  return localStorage.getItem("rct_current_database") || "default"
}

export function setCurrentDatabaseId(id: string) {
  if (typeof window === "undefined") return
  localStorage.setItem("rct_current_database", id)
}

export function createNewDatabase(name: string): Database {
  const newDb: Database = {
    id: `db_${Date.now()}`,
    name,
    createdAt: new Date().toISOString(),
    evaluations: [],
    users: [],
    playerPhotos: {},
  }
  return newDb
}

export function exportCurrentDatabase(): Database {
  if (typeof window === "undefined") return createNewDatabase("empty")

  const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
  const users = JSON.parse(localStorage.getItem("rct_users") || "[]")
  const playerPhotos = JSON.parse(localStorage.getItem("playerPhotos") || "{}")

  return {
    id: getCurrentDatabaseId(),
    name: `Export_${new Date().toLocaleDateString()}`,
    createdAt: new Date().toISOString(),
    evaluations,
    users,
    playerPhotos,
  }
}

export function createBackup() {
  if (typeof window === "undefined") return

  const timestamp = new Date().toISOString()
  const currentDbId = getCurrentDatabaseId()
  let databaseName = "Base principale"

  if (currentDbId !== "default") {
    const databases = getDatabases()
    const currentDb = databases.find((db) => db.id === currentDbId)
    if (currentDb) {
      databaseName = currentDb.name
    }
  }

  const backup = {
    timestamp,
    databaseName,
    evaluations: localStorage.getItem("rct_evaluations") || "[]",
    users: localStorage.getItem("rct_users") || "[]",
    playerPhotos: localStorage.getItem("playerPhotos") || "{}",
  }

  localStorage.setItem("rct_last_backup", JSON.stringify(backup))

  const backupHistory = JSON.parse(localStorage.getItem("rct_backup_history") || "[]")
  backupHistory.unshift(backup)
  if (backupHistory.length > 5) backupHistory.pop()
  localStorage.setItem("rct_backup_history", JSON.stringify(backupHistory))
}

export function restoreFromBackup(backupIndex = 0): boolean {
  if (typeof window === "undefined") return false

  const backupHistory = JSON.parse(localStorage.getItem("rct_backup_history") || "[]")
  if (backupHistory.length === 0 || !backupHistory[backupIndex]) {
    return false
  }

  const backup = backupHistory[backupIndex]
  localStorage.setItem("rct_evaluations", backup.evaluations)
  localStorage.setItem("rct_users", backup.users)
  localStorage.setItem("playerPhotos", backup.playerPhotos)

  return true
}

export function getBackupHistory() {
  if (typeof window === "undefined") return []

  const backupHistory = JSON.parse(localStorage.getItem("rct_backup_history") || "[]")
  return backupHistory.map((backup: any, index: number) => ({
    index,
    timestamp: backup.timestamp,
    databaseName: backup.databaseName || "Base principale",
    evaluationsCount: JSON.parse(backup.evaluations).length,
    usersCount: JSON.parse(backup.users).length,
  }))
}

export function loadDatabase(database: Database) {
  if (typeof window === "undefined") return

  createBackup()

  localStorage.setItem("rct_evaluations", JSON.stringify(database.evaluations))
  localStorage.setItem("rct_users", JSON.stringify(database.users))
  localStorage.setItem("playerPhotos", JSON.stringify(database.playerPhotos))
  setCurrentDatabaseId(database.id)
}

export function switchToMainDatabase() {
  if (typeof window === "undefined") return

  const currentDbId = getCurrentDatabaseId()
  if (currentDbId === "default") return

  const currentDb = exportCurrentDatabase()
  const databases = getDatabases()
  const existingIndex = databases.findIndex((db) => db.id === currentDbId)

  if (existingIndex >= 0) {
    databases[existingIndex] = currentDb
  } else if (currentDbId !== "default") {
    databases.push(currentDb)
  }

  saveDatabases(databases)
  setCurrentDatabaseId("default")
}

export function checkPlayerExists(playerName: string): boolean {
  if (typeof window === "undefined") return false

  const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
  return evaluations.some((e: any) => e.playerName.toLowerCase().trim() === playerName.toLowerCase().trim())
}

export function getUniquePlayerNames(): string[] {
  if (typeof window === "undefined") return []

  const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
  const names = new Set(evaluations.map((e: any) => e.playerName))
  return Array.from(names).sort()
}

export function getCurrentEvaluationsCount(): number {
  if (typeof window === "undefined") return 0
  const evaluations = JSON.parse(localStorage.getItem("rct_evaluations") || "[]")
  return evaluations.length
}

export function getCurrentUsersCount(): number {
  if (typeof window === "undefined") return 0
  const users = JSON.parse(localStorage.getItem("rct_users") || "[]")
  return users.length
}

export function renameDatabase(dbId: string, newName: string): boolean {
  if (typeof window === "undefined") return false

  const databases = getDatabases()
  const dbIndex = databases.findIndex((db) => db.id === dbId)

  if (dbIndex === -1) return false

  databases[dbIndex].name = newName
  saveDatabases(databases)

  return true
}

export function renameBackup(backupIndex: number, newName: string): boolean {
  if (typeof window === "undefined") return false

  const backupHistory = JSON.parse(localStorage.getItem("rct_backup_history") || "[]")

  if (backupIndex < 0 || backupIndex >= backupHistory.length) return false

  backupHistory[backupIndex].databaseName = newName
  localStorage.setItem("rct_backup_history", JSON.stringify(backupHistory))

  return true
}
