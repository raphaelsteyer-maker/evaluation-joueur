// Types générés automatiquement depuis la base de données Supabase

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          is_admin: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          is_admin?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          is_admin?: boolean | null
          created_at?: string | null
        }
      }
      players: {
        Row: {
          id: string
          name: string
          category: string | null
          position: string | null
          photo_url: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          category?: string | null
          position?: string | null
          photo_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          category?: string | null
          position?: string | null
          photo_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      evaluations: {
        Row: {
          id: string
          player_id: string | null
          evaluator_name: string
          match_date: string | null
          category: string
          intelligence_de_jeu: Json | null
          manipulation: Json | null
          duel_offensif: Json | null
          defense: Json | null
          jeu_au_poste: Json | null
          etat_esprit: Json | null
          global_rating: number | null
          superpouvoirs: string[] | null
          observation: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          player_id?: string | null
          evaluator_name: string
          match_date?: string | null
          category: string
          intelligence_de_jeu?: Json | null
          manipulation?: Json | null
          duel_offensif?: Json | null
          defense?: Json | null
          jeu_au_poste?: Json | null
          etat_esprit?: Json | null
          global_rating?: number | null
          superpouvoirs?: string[] | null
          observation?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          player_id?: string | null
          evaluator_name?: string
          match_date?: string | null
          category?: string
          intelligence_de_jeu?: Json | null
          manipulation?: Json | null
          duel_offensif?: Json | null
          defense?: Json | null
          jeu_au_poste?: Json | null
          etat_esprit?: Json | null
          global_rating?: number | null
          superpouvoirs?: string[] | null
          observation?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      player_photos: {
        Row: {
          id: string
          player_id: string
          photo_url: string
          created_at: string | null
        }
        Insert: {
          id?: string
          player_id: string
          photo_url: string
          created_at?: string | null
        }
        Update: {
          id?: string
          player_id?: string
          photo_url?: string
          created_at?: string | null
        }
      }
    }
  }
}
