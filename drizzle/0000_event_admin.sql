CREATE SCHEMA "dortnal";
--> statement-breakpoint
CREATE TABLE "dortnal"."admin_access" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dortnal"."events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title_tr" text NOT NULL,
	"title_en" text NOT NULL,
	"description_tr" text NOT NULL,
	"description_en" text NOT NULL,
	"host_tr" text DEFAULT '' NOT NULL,
	"host_en" text DEFAULT '' NOT NULL,
	"poster_url" text NOT NULL,
	"poster_alt_tr" text NOT NULL,
	"poster_alt_en" text NOT NULL,
	"date" date NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"end_next_day" boolean DEFAULT false NOT NULL,
	"weekly" boolean DEFAULT false NOT NULL,
	"recurrence_enabled" boolean DEFAULT true NOT NULL,
	"price_kurus" integer,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "event_price" CHECK ("dortnal"."events"."price_kurus" is null or "dortnal"."events"."price_kurus" between 0 and 100000000),
	CONSTRAINT "event_titles" CHECK (length(trim("dortnal"."events"."title_tr")) between 1 and 160 and length(trim("dortnal"."events"."title_en")) between 1 and 160),
	CONSTRAINT "event_times" CHECK ("dortnal"."events"."start_time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and "dortnal"."events"."end_time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
	CONSTRAINT "event_duration" CHECK (("dortnal"."events"."end_next_day" and "dortnal"."events"."end_time" <= "dortnal"."events"."start_time") or (not "dortnal"."events"."end_next_day" and "dortnal"."events"."end_time" > "dortnal"."events"."start_time")),
	CONSTRAINT "event_version" CHECK ("dortnal"."events"."version" > 0)
);
--> statement-breakpoint
CREATE INDEX "events_schedule_idx" ON "dortnal"."events" USING btree ("date","weekly","recurrence_enabled");