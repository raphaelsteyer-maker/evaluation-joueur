"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"

export type User = {
  id: string
  name: string
  is_admin: boolean
}

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    loadUsers()
  }, [])

  async function loadUsers() {
    try {
      const { data, error } = await supabase.from("users").select("*").order("name")

      if (error) throw error
      setUsers(data || [])

      // Charger l'utilisateur actuel depuis localStorage
      const currentUserName = localStorage.getItem("rct_current_user")
      if (currentUserName && data) {
        const user = data.find((u) => u.name === currentUserName)
        if (user) setCurrentUser(user)
      }
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error)
    } finally {
      setLoading(false)
    }
  }

  function login(userName: string) {
    const user = users.find((u) => u.name === userName)
    if (user) {
      setCurrentUser(user)
      localStorage.setItem("rct_current_user", userName)
    }
  }

  function logout() {
    setCurrentUser(null)
    localStorage.removeItem("rct_current_user")
  }

  return { currentUser, users, loading, login, logout, refreshUsers: loadUsers }
}
