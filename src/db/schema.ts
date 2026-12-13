import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, jsonb, pgSchema, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { EventType } from "@/i18n/event-catalog";
import type { RichTextDocument } from "@/lib/events/rich-text";
import type { PriceOption } from "@/lib/menu/model";
export const dortnal = pgSchema("dortnal");
export const adminAccess = dortnal.table("admin_access", {
  userId: uuid("user_id").primaryKey(), active: boolean("active").default(true).notNull(),
});
export const events = dortnal.table("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventType: text("event_type").$type<EventType>().notNull().default("special"),
  titleTr: text("title_tr").notNull(), titleEn: text("title_en").notNull(),
  descriptionTr: text("description_tr").notNull(), descriptionEn: text("description_en").notNull(),
  descriptionRichTr: jsonb("description_rich_tr").$type<RichTextDocument>(),
  descriptionRichEn: jsonb("description_rich_en").$type<RichTextDocument>(),
  posterUrl: text("poster_url").notNull(), posterAltTr: text("poster_alt_tr").notNull(), posterAltEn: text("poster_alt_en").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  startTime: text("start_time").notNull(), endTime: text("end_time").notNull(),
  endNextDay: boolean("end_next_day").notNull().default(false),
  weekly: boolean("weekly").notNull().default(false), recurrenceEnabled: boolean("recurrence_enabled").notNull().default(true),
  priceKurus: integer("price_kurus"), version: integer("version").notNull().default(1),
  priceNotes: text("price_notes").notNull().default(""),
  ticketUrl: text("ticket_url").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
}, (table) => [
  index("events_schedule_idx").on(table.date, table.weekly, table.recurrenceEnabled),
  check("event_price", sql`${table.priceKurus} is null or ${table.priceKurus} between 0 and 100000000`),
  check("event_price_notes", sql`length(${table.priceNotes}) <= 2000`),
  check("event_titles", sql`length(trim(${table.titleTr})) between 1 and 160 and length(trim(${table.titleEn})) between 1 and 160`),
  check("event_times", sql`${table.startTime} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and ${table.endTime} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`),
  check("event_duration", sql`(${table.endNextDay} and ${table.endTime} <= ${table.startTime}) or (not ${table.endNextDay} and ${table.endTime} > ${table.startTime})`),
  check("event_version", sql`${table.version} > 0`),
  check("event_type", sql`${table.eventType} in ('longNights', 'filmTherapy', 'karaoke', 'longTable', 'liveMusic', 'special')`),
]);

export const menuMainCategories = dortnal.table("menu_main_categories", {
  id: uuid("id").defaultRandom().primaryKey(), group: text("group").$type<"food" | "drinks">().notNull(),
  nameTr: text("name_tr").notNull(), nameEn: text("name_en").notNull(),
  descriptionTr: text("description_tr").notNull().default(""), descriptionEn: text("description_en").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  visible: boolean("visible").notNull().default(true), sortOrder: integer("sort_order").notNull(), version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(), updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
}, table => [
  check("menu_main_category_group", sql`${table.group} in ('food', 'drinks')`),
  check("menu_main_category_names", sql`length(trim(${table.nameTr})) between 1 and 180 and length(trim(${table.nameEn})) between 1 and 180`),
  check("menu_main_category_image", sql`length(${table.imageUrl}) <= 2048`),
]);

export const menuCategories = dortnal.table("menu_categories", {
  id: uuid("id").defaultRandom().primaryKey(), group: text("group").$type<"food" | "drinks">().notNull(),
  mainCategoryId: uuid("main_category_id").references(() => menuMainCategories.id, { onDelete: "restrict" }),
  nameTr: text("name_tr").notNull(), nameEn: text("name_en").notNull(),
  descriptionTr: text("description_tr").notNull().default(""), descriptionEn: text("description_en").notNull().default(""),
  noteTr: text("note_tr").notNull().default(""), noteEn: text("note_en").notNull().default(""),
  visible: boolean("visible").notNull().default(true), sortOrder: integer("sort_order").notNull(), version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(), updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
}, table => [
  index("menu_categories_main_category_idx").on(table.mainCategoryId, table.sortOrder),
  check("menu_category_group", sql`${table.group} in ('food', 'drinks')`),
  check("menu_category_names", sql`length(trim(${table.nameTr})) between 1 and 180 and length(trim(${table.nameEn})) between 1 and 180`),
]);

export const menuItems = dortnal.table("menu_items", {
  id: uuid("id").defaultRandom().primaryKey(), categoryId: uuid("category_id").notNull().references(() => menuCategories.id, { onDelete: "restrict" }),
  nameTr: text("name_tr").notNull(), nameEn: text("name_en").notNull(),
  descriptionTr: text("description_tr").notNull().default(""), descriptionEn: text("description_en").notNull().default(""),
  variants: jsonb("variants").$type<PriceOption[]>().notNull(), extras: jsonb("extras").$type<PriceOption[]>().notNull().default([]),
  visible: boolean("visible").notNull().default(true), sortOrder: integer("sort_order").notNull(), version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(), updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
}, table => [index("menu_items_category_idx").on(table.categoryId, table.sortOrder), check("menu_item_names", sql`length(trim(${table.nameTr})) between 1 and 180 and length(trim(${table.nameEn})) between 1 and 180`), check("menu_item_prices", sql`jsonb_typeof(${table.variants}) = 'array' and jsonb_array_length(${table.variants}) between 1 and 20`)]);

export const heroMedia = dortnal.table("hero_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  mediaUrl: text("media_url").notNull(),
  mediaKind: text("media_kind").$type<"image" | "video">().notNull(),
  label: text("label").notNull().default(""),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
}, table => [
  check("hero_media_kind", sql`${table.mediaKind} in ('image', 'video')`),
  check("hero_media_label", sql`length(${table.label}) <= 160`),
]);
