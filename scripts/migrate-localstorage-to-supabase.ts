// Script pour migrer les données du localStorage vers Supabase
// À exécuter une seule fois depuis la console du navigateur

import { createClient } from "@supabase/supabase-js"

export async function migrateLocalStorageToSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const supabase = createClient(supabaseUrl, supabaseKey)

  console.log("[Migration] Début de la migration...")

  try {
    // 1. Migrer les joueurs
    const playersData = localStorage.getItem("rct_players")
    if (playersData) {
      const players = JSON.parse(playersData)
      console.log(`[Migration] ${players.length} joueurs trouvés`)

      for (const player of players) {
        const { error } = await supabase.from("players").insert({
          name: player.name,
          category: player.category || null,
          position: player.position || null,
          photo_url: player.photoUrl || null,
        })
        if (error && !error.message.includes("duplicate")) {
          console.error("[Migration] Erreur joueur:", player.name, error)
        }
      }
      console.log("[Migration] ✓ Joueurs migrés")
    }

    // 2. Migrer les photos
    const photosData = localStorage.getItem("rct_photos")
    if (photosData) {
      const photos = JSON.parse(photosData)
      console.log(`[Migration] ${Object.keys(photos).length} photos trouvées`)

      for (const [playerName, photoUrl] of Object.entries(photos)) {
        // Récupérer l'ID du joueur
        const { data: player } = await supabase.from("players").select("id").eq("name", playerName).single()

        if (player) {
          const { error } = await supabase.from("player_photos").insert({
            player_id: player.id,
            photo_url: photoUrl as string,
          })
          if (error && !error.message.includes("duplicate")) {
            console.error("[Migration] Erreur photo:", playerName, error)
          }
        }
      }
      console.log("[Migration] ✓ Photos migrées")
    }

    // 3. Migrer les évaluations
    const evaluationsData = localStorage.getItem("rct_evaluations")
    if (evaluationsData) {
      const evaluations = JSON.parse(evaluationsData)
      console.log(`[Migration] ${evaluations.length} évaluations trouvées`)

      for (const evaluation of evaluations) {
        // Récupérer l'ID du joueur
        const { data: player } = await supabase.from("players").select("id").eq("name", evaluation.playerName).single()

        if (player) {
          const { error } = await supabase.from("evaluations").insert({
            player_id: player.id,
            evaluator_name: evaluation.evaluator,
            match_date: evaluation.date,
            category: evaluation.category,
            intelligence_de_jeu: evaluation.intelligenceDeJeu || {},
            manipulation: evaluation.manipulation || {},
            duel_offensif: evaluation.duelOffensif || {},
            defense: evaluation.defense || {},
            jeu_au_poste: evaluation.jeuAuPoste || {},
            etat_esprit: evaluation.etatEsprit || {},
            global_rating: evaluation.globalRating || null,
            superpouvoirs: evaluation.superpouvoirs || [],
            observation: evaluation.observation || null,
          })
          if (error) {
            console.error("[Migration] Erreur évaluation:", evaluation.playerName, error)
          }
        } else {
          console.warn("[Migration] Joueur non trouvé:", evaluation.playerName)
        }
      }
      console.log("[Migration] ✓ Évaluations migrées")
    }

    console.log("[Migration] ✅ Migration terminée avec succès !")
    console.log("[Migration] Vous pouvez maintenant vider le localStorage si vous le souhaitez")
  } catch (error) {
    console.error("[Migration] ❌ Erreur lors de la migration:", error)
  }
}
