"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"

export type Player = {
  id: string
  first_name: string
  last_name: string
  category: string
  position: string
  photo_url?: string
  created_at: string
}

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    loadPlayers()
  }, [])

  async function loadPlayers() {
    try {
      const { data, error } = await supabase.from("players").select("*").order("last_name", { ascending: true })

      if (error) throw error
      setPlayers(data || [])
    } catch (error) {
      console.error("Erreur chargement joueurs:", error)
    } finally {
      setLoading(false)
    }
  }

  async function addPlayer(player: Omit<Player, "id" | "created_at">) {
    try {
      const { data, error } = await supabase.from("players").insert([player]).select().single()

      if (error) throw error
      await loadPlayers()
      return data
    } catch (error) {
      console.error("Erreur ajout joueur:", error)
      throw error
    }
  }

  async function updatePlayer(id: string, updates: Partial<Player>) {
    try {
      const { error } = await supabase.from("players").update(updates).eq("id", id)

      if (error) throw error
      await loadPlayers()
    } catch (error) {
      console.error("Erreur modification joueur:", error)
      throw error
    }
  }

  async function deletePlayer(id: string) {
    try {
      const { error } = await supabase.from("players").delete().eq("id", id)

      if (error) throw error
      await loadPlayers()
    } catch (error) {
      console.error("Erreur suppression joueur:", error)
      throw error
    }
  }

  return { players, loading, addPlayer, updatePlayer, deletePlayer, refreshPlayers: loadPlayers }
}
