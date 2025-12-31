"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"

export type Evaluation = {
  id: string
  player_id: string
  evaluator_name: string
  date: string
  category: string
  position: string
  global_rating: number
  intelligence_jeu: any
  manipulation: any
  duel_offensif: any
  defense: any
  jeu_au_poste: any
  etat_esprit: any
  observation_generale?: string
  superpouvoirs?: string[]
  created_at: string
}

export function useEvaluations(category?: string) {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    loadEvaluations()
  }, [category])

  async function loadEvaluations() {
    try {
      let query = supabase.from("evaluations").select("*").order("created_at", { ascending: false })

      if (category) {
        query = query.eq("category", category)
      }

      const { data, error } = await query

      if (error) throw error
      setEvaluations(data || [])
    } catch (error) {
      console.error("Erreur chargement évaluations:", error)
    } finally {
      setLoading(false)
    }
  }

  async function addEvaluation(evaluation: Omit<Evaluation, "id" | "created_at">) {
    try {
      const { data, error } = await supabase.from("evaluations").insert([evaluation]).select().single()

      if (error) throw error
      await loadEvaluations()
      return data
    } catch (error) {
      console.error("Erreur ajout évaluation:", error)
      throw error
    }
  }

  async function updateEvaluation(id: string, updates: Partial<Evaluation>) {
    try {
      const { error } = await supabase.from("evaluations").update(updates).eq("id", id)

      if (error) throw error
      await loadEvaluations()
    } catch (error) {
      console.error("Erreur modification évaluation:", error)
      throw error
    }
  }

  async function deleteEvaluation(id: string) {
    try {
      const { error } = await supabase.from("evaluations").delete().eq("id", id)

      if (error) throw error
      await loadEvaluations()
    } catch (error) {
      console.error("Erreur suppression évaluation:", error)
      throw error
    }
  }

  return {
    evaluations,
    loading,
    addEvaluation,
    updateEvaluation,
    deleteEvaluation,
    refreshEvaluations: loadEvaluations,
  }
}
