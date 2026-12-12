-- Hero media follows the existing private, server-only access model.
REVOKE ALL ON dortnal.hero_media FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON dortnal.hero_media TO dortnal_runtime;
ALTER TABLE dortnal.hero_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY hero_media_server_access ON dortnal.hero_media FOR ALL TO dortnal_runtime USING (true) WITH CHECK (true);
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON dortnal.hero_media FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON dortnal.hero_media FROM authenticated;
  END IF;
END $$;
