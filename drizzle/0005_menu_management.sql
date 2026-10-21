CREATE TABLE "dortnal"."menu_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group" text NOT NULL,
	"name_tr" text NOT NULL,
	"name_en" text NOT NULL,
	"description_tr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"note_tr" text DEFAULT '' NOT NULL,
	"note_en" text DEFAULT '' NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "menu_category_group" CHECK ("dortnal"."menu_categories"."group" in ('food', 'drinks')),
	CONSTRAINT "menu_category_names" CHECK (length(trim("dortnal"."menu_categories"."name_tr")) between 1 and 180 and length(trim("dortnal"."menu_categories"."name_en")) between 1 and 180)
);
--> statement-breakpoint
CREATE TABLE "dortnal"."menu_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"name_tr" text NOT NULL,
	"name_en" text NOT NULL,
	"description_tr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"variants" jsonb NOT NULL,
	"extras" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "menu_item_names" CHECK (length(trim("dortnal"."menu_items"."name_tr")) between 1 and 180 and length(trim("dortnal"."menu_items"."name_en")) between 1 and 180),
	CONSTRAINT "menu_item_prices" CHECK (jsonb_typeof("dortnal"."menu_items"."variants") = 'array' and jsonb_array_length("dortnal"."menu_items"."variants") between 1 and 20)
);
--> statement-breakpoint
ALTER TABLE "dortnal"."menu_items" ADD CONSTRAINT "menu_items_category_id_menu_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "dortnal"."menu_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "menu_items_category_idx" ON "dortnal"."menu_items" USING btree ("category_id","sort_order");
--> statement-breakpoint
-- Menu data follows the existing private, server-only event access model.
REVOKE ALL ON dortnal.menu_categories, dortnal.menu_items FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON dortnal.menu_categories, dortnal.menu_items TO dortnal_runtime;
ALTER TABLE dortnal.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE dortnal.menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY menu_categories_server_access ON dortnal.menu_categories FOR ALL TO dortnal_runtime USING (true) WITH CHECK (true);
CREATE POLICY menu_items_server_access ON dortnal.menu_items FOR ALL TO dortnal_runtime USING (true) WITH CHECK (true);
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON dortnal.menu_categories, dortnal.menu_items FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON dortnal.menu_categories, dortnal.menu_items FROM authenticated;
  END IF;
END $$;
