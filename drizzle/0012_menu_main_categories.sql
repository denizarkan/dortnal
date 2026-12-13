CREATE TABLE "dortnal"."menu_main_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group" text NOT NULL,
	"name_tr" text NOT NULL,
	"name_en" text NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "menu_main_category_group" CHECK ("dortnal"."menu_main_categories"."group" in ('food', 'drinks')),
	CONSTRAINT "menu_main_category_names" CHECK (length(trim("dortnal"."menu_main_categories"."name_tr")) between 1 and 180 and length(trim("dortnal"."menu_main_categories"."name_en")) between 1 and 180),
	CONSTRAINT "menu_main_category_image" CHECK (length("dortnal"."menu_main_categories"."image_url") <= 2048)
);
--> statement-breakpoint
ALTER TABLE "dortnal"."menu_categories" ADD COLUMN "main_category_id" uuid;
--> statement-breakpoint
ALTER TABLE "dortnal"."menu_categories" ADD CONSTRAINT "menu_categories_main_category_id_menu_main_categories_id_fk" FOREIGN KEY ("main_category_id") REFERENCES "dortnal"."menu_main_categories"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "menu_categories_main_category_idx" ON "dortnal"."menu_categories" USING btree ("main_category_id","sort_order");
--> statement-breakpoint
INSERT INTO "dortnal"."menu_main_categories" ("id", "group", "name_tr", "name_en", "image_url", "visible", "sort_order") VALUES
	('20000000-0000-4000-8000-000000000001', 'food', 'Girizgah', 'Prelude', '/assets/images/dortnal_food_07.avif', true, 0),
	('20000000-0000-4000-8000-000000000002', 'food', 'Paralel Kurgu', 'Parallel Cut', '/assets/images/dortnal_food_08.avif', true, 1),
	('20000000-0000-4000-8000-000000000003', 'food', 'Sıcak Bir Fragman', 'A Hot Trailer', '/assets/images/dortnal_food_01.avif', true, 2),
	('20000000-0000-4000-8000-000000000004', 'food', 'Ana Sahne', 'Main Scene', '/assets/images/dortnal_food_02.avif', true, 3),
	('20000000-0000-4000-8000-000000000005', 'food', 'Gişe Rekortmeni', 'Box Office Hit', '/assets/images/dortnal_food_03.avif', true, 4),
	('20000000-0000-4000-8000-000000000006', 'food', 'Selam Tatlım!', 'Hello, Sweetheart!', '/assets/images/dortnal_food_10.png', true, 5),
	('20000000-0000-4000-8000-000000000007', 'drinks', 'Antrakt', 'Intermission', '', true, 0),
	('20000000-0000-4000-8000-000000000008', 'drinks', 'Yakın Plan', 'Close-Up', '', true, 1),
	('20000000-0000-4000-8000-000000000009', 'drinks', 'Kült Kokteyller', 'Cult Classics', '/assets/images/dortnal_main_14.avif', true, 2),
	('20000000-0000-4000-8000-00000000000a', 'drinks', 'Uzun Metraj', 'Feature Film', '', true, 3),
	('20000000-0000-4000-8000-00000000000b', 'drinks', 'Kısa Film', 'Short Film', '', true, 4),
	('20000000-0000-4000-8000-00000000000c', 'drinks', 'Director''s Cut', 'Director''s Cut', '', true, 5),
	('20000000-0000-4000-8000-00000000000d', 'drinks', 'Kırmızı Halı', 'Red Carpet', '', true, 6),
	('20000000-0000-4000-8000-00000000000e', 'drinks', 'Beyaz Perde', 'Silver Screen', '', true, 7)
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
UPDATE "dortnal"."menu_categories" SET "main_category_id" = CASE
	WHEN "group" = 'food' AND "name_tr" IN ('Soğuk Mezeler') THEN '20000000-0000-4000-8000-000000000001'::uuid
	WHEN "group" = 'food' AND "name_tr" IN ('Bahçeden', 'Eşlikçiler') THEN '20000000-0000-4000-8000-000000000002'::uuid
	WHEN "group" = 'food' AND "name_tr" IN ('Atıştırmalık', 'Ara Sıcak') THEN '20000000-0000-4000-8000-000000000003'::uuid
	WHEN "group" = 'food' AND "name_tr" IN ('Odun Ateşinde') THEN '20000000-0000-4000-8000-000000000004'::uuid
	WHEN "group" = 'food' AND "name_tr" IN ('Taş Fırında Pizza') THEN '20000000-0000-4000-8000-000000000005'::uuid
	WHEN "group" = 'food' AND "name_tr" IN ('Tatlı & Meyve', 'Tatlı - Meyve') THEN '20000000-0000-4000-8000-000000000006'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Sıcak İçecekler', 'Soğuk İçecekler', 'Taze Hazırlanan İçecekler', 'Taze İçecekler') THEN '20000000-0000-4000-8000-000000000007'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Taze Fıçı Biralar', 'Şişe Bira') THEN '20000000-0000-4000-8000-000000000008'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Cult Cocktails', 'Kült Kokteyller') THEN '20000000-0000-4000-8000-000000000009'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Rakılar') THEN '20000000-0000-4000-8000-00000000000a'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Shots', 'Shotlar', 'Gin', 'Cinler', 'Vodka', 'Votkalar') THEN '20000000-0000-4000-8000-00000000000b'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Smoky & Peaty', 'Japanese Whisky', 'Single Malts Scotch', 'Single Malt Scotch', 'Blended Scotch', 'Bourbon & Tennessee', 'Cognac', 'Konyaklar') THEN '20000000-0000-4000-8000-00000000000c'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Kırmızı Şaraplar') THEN '20000000-0000-4000-8000-00000000000d'::uuid
	WHEN "group" = 'drinks' AND "name_tr" IN ('Beyaz Şaraplar', 'Rose & Blush', 'Rosé & Blush', 'Köpüren') THEN '20000000-0000-4000-8000-00000000000e'::uuid
	ELSE "main_category_id"
END
WHERE "main_category_id" IS NULL;
--> statement-breakpoint
REVOKE ALL ON dortnal.menu_main_categories FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON dortnal.menu_main_categories TO dortnal_runtime;
ALTER TABLE dortnal.menu_main_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY menu_main_categories_server_access ON dortnal.menu_main_categories FOR ALL TO dortnal_runtime USING (true) WITH CHECK (true);
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON dortnal.menu_main_categories FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON dortnal.menu_main_categories FROM authenticated;
  END IF;
END $$;
