# Dörtnal

Local Next.js 16 + React + TypeScript website with bilingual public pages and menu/event administration.

## Run locally

Use Node.js 22 or newer. In this directory:

```powershell
npm install
npm run dev
```

Open http://127.0.0.1:3000 for Turkish or http://127.0.0.1:3000/en for English.
External service credentials are not needed for the hero.

## Event admin panel

Open **http://localhost:3000/admin**. The admin interface and all event content use Turkish only; old `/en/admin` links redirect to `/admin`. Event creation requires no English input. With no service credentials, `npm run dev` uses local storage automatically. On first use, choose an email address and a password of at least 10 characters. Sign in with both fields. Existing password-only accounts can attach an email by signing in with their current password; this preserves menu/event content and the password. No database account or external service setup is needed to use the panel locally.

- Create, edit, and delete events with Turkish titles, rich descriptions, media descriptions, dates, times, posters, and optional TRY admission prices. Put artist details directly in **Açıklama**.
- Choose **Uzun Geceler**, **Filmoterapi**, **Karaoke**, **Uzun Masa**, or **Özel Etkinlik** from the event dropdown. Special events reveal one Turkish custom-name field; fixed programme names are filled automatically.
- The editor uses one **Açıklama** field for event/artist information. Separate artist fields, controls, and artist/host storage have been removed. Legacy artist/host properties are discarded when older local records are read.
- The Turkish event description supports bold, italic, underline, subheadings, bullet/numbered lists, quotes, links, and undo/redo. Formatting is stored as validated structured JSON and rendered as safe React elements. Existing plain-text descriptions load without interpreting HTML. Event listings and the next-event homepage block show Turkish content on both public language routes; the rest of the website remains bilingual.
- Upload JPG, PNG, or WebP posters up to 3 MB, or MP4/WebM video posters up to 50 MB. The editor and public event cards provide video controls; local media serving supports byte ranges for seeking. Videos do not autoplay.
- Choose weekly recurrence and pause/resume it from the event list. Paused series remain editable but their future dates disappear from public listings.
- Overnight events such as 19:00–00:00 are detected automatically when the end time is earlier than the start time. Times use `Europe/Istanbul` independently of the computer timezone.
- The nearest future event appears automatically below the existing homepage stage section. `/etkinlikler` and `/en/events` show the next occurrence of each enabled event/series. Once an event starts, selection advances. Open pages refresh the programme every minute and when returning to the tab.
- The homepage section is titled **Sıradaki Etkinlik**. Its date and time appear in larger separate columns, the full rich description is visible, and the programme CTA uses the same magnetic-glow button as the rest of the homepage. Event media scales to the available width and its intrinsic aspect ratio, without a fixed pixel height. Public event cards omit the next-day text while retaining accurate overnight end timestamps.
- Past events remain in the admin; a public archive is not implemented. Saves update public content directly. Conflicting edits are rejected instead of overwriting a newer version.

Local menu/event records, hashed passwords, sessions, and uploaded photos/posters are saved in the ignored **`.local/`** directory. Keep a backup of that folder; do not publish it or commit it. Local login only accepts loopback hostnames, and local storage is disabled in production and when hosted service configuration is incomplete. Test data uses a separate namespace and does not set your owner password.

`npm run admin:reset-local` clears only the local login and sessions, preserving events and posters, so you can set a new email address and password. Stop the local server before running this recovery command.

## Admin email and password recovery

The local owner account uses **dortnalurla@gmail.com** as its username and recovery recipient. The password is unchanged. This account is independent of the Gmail password; no Gmail credentials are needed for sign-in.

