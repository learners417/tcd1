-- El informe de identidad que arma el onboarding: una fila por persona.
CREATE TABLE IF NOT EXISTS informes_identidad (
  user_id    UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  datos      JSONB NOT NULL DEFAULT '{}'::jsonb,
  informe    TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE informes_identidad ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "La persona escribe y lee su informe" ON informes_identidad;
CREATE POLICY "La persona escribe y lee su informe" ON informes_identidad
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "El admin lee todos los informes" ON informes_identidad;
CREATE POLICY "El admin lee todos los informes" ON informes_identidad
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin')
  );
