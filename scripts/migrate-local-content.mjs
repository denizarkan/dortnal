import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "dotenv";
import postgres from "postgres";

const root = fileURLToPath(new URL("../", import.meta.url));
const store = JSON.parse(await readFile(resolve(root, ".local/events.json"), "utf8"));
if (!store.menu?.categories?.length || !store.menu?.items?.length) throw new Error("Local menu data is missing.");
const mediaRoot = await realpath(resolve(root, ".local/posters"));
const media = new Map();

async function publicMedia(value) {
  if (!value?.startsWith("/api/local-posters/")) return value ?? "";
  if (media.has(value)) return media.get(value).url;
  const match = /^\/api\/local-posters\/([a-f0-9-]{36}\.(jpg|png|webp|mp4|webm))$/.exec(value);
  if (!match) throw new Error("Unexpected local media reference.");
  const source = await realpath(resolve(mediaRoot, match[1]));
  if (!source.startsWith(mediaRoot + sep)) throw new Error("Media path leaves the local poster directory.");
  const info = await stat(source);
  if (!info.isFile() || info.size > 25 * 1024 * 1024) throw new Error("Media cannot be served as a Cloudflare static asset.");
  const hash = createHash("sha256").update(await readFile(source)).digest("hex").slice(0, 24);
  const folder = ["mp4", "webm"].includes(match[2]) ? "videos" : "images";
  const url = `/assets/${folder}/uploaded_${hash}.${match[2]}`;
  const target = resolve(root, "public", url.slice(1));
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, target);
  media.set(value, { url, bytes: info.size });
  return url;
}

// Copy only intended public-content fields. Local owner credentials, sessions,
// recovery tokens, and failed-login records never enter this payload.
const categories = store.menu.categories.map(category => ({
  id: category.id, group: category.group, name_tr: category.nameTr, name_en: category.nameEn,
  description_tr: category.descriptionTr, description_en: category.descriptionEn,
  note_tr: category.noteTr, note_en: category.noteEn, visible: category.visible,
  sort_order: category.sortOrder, version: category.version,
  created_at: category.createdAt, updated_at: category.updatedAt,
}));
const items = await Promise.all(store.menu.items.map(async item => ({
  id: item.id, category_id: item.categoryId, name_tr: item.nameTr, name_en: item.nameEn,
  description_tr: item.descriptionTr, description_en: item.descriptionEn,
  image_url: await publicMedia(item.imageUrl), variants: item.variants, extras: item.extras,
  visible: item.visible, sort_order: item.sortOrder, version: item.version,
  created_at: item.createdAt, updated_at: item.updatedAt,
})));
const events = await Promise.all((store.events ?? []).map(async event => ({
  id: event.id, event_type: event.eventType ?? "special", title_tr: event.titleTr,
  title_en: event.titleEn ?? event.titleTr, description_tr: event.descriptionTr,
  description_en: event.descriptionEn ?? event.descriptionTr,
  description_rich_tr: event.descriptionRichTr ?? null,
  description_rich_en: event.descriptionRichEn ?? event.descriptionRichTr ?? null,
  poster_url: await publicMedia(event.posterUrl), poster_alt_tr: event.posterAltTr,
  poster_alt_en: event.posterAltEn ?? event.posterAltTr,
  date: event.date, start_time: event.startTime, end_time: event.endTime,
  end_next_day: event.endNextDay, weekly: event.weekly, recurrence_enabled: event.recurrenceEnabled,
  price_kurus: event.priceKurus, price_notes: event.priceNotes ?? "", version: event.version,
  created_at: event.createdAt, updated_at: event.updatedAt,
})));
const payload = { categories, items, events };
const digest = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
await writeFile(resolve(root, ".local/production-content.json"), JSON.stringify(payload, null, 2), { mode: 0o600 });
console.log(JSON.stringify({ categories: categories.length, items: items.length, events: events.length, publicMedia: media.size, contentDigest: digest }));

if (process.argv.includes("--apply")) {
  const env = parse(await readFile(resolve(root, ".local/production.env"), "utf8"));
  const url = new URL(env.DATABASE_URL);
  if (url.username !== "dortnal_app.zmoxlzrvlnffolmvwsyd") throw new Error("Unexpected database target.");
  const sql = postgres(env.DATABASE_URL, { ssl: "require", prepare: false, max: 1, connect_timeout: 10 });
  try {
    await sql.begin(async tx => {
      await tx.unsafe("LOCK TABLE dortnal.menu_categories, dortnal.menu_items, dortnal.events IN EXCLUSIVE MODE");
      const [counts] = await tx.unsafe("select (select count(*) from dortnal.menu_categories)::int as categories, (select count(*) from dortnal.menu_items)::int as items, (select count(*) from dortnal.events)::int as events");
      if (counts.categories || counts.items || counts.events) throw new Error("Production content is not empty; import refuses to overwrite it.");
      await tx`insert into dortnal.menu_categories ${tx(categories)}`;
      await tx`insert into dortnal.menu_items ${tx(items.map(item => ({ ...item, variants: tx.json(item.variants), extras: tx.json(item.extras) })))}`;
      if (events.length) await tx`insert into dortnal.events ${tx(events.map(event => ({
        ...event,
        description_rich_tr: event.description_rich_tr ? tx.json(event.description_rich_tr) : null,
        description_rich_en: event.description_rich_en ? tx.json(event.description_rich_en) : null,
      })))}`;
    });
    await writeFile(resolve(root, ".local/production-content-import.json"), JSON.stringify({ digest, importedAt: new Date().toISOString(), categories: categories.length, items: items.length, events: events.length }, null, 2));
    console.log("Production content import committed successfully.");
  } catch (error) {
    console.error(error.code ? `Content import failed with database code ${error.code}.` : error.message);
    process.exitCode = 1;
  } finally {
    await sql.end({ timeout: 3 });
  }
} else {
  console.log("Public media and private content payload prepared. Use --apply to import into an empty production database.");
}
