-- Business data is deliberately outside the Supabase public API schema.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dortnal_runtime') THEN
    CREATE ROLE dortnal_runtime NOLOGIN;
  END IF;
END $$;
--> statement-breakpoint
REVOKE ALL ON SCHEMA dortnal FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA dortnal FROM PUBLIC;
GRANT USAGE ON SCHEMA dortnal TO dortnal_runtime;
GRANT SELECT ON dortnal.admin_access TO dortnal_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON dortnal.events TO dortnal_runtime;
--> statement-breakpoint
ALTER TABLE dortnal.admin_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE dortnal.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_access_server_read ON dortnal.admin_access FOR SELECT TO dortnal_runtime USING (true);
CREATE POLICY events_server_access ON dortnal.events FOR ALL TO dortnal_runtime USING (true) WITH CHECK (true);
--> statement-breakpoint
-- Drizzle does not inherit the visitor's JWT. Application guards verify every admin operation.
-- The server login may inherit dortnal_runtime; it must not be a member of any browser role.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON SCHEMA dortnal FROM anon;
    REVOKE ALL ON ALL TABLES IN SCHEMA dortnal FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON SCHEMA dortnal FROM authenticated;
    REVOKE ALL ON ALL TABLES IN SCHEMA dortnal FROM authenticated;
  END IF;
  IF to_regclass('auth.users') IS NOT NULL THEN
    ALTER TABLE dortnal.admin_access ADD CONSTRAINT admin_access_auth_user
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;
