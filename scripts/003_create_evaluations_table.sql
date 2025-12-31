-- Table pour les évaluations
CREATE TABLE IF NOT EXISTS public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  evaluator_name TEXT NOT NULL,
  match_date TEXT,
  category TEXT NOT NULL,
  
  -- Compétences principales
  intelligence_de_jeu JSONB,
  manipulation JSONB,
  duel_offensif JSONB,
  defense JSONB,
  jeu_au_poste JSONB,
  etat_desprit JSONB,
  
  -- Notes globales
  global_rating INTEGER,
  superpouvoirs TEXT[],
  general_observation TEXT,
  
  -- Métadonnées
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour recherche rapide
CREATE INDEX IF NOT EXISTS evaluations_player_id_idx ON public.evaluations(player_id);
CREATE INDEX IF NOT EXISTS evaluations_category_idx ON public.evaluations(category);
CREATE INDEX IF NOT EXISTS evaluations_evaluator_idx ON public.evaluations(evaluator_name);
CREATE INDEX IF NOT EXISTS evaluations_match_date_idx ON public.evaluations(match_date);

-- Enable RLS
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- Policies: Tout le monde peut lire les évaluations
CREATE POLICY "evaluations_select_all"
  ON public.evaluations FOR SELECT
  USING (true);

-- Tout utilisateur authentifié peut créer des évaluations
CREATE POLICY "evaluations_insert_authenticated"
  ON public.evaluations FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Un utilisateur peut modifier/supprimer ses propres évaluations OU les admins peuvent tout faire
CREATE POLICY "evaluations_update_own_or_admin"
  ON public.evaluations FOR UPDATE
  USING (
    auth.uid() IS NOT NULL AND (
      evaluator_name = (SELECT name FROM public.users WHERE id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = true)
    )
  );

CREATE POLICY "evaluations_delete_own_or_admin"
  ON public.evaluations FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND (
      evaluator_name = (SELECT name FROM public.users WHERE id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = true)
    )
  );
