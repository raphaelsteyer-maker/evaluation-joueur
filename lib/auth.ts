"use client"

import type { User, UserRole } from "@/lib/types"

const DEFAULT_PASSWORD = "RCT2526"

const defaultUsers: User[] = [
  { name: "STEYER", password: "STEYER", role: "admin" },
  { name: "COTTIN", password: "COTTIN", role: "admin" },
  { name: "BOUTET", password: "BOUTET", role: "supervisor", canViewEvaluators: ["ARNIAUD"] },
  { name: "FOUQUE", password: "FOUQUE", role: "evaluator", category: "Alamercery" },
  { name: "LAPORTA", password: "LAPORTA", role: "evaluator", category: "Cadettes" },
  { name: "ARNIAUD", password: "ARNIAUD", role: "evaluator", category: "Crabos" },
]

const USERS_VERSION = "5" // Incrémentation de version pour forcer réinitialisation avec STEYER admin

export function getUsers(): User[] {
  if (typeof window === "undefined") return defaultUsers

  const version = localStorage.getItem("rct_users_version")
  const stored = localStorage.getItem("rct_users")

  if (!stored || version !== USERS_VERSION) {
    console.log("[v0] Initializing with default users (version mismatch or no users):", defaultUsers)
    localStorage.setItem("rct_users", JSON.stringify(defaultUsers))
    localStorage.setItem("rct_users_version", USERS_VERSION)
    return defaultUsers
  }

  return JSON.parse(stored)
}

export function saveUsers(users: User[]) {
  if (typeof window === "undefined") return
  localStorage.setItem("rct_users", JSON.stringify(users))
  localStorage.setItem("rct_users_version", USERS_VERSION)
}

export function login(name: string, password: string): boolean {
  const users = getUsers()
  const user = users.find((u) => u.name === name && u.password === password)

  if (user) {
    localStorage.setItem("rct_current_user", JSON.stringify(user))
    return true
  }

  return false
}

export function logout() {
  if (typeof window === "undefined") return
  localStorage.removeItem("rct_current_user")
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem("rct_current_user")

  if (!stored) return null

  try {
    return JSON.parse(stored)
  } catch (error) {
    console.log("[v0] Corrupted user data in localStorage, clearing it")
    localStorage.removeItem("rct_current_user")
    return null
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}

export function updatePassword(name: string, newPassword: string): boolean {
  const users = getUsers()
  const userIndex = users.findIndex((u) => u.name === name)

  if (userIndex !== -1) {
    users[userIndex].password = newPassword
    saveUsers(users)

    // Mettre à jour aussi l'utilisateur courant si c'est lui
    const currentUser = getCurrentUser()
    if (currentUser && currentUser.name === name) {
      const updatedUser = { ...currentUser, password: newPassword }
      localStorage.setItem("rct_current_user", JSON.stringify(updatedUser))
    }

    return true
  }

  return false
}

export const updateUserPassword = updatePassword

export function addUser(
  name: string,
  password: string = DEFAULT_PASSWORD,
  role: UserRole = "evaluator",
  canViewEvaluators?: string[],
): boolean {
  const users = getUsers()

  if (users.find((u) => u.name === name)) {
    return false
  }

  users.push({ name, password, role, canViewEvaluators })
  saveUsers(users)
  return true
}

export function removeUser(name: string): boolean {
  const users = getUsers()
  const currentUser = getCurrentUser()

  if (currentUser && name === currentUser.name) {
    return false
  }

  const filteredUsers = users.filter((u) => u.name !== name)

  if (filteredUsers.length === users.length) {
    return false
  }

  saveUsers(filteredUsers)
  return true
}

export function updateSupervisorConfig(name: string, canViewEvaluators: string[]): boolean {
  const users = getUsers()
  const userIndex = users.findIndex((u) => u.name === name)

  if (userIndex !== -1 && users[userIndex].role === "supervisor") {
    users[userIndex].canViewEvaluators = canViewEvaluators
    saveUsers(users)

    // Mettre à jour aussi l'utilisateur courant si c'est lui
    const currentUser = getCurrentUser()
    if (currentUser && currentUser.name === name) {
      const updatedUser = { ...currentUser, canViewEvaluators }
      localStorage.setItem("rct_current_user", JSON.stringify(updatedUser))
    }

    return true
  }

  return false
}

export const updateUserCanView = updateSupervisorConfig

export function updateUserCategory(name: string, category: string): boolean {
  const users = getUsers()
  const userIndex = users.findIndex((u) => u.name === name)

  if (userIndex !== -1) {
    users[userIndex].category = category
    saveUsers(users)

    // Mettre à jour aussi l'utilisateur courant si c'est lui
    const currentUser = getCurrentUser()
    if (currentUser && currentUser.name === name) {
      const updatedUser = { ...currentUser, category }
      localStorage.setItem("rct_current_user", JSON.stringify(updatedUser))
    }

    return true
  }

  return false
}
