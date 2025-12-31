-- Table pour les joueurs
CREATE TABLE IF NOT EXISTS public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT,
  position TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour recherche rapide par nom
CREATE INDEX IF NOT EXISTS players_name_idx ON public.players(name);
CREATE INDEX IF NOT EXISTS players_category_idx ON public.players(category);

-- Enable RLS
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

-- Policies: Tout le monde peut lire les joueurs
CREATE POLICY "players_select_all"
  ON public.players FOR SELECT
  USING (true);

-- Tout utilisateur authentifié peut créer/modifier/supprimer des joueurs
CREATE POLICY "players_insert_authenticated"
  ON public.players FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "players_update_authenticated"
  ON public.players FOR UPDATE
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "players_delete_authenticated"
  ON public.players FOR DELETE
  USING (auth.uid() IS NOT NULL);
