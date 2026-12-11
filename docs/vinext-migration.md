# Dörtnal vinext migration report

**Local migration branch** `migration/vinext-dortnal-v2`

**OpenNext rollback revision** `ed7624397398403f58ea8be4f716cbd0b4063c8f` on `main`

**Target** `dortnal-v2`, with no domains or traffic triggers in its configuration.

## Audit and migration decisions

Before branching or changing project files, the audit covered the Git inventory, dependencies and lockfile, routes, middleware, bindings, deployment scripts, public assets, schema and migrations, caches, authentication, upload handlers, administration and test suites. The existing nested security worktree belongs to an earlier task. The official scanner reported 15 pages, two layouts, five route handlers, one error boundary, and `src/proxy.ts`. Some scanner import counts include the nested worktree.

`vinext@1.4.8 check` reported **94% compatibility** with 23 supported checks, three partial results and zero flagged issues. The three partial results concerned the global image loader, proxy URL normalization and App Router strict mode. The responsive component, bilingual route tests and explicit Strict Mode boundary address those findings. The scanner also recognized the 4 MB Server Action limit, six redirects and next-intl. We followed the [official skill](https://github.com/cloudflare/vinext/blob/main/.agents/skills/migrate-to-vinext/SKILL.md), [OpenNext migration guide](https://github.com/cloudflare/vinext/blob/main/docs/getting-started/migrating-from-opennext.mdx) and [compatibility dashboard](https://vinext.dev/compatibility).

Initialization used the Cloudflare platform, the existing-Wrangler-config exception, the new Worker name, Cloudflare Images, no new shared cache adapter, no prerender and no cache warming. The existing reviewed 60-second public-response cache is implemented in the Worker entry. The menu and event repositories retain their 60-second tagged data cache. The original configuration declared no persistent data-cache binding. vinext's in-memory data cache is isolate-local. Cross-region invalidation of that cache is bounded by expiration. The public HTML cache can also serve a previously rendered page for its original 60-second TTL.

The cache admits only allowlisted anonymous GET requests and reviewed response types. Cookie-bearing requests, admin, API routes, actions, redirects and responses setting cookies bypass storage. Its keys include Worker version, locale path, router variations and the metadata-rendering mode. Crawler HTML carries canonical, alternate and robots tags in the head. Browser HTML can stream. Access to authenticated pages and mutations still requires Supabase identity verification and an active database access row.

Postgres.js resolves its Workers transport in workerd. Request-scoped clients use the existing Hyperdrive binding and close after the response. A background data-cache refresh explicitly opens and closes its own connection in a `finally` block. This fixes a 503 observed in the local rehearsal when `after()` was called inside `unstable_cache`. Node development keeps its existing connection and local admin modes.

## Images and hosted media

The custom build-time Sharp optimization pipeline (`scripts/optimize-images.mjs`, `src/lib/static-image-loader.ts`, `src/components/site/static-image.tsx`, `src/generated/image-manifest.json`, and `public/assets/optimized/`) and the `sharp` dependency have been removed. All site images use standard `next/image` (and `getImageProps()` for `<video poster>` and `EventPoster` local assets), routed through vinext's native Cloudflare Images optimizer (`@vinext/cloudflare/images/images-optimizer` + the `IMAGES` binding in `cloudflare.config.ts`) at `/_next/image` with automatic AVIF/WebP negotiation and responsive `srcSet`.

Remote event posters uploaded to Vercel Blob (`*.public.blob.vercel-storage.com`) are configured in `images.remotePatterns` in `next.config.ts` and served directly by `EventPoster` alongside local dev uploads (`/api/local-posters/*`) and admin `blob:` previews, avoiding vinext's local-only `/_next/image` fetch limitation. Existing SVG illustrations remain `unoptimized` or auto-bypassed.

Vercel Blob is active. The event editor uses client upload, the protected API issues constrained tokens, and the server poster helper calls `put` and rolls back failed operations with `del`. Existing URLs remain valid. A storage move is unnecessary for vinext. If R2 is later requested, inventory referenced URLs and object metadata, copy objects while retaining their sources, verify hashes, MIME types and video byte ranges, and enable R2 for new writes first. Keep old URLs readable and verify a reversible reference mapping before changing any existing database record.

## Local verification

| Check | Result |
| --- | --- |
| Dependency install | Clean `npm ci` succeeded. The committed lock contains native packages for Windows and Linux. npm reported zero known vulnerabilities. |
| Type generation and validation | Cloudflare binding types, Next route validators, application TypeScript and Worker TypeScript passed. |
| ESLint and design checks | Zero errors. One Next image-rule warning remains on the intentional native responsive image. Color-token checks passed. |
| Unit tests | 99 passed across 17 suites, including auth, recovery, media, admin, menu, database mode, routing and cache isolation. |
| Production build and browser tests | Cloudflare Vite production build and local workerd preview. All 66 desktop/mobile Chromium cases passed with the isolated Supabase fixture. All 66 also passed on a fresh build using the checked-in production public defaults and the local test database. |
| Public pages, SEO and reservations | 18 bilingual public URLs, two event details, six legacy redirects and two cookie-policy redirects checked. Canonical and language alternates, robots, sitemap, telephone and WhatsApp destinations verified. |
| Database and auth | Existing migrations applied to disposable Supabase PostgreSQL. A restricted runtime login read menu/events through the local Hyperdrive binding. A disposable Auth user signed in, accessed the dashboard, menu, event editor and password page, and signed out. A real local recovery token was exchanged at the callback and the changed password authenticated successfully. |
| Admin and Server Actions | Saved a TipTap edit and confirmed the incremented record version and content in SQL. Changed menu visibility and restored it. Signed-out access redirected to login. |
| Media and caching | Anonymous upload-token request rejected. Authenticated token issued for a synthetic Blob store key. Anonymous repeat HTML produced a cache hit. Requests with cookies or authorization bypassed it. Optimized variants loaded on mobile and desktop. |
| Secrets and bindings | Checked generated text artifacts against configured private local values without printing values. Verified the separate Worker name, binding declarations, security flags and public configuration. The production preloader prevents a localhost dotenv value from becoming the hosted recovery origin. |

## External verification limits

The rehearsal used local workerd, Supabase Auth, PostgreSQL, and a synthetic Blob signing credential. It did not upload an object to Vercel, deliver production SMTP, contact the production database, or measure Cloudflare edge latency. Real Blob byte upload/readback, the production Supabase recovery allowlist and SMTP delivery, account-level Hyperdrive TLS/pooling, and dashboard-only secret inventory remain hosted checks. Worker secrets must be supplied from their trusted source when a separate Worker is first created. No production resource was provisioned, modified or deleted.

## Changed files

Paths under the same directory are grouped below.

| File or files | Change |
| --- | --- |
| `package.json`, `package-lock.json` | Exact direct dependency versions, ESM, Workers-vs-Node conditional binding imports and task scripts. Scoped dependency overrides address npm advisories in transitive dependencies. Next remains for tooling and the Node local workflow. |
| `vite.config.ts`, `cloudflare.config.ts` | Generated and adapted the Vite environments, CSS Modules, Images optimizer, Worker settings, binding declarations and static asset routing. |
| `public-env.ts`, `scripts/public-build-env.mjs` | Explicit allowlist shared by build and runtime, with shell overrides and the existing production defaults. |
| `worker/index.ts`, `src/lib/public-response-cache.ts`, `src/lib/metadata-bots.ts` | Native Worker entry, versioned public cache, vinext variants and distinct crawler rendering. |
| `src/db/index.ts`, `src/lib/worker-bindings.ts`, `src/lib/node-bindings.ts`, `src/lib/admin/mode.ts` | Native bindings, explicit Node fallback, connection ownership and configuration checks. |
| `src/lib/events/repository.ts`, `src/lib/menu/repository.ts` | Close background cached-read connections within the operation. |
| `next.config.ts`, `src/app/[locale]/layout.tsx` | Remove custom image loader, configure `images.formats` and `images.remotePatterns` for Vercel Blob, configure blocking metadata for crawlers, remove obsolete Worker tracing, and restore strict mode around the localized application. |
| `scripts/optimize-images.mjs`, `src/lib/static-image-loader.ts`, `src/generated/image-manifest.json`, `tests/unit/static-image-loader.test.ts` | Removed custom build-time Sharp image optimization pipeline, loader, manifest, and unit test in favor of native `next/image` + Cloudflare Images (`imagesOptimizer()`). |
| `src/components/site/event-poster.tsx`, `src/components/site/hero-video.tsx`, `src/lib/seo.ts` | Use `getImageProps()` from `next/image` for local `/assets/` media, keep remote Vercel Blob and local API uploads direct, and emit direct canonical URLs for OpenGraph/structured data. |
| `src/components/site/site-header.tsx` | Expose the menu button as enabled once hydration attaches its handler. |
| `tsconfig.json`, `tsconfig.worker.json`, `eslint.config.mjs` | Separate browser and Workers typings and scope checks to source and tests. |
| `playwright.config.ts`, `tests/e2e/events-agenda.spec.ts`, `tests/e2e/home.spec.ts`, `tests/e2e/manifesto.spec.ts`, `tests/e2e/navigation-reveal.spec.ts`, `tests/e2e/seo.spec.ts` | Start the actual built Worker, use ESM JSON imports, wait for the interactive menu before programmatic clicks, and assert semantic metadata in raw HTML. |
| `tests/unit/admin-integration.test.ts`, `tests/unit/admin-recovery.test.ts`, `tests/unit/menu-integration.test.ts`, `tests/unit/database-runtime.test.ts`, `tests/unit/public-response-cache.test.ts` | Adapt sequential suite syntax and binding mocks, and verify cache-key separation. |
| `.env.example`, `.gitignore`, `docs/cloudflare-deployment.md`, `docs/vinext-migration.md` | Document local modes, generated output, environment inventory, deployment, rollback and verification. |
| `wrangler.jsonc`, `open-next.config.ts`, `cloudflare-worker.mjs`, `scripts/build-cloudflare-next.mjs`, `scripts/prepare-cloudflare-trace.mjs` | Removed from the migration branch. The rollback revision retains the entire original build, including SWC cache handling and tracing. |

The build, preview, secret provisioning, first v2 publication and rollback instructions are in the [deployment guide](cloudflare-deployment.md).
