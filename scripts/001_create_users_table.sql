-- Table pour les utilisateurs/évaluateurs
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policies: Tout le monde peut lire les utilisateurs
CREATE POLICY "users_select_all"
  ON public.users FOR SELECT
  USING (true);

-- Seuls les admins peuvent créer/modifier/supprimer des utilisateurs
CREATE POLICY "users_insert_admin"
  ON public.users FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = true
  ));

CREATE POLICY "users_update_admin"
  ON public.users FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = true
  ));

CREATE POLICY "users_delete_admin"
  ON public.users FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = true
  ));

-- Insérer les utilisateurs par défaut
INSERT INTO public.users (name, is_admin) VALUES
  ('STEYER', true),
  ('GRAOU', false),
  ('ROTH', false),
  ('BOUILLOT', false),
  ('DE CONTO', false)
ON CONFLICT (name) DO NOTHING;