**Şifremi unuttum** opens an email-only reset form. Local email delivery uses [Resend](https://resend.com/docs/api-reference/emails/send-email). Set the following in the ignored `.env.local` and restart the development server:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=your-server-only-resend-api-key
ADMIN_EMAIL_FROM=Dörtnal <admin@your-verified-domain.example>
```

Use a sender domain verified with Resend; the Gmail login is the recipient, not the sending identity. The site URL must be the loopback address and actual port used for this local server. Local links must be opened on the computer running the site. Missing configuration displays a setup message rather than claiming an email was sent. Provider failures display a retry error. No API key or sender is provisioned by this code.

Reset links expire after 15 minutes, work once, and only allow setting a new password. Visiting a link does not consume it or sign in. A successful reset invalidates all existing local admin sessions and requires sign-in with the new password. Only token hashes are stored; the token is moved from the callback URL into an HttpOnly cookie before showing the form. Requests are limited to one email per minute and five per hour for the owner; unknown addresses and throttled requests receive the same generic confirmation. A newer emailed link replaces the previous link.

For hosted deployment, email/password and recovery continue through Supabase Auth. Configure its SMTP service and callback allowlist, provision the owner account with the same email, and grant its admin permission as described below. The local Resend settings do not configure Supabase SMTP.

## Menu page and administration

Open **http://localhost:3000/menu** or **http://localhost:3000/en/menu**. Food/Drinks tabs, category shortcuts, localized search, complete descriptions, price options and extras use accessible HTML. Food cards support photos; drinks use compact lists. Categories and items hidden by the admin are omitted from both public languages.

Open **http://localhost:3000/admin/menu**, or choose **Menü** in the admin sidebar, using the same login as events. The interface is Turkish; menu content fields support Turkish and English. Create/edit/delete categories and items, change price options and extras, upload/replace/remove JPG/PNG/WebP photos up to 3 MB, toggle visibility, and move records up/down. Hiding a category hides its items without changing their individual visibility. Categories must be emptied or their items moved before deletion. Saves become public immediately; stale edits are rejected.

The supplied menu is transcribed and translated in `src/lib/menu/source-menu.json`: **24 categories, 171 items, 232 price options**, with **Kızarmış Peynir at ₺500** as confirmed by the owner. Every item has a price. Local development starts with this menu automatically; the first change persists it alongside existing events and owner credentials. Original dish photos have not been supplied yet; cards show text until photos are uploaded. The designed category images under `public/assets/images/menu/pics/` are preserved as source material.

Reviewed migration `0005_menu_management.sql` creates private category/item tables, foreign-key deletion protection, and server-only grants/RLS. It is prepared but has not been applied to a hosted database. On a new hosted database, use **Mevcut menüyü yükle** in the empty menu panel to import the source. Import cannot overwrite existing records. Transfer locally edited menu data and photos deliberately at launch; do not import the seed over customized content. Replaced/deleted photos are retained to avoid breaking other references; orphan cleanup is a later maintenance task.

## Hosting the admin panel

This is a server-backed Next.js application; the eventual host must run Next.js (the planned host is Vercel). Uploading a static HTML export will not support its admin features. Local development does not require hosting setup.

When deployment begins:

1. Create the development/production Supabase projects, disable public sign-up, and configure Supabase email/password sign-in plus the exact site and recovery callback URLs. Put server credentials in the host's environment; use `.env.local` only for local hosted-service testing.
2. Set the variables in `.env.example`. `DATABASE_MIGRATION_URL` is a privileged migration connection. Run `npm run db:migrate` explicitly. Migrations never run during startup or builds. `npm run db:generate` works offline.
3. The reviewed SQL creates the private `dortnal` schema and a `dortnal_runtime` group role. Create a dedicated server login with membership in that role and use its pooled connection for `DATABASE_URL`. It can edit menu/event records and read admin permissions but cannot provision itself as an admin. Keep `dortnal` outside Supabase's exposed API schemas.
4. Provision the owner's Auth account in Supabase. Using the privileged SQL editor, insert that account's UUID into `dortnal.admin_access(user_id, active)` with `active = true`. Signing in alone does not grant admin access. Deactivate that row to revoke access immediately.
5. Configure a **public** Vercel Blob store and its server-only `BLOB_READ_WRITE_TOKEN` for posters. Hosted media uploads go directly from the browser to Blob, using admin-authorized tokens issued by `/api/admin/event-media`, so larger videos do not pass through a Server Action or hosted function body. That endpoint also accepts signed upload-completion callbacks from Blob. Verify this flow with the real store before launch. For recovery emails, the supported callback is `/auth/confirm`; it accepts a PKCE `code`, or `token_hash` with `type=recovery` from a customized Supabase recovery template. Add the callback to the Supabase redirect allowlist and verify email delivery before launch.
6. Transfer the local menu/event records and photo/poster files into PostgreSQL and Blob as a deliberate launch step; local data is not automatically uploaded. Provision a hosted owner password through Supabase, rather than copying the local password/session data. Verify hosted sign-in, recovery, admin access, uploads, and public updates before publishing.

Database access is server-only. Every management read and Server Action checks verified identity and an active admin record. Cookie refresh runs on admin requests, which are private and uncached. Public event data has a short cache invalidated on mutations; occurrence selection is recomputed at request time.

Deleted/replaced event posters are retained in storage to avoid breaking other references; orphan-media cleanup is a later maintenance task. No real event is seeded from the Instagram example.

Migration `0002_fixed_event_types_artists.sql` adds event choices and structured artist arrays while preserving older title/host text. Local records are adapted on read without requiring a manual migration.
Migration `0003_event_rich_text.sql` adds nullable structured-description columns for hosted PostgreSQL. Migration `0004_remove_event_artists.sql` removes `artists`, `host_tr`, `host_en`, and the artist-array constraint. Existing local records are adapted automatically; hosted migrations remain an explicit deployment step.
Existing English database columns are retained for schema compatibility and are populated from Turkish on new saves. They are neither edited nor selected for public event display. Older stored translations are not bulk-deleted. No translation service is used.

Reference implementation guidance: [Supabase SSR authentication](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs), [Vercel Blob server uploads](https://vercel.com/docs/vercel-blob/server-upload), [Vercel Blob client uploads](https://vercel.com/docs/vercel-blob/client-upload).

## Foundation

Shared palette and semantic color roles live in [`src/app/tokens.css`](src/app/tokens.css). All page and component styles consume these variables, including the category ticket palettes and admin states. See [the color-system guide](docs/color-system.md). Run `npm run check:colors` to prevent new hardcoded colors and invalid token references.

- Next.js App Router with bilingual public pages, dynamic event selection, and localized destination shells for deferred pages.
- Turkish is always the default; browser language does not override the unprefixed URL.
- All homepage text and metadata live in typed locale resources under `src/i18n`.
- Tailwind CSS 4, neutral development tokens, shadcn/ui configuration and a base Button.
- Lucide and Zod dependencies ready for later features.
- Drizzle/PostgreSQL connection factory and Supabase browser/server factories are lazy: credentials are needed only when those functions are called.
- Vercel Blob dependency prepared for owner-supplied media integration through development.
- Vitest checks for translation completeness; Playwright checks for routing and language behavior.

The component library setup follows [shadcn/ui's Next.js guide](https://ui.shadcn.com/docs/installation/next). Locale routing follows [next-intl's setup guide](https://next-intl.dev/docs/routing/setup).

## Checks

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The first successful install creates `package-lock.json`. Commit it with the source, then use `npm ci` for repeat installs. npm's cache stays inside the workspace in ignored `.npm-cache/`.

## Deferred integrations

See [PLAN.md](./PLAN.md) for the complete product plan. Menu/event administration and public listings are implemented. Original dish photos, remaining public content, and hosted-service provisioning are still pending. The actual WhatsApp/email workflow awaits the deferred contact details and provider setup.

Local owner authentication, Supabase session refresh, and server-side admin authorization are implemented together. Hosted sign-in and database/storage integration still need verification against provisioned services during deployment.

PostHog and Sentry dependencies are declared, with configuration deferred to their feature work. Resend is prepared for local admin password recovery; its credentials and verified sender are still required. Hosted recovery uses the SMTP provider configured in Supabase. No analytics or tracking scripts run on this placeholder. Hosting and domain setup come after local development. No website AI features are planned.

## Environment

Copy `.env.example` to `.env.local` when external integrations need credentials. Keep secrets out of Git. Use a pooled runtime `DATABASE_URL` and an appropriate separate `DATABASE_MIGRATION_URL` for migrations.

The menu, event and admin-access schema and reviewed migrations are under `src/db/` and `drizzle/`. No migrations run on application startup or builds.

## Verification

Admin email/recovery update on 2026-10-20: TypeScript, lint, the production build, and all 80 automated tests pass. New checks cover legacy account email attachment, normalized login, recovery configuration, recipient matching, delivery throttling, hashed token storage, loopback redirects, expiry, single use, password validation, provider failure, and invalidation of previous sessions. Live HTTP checks confirm the email/password login fields, forgot-password button, and invalid-link redirect. Browser control is unavailable. Real email delivery remains unverified because no email service credentials have been supplied.

The menu implementation on 2026-10-17 passes the production build, TypeScript, lint without warnings, and **all 58 automated tests**. New coverage verifies the complete priced source, translated rendering, required prices/labels, hidden-category inheritance, ordering, safe deletion/import, admin authorization, local persistence, photo validation and stale-write upload rollback. HTTP checks return 200 for both menu languages and preserve protected-admin redirects. Browser control is unavailable, so visual/interactive browser checks remain outstanding. Hosted migrations and Auth/Blob integration have not been verified against provisioned services.

The artist-schema removal on 2026-10-17 passes the production build including TypeScript, lint, and all 39 automated tests. Tests verify that the schema has no artist/host columns, old local records discard retired properties, stale payloads cannot reintroduce them, and descriptions still save/reload. The drop-column migration was generated and reviewed but not run against Supabase: neither `DATABASE_URL` nor `DATABASE_MIGRATION_URL` is configured. Retired properties were removed from the existing local event store.

The artist-description/rich-text update on 2026-10-17 passes the production build including TypeScript, lint without warnings, and all 37 automated tests. Tests cover safe formatting/link rendering, script-like text remaining escaped, bounded content, rich-text save/reload, artist descriptions, and old content compatibility. Browser-based visual/editor interaction checks remain unavailable.

The layout/language/video update on 2026-10-17 passes the production build including TypeScript, lint without warnings, and all 32 automated tests. Added coverage verifies MP4/WebM detection, image/video size limits, a 6 MB local video upload and event save, cross-origin upload denial, range seeking, and Turkish-only admin redirects. Browser control remains unavailable, so visual verification and real-browser playback have not been performed. Hosted Blob uploads require verification with provisioned credentials.

Event-admin verification on 2026-10-17: production build (including TypeScript), lint with no warnings, and all 20 automated tests pass. Tests cover recurrence, midnight/time boundaries, price validation, local persistence and image validation, access denial, logout invalidation, stale writes, deletion, and hosted authorization mocks. HTTP checks confirm localized public/setup pages and protected-route redirects. Test data is isolated from the owner's local store. Browser control was unavailable, so visual review and Playwright execution were not performed for this change. Live PostgreSQL migrations, Supabase Auth/recovery, and Blob uploads still require provisioned services.

Dependencies are installed and package-lock.json has been generated. Verified on 2026-10-07:

- ESLint: passed without warnings.
- TypeScript: passed.
- Vitest: 2 tests passed.
- Playwright: 14 checks passed across desktop and mobile projects, including menu focus/Escape, language switching, destination routing, video controls, and reduced motion.
- Next.js production build: passed, with both locale homepages prerendered.

The initial npm network-permission blocker is resolved. A local-origin rewrite issue was also fixed with the documented skipProxyUrlNormalize option in next.config.ts.

If a fresh checkout reports that next is not recognized, run npm ci from this project directory before npm run dev.

## Hero design

Uses the supplied video/logo and exact Turkish copy, with English translations in i18n. Cormorant and Google Sans are loaded through next/font and self-hosted by Next.js. Hero styling is in src/app/globals.css; the components are under src/components/site/.

## Reusable glow button

Import `MagneticGlowButton` from `@/components/ui/magnetic-glow-button`. It renders a native button, or accepts `asChild` to style an existing `Link` without nesting interactive elements. Both hero calls to action use this component.

```tsx
<MagneticGlowButton glowColor="#f0dfc3" glowSize={180}>
  Reserve a table
</MagneticGlowButton>
```

`glowColor` accepts a CSS color; `glowSize` sets the spotlight radius in pixels. Use `className` and `style` for layout and appearance. Keyboard focus has a visible outline; touch and reduced-motion settings use a static treatment.

## Marble texture

The menu, restaurant section, and glow buttons use `public/assets/images/marble.webp`, a compact texture generated from the original `marble.svg`. The SVG remains the editable source. Regenerate the WebP after changing it:

```powershell
node scripts/build-marble.mjs
```

Menu and restaurant tint colors and opacity remain editable through the existing CSS variables in `src/app/globals.css`.
