-- Table pour les photos des joueurs
CREATE TABLE IF NOT EXISTS public.player_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  photo_data TEXT NOT NULL, -- Base64 ou URL
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour recherche rapide
CREATE INDEX IF NOT EXISTS player_photos_player_id_idx ON public.player_photos(player_id);

-- Enable RLS
ALTER TABLE public.player_photos ENABLE ROW LEVEL SECURITY;

-- Policies: Tout le monde peut lire les photos
CREATE POLICY "player_photos_select_all"
  ON public.player_photos FOR SELECT
  USING (true);

-- Tout utilisateur authentifié peut créer/modifier/supprimer des photos
CREATE POLICY "player_photos_insert_authenticated"
  ON public.player_photos FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "player_photos_update_authenticated"
  ON public.player_photos FOR UPDATE
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "player_photos_delete_authenticated"
  ON public.player_photos FOR DELETE
  USING (auth.uid() IS NOT NULL);
