CREATE TABLE "dortnal"."hero_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"media_url" text NOT NULL,
	"media_kind" text NOT NULL,
	"label" text DEFAULT '' NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "hero_media_kind" CHECK ("dortnal"."hero_media"."media_kind" in ('image', 'video')),
	CONSTRAINT "hero_media_label" CHECK (length("dortnal"."hero_media"."label") <= 160)
);
