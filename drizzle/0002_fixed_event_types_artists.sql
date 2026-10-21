ALTER TABLE "dortnal"."events" ADD COLUMN "event_type" text DEFAULT 'special' NOT NULL;--> statement-breakpoint
ALTER TABLE "dortnal"."events" ADD COLUMN "artists" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
-- Preserve existing titles and host text while introducing structured event choices and artists.
UPDATE "dortnal"."events" SET
  "event_type" = CASE translate(lower(btrim("title_tr")), 'İı', 'ii')
    WHEN 'uzun geceler' THEN 'longNights'
    WHEN 'filmoterapi' THEN 'filmTherapy'
    WHEN 'karaoke' THEN 'karaoke'
    WHEN 'uzun masa' THEN 'longTable'
    ELSE 'special'
  END,
  "artists" = CASE WHEN btrim("host_tr") <> '' OR btrim("host_en") <> ''
    THEN jsonb_build_array(jsonb_build_object('nameTr', "host_tr", 'nameEn', "host_en"))
    ELSE '[]'::jsonb
  END;
--> statement-breakpoint
ALTER TABLE "dortnal"."events" ADD CONSTRAINT "event_type" CHECK ("dortnal"."events"."event_type" in ('longNights', 'filmTherapy', 'karaoke', 'longTable', 'special'));--> statement-breakpoint
ALTER TABLE "dortnal"."events" ADD CONSTRAINT "event_artists" CHECK (jsonb_typeof("dortnal"."events"."artists") = 'array' and jsonb_array_length("dortnal"."events"."artists") <= 20);
