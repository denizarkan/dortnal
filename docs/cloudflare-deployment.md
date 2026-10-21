# Cloudflare deployment

This project deploys to Cloudflare Workers using the pinned OpenNext adapter.
The Worker name is `dortnal` in `wrangler.jsonc`.

## Git-connected Cloudflare builds

Use these settings in Cloudflare's build configuration:

- Build command: `npm run build`.
- Deploy command: `npm run deploy`.
- Root directory: the repository root.

`npm run build` runs the complete OpenNext build and creates both
`.open-next/worker.js` and `.open-next/.build/open-next.config.edge.mjs`.
OpenNext's explicit `buildCommand` invokes Next.js directly, supplies the public
build variables, and prepares the middleware trace; it never invokes
`npm run build` recursively. `npm run build:next` is available for Node.js-only
builds and does not produce a deployable Cloudflare Worker.

Deployment is a separate step that consumes those artifacts. The dashboard's
existing `npx wrangler deploy` command also works after this full build: Wrangler
detects OpenNext and delegates to its deploy command. Do not rely on a Wrangler
custom build hook: in Wrangler 4.151.3 that delegation happens before the hook,
which caused the missing compiled-config failure. No database migration runs
automatically during deployment.

Commit `package.json`, `package-lock.json`, `wrangler.jsonc`, `open-next.config.ts`,
the preparation script, and `public/_headers`. Generated `.next`, `.open-next`,
and `.wrangler` directories remain ignored.

## Check before publishing

```sh
npm ci
npm run build
npm run deploy -- --dry-run
```

The dry run bundles the completed build without uploading a Worker. To preview
in the Workers runtime, run `npm run preview:cloudflare`. To publish deliberately,
run `npm run deploy` after authenticating with Cloudflare.

Cloudflare's current Worker size limit is 64 MiB uncompressed on both Free and
Paid plans. The former 3 MB / 10 MB compressed limits were removed on September 4,
2026; see [Cloudflare's announcement](https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/).

OpenNext has limited Windows support. Cloudflare's Linux build environment is
the deployment target; use Linux or WSL if a local Windows preview fails.

## Middleware tracing workaround

The failed deployment compiled Next.js successfully, then failed while bundling
`src/proxy.ts`: the middleware contained the CommonJS OpenTelemetry files, but
esbuild selected its missing ESM entry. This is
[OpenNext issue #1400](https://github.com/opennextjs/opennextjs-cloudflare/issues/1400).

`scripts/prepare-cloudflare-trace.mjs` runs after `next build`. It adds the API's
ESM files to the middleware trace and corresponding standalone output before
OpenNext copies them. It does not modify installed packages. Review removal of
this workaround when upgrading to an adapter release that fixes the issue.

## Production services

Set public Next.js settings in the build environment and the required settings
in the Worker's runtime Variables and Secrets. Runtime database and upload
credentials must be secrets. `keep_vars` preserves variables set in the dashboard.

The public Supabase URL and publishable key are configured in `wrangler.jsonc`.
`scripts/build-cloudflare-next.mjs` also supplies these public settings to the
Next.js build, so they reach browser bundles as well as the Worker runtime.
Explicit build-environment values take precedence. Local `npm run dev` continues
to use `.env.local` independently; do not partially configure hosted development
before its database connection is ready.

To prepare database setup, save the privileged Supabase connection string as
`DATABASE_MIGRATION_URL` in the ignored `.env.local` file. Supabase's Connect
dialog offers a Session pooler connection for networks without direct IPv6.
Supply the actual database password privately in that file. The migration URL
is not the runtime `DATABASE_URL`; the running site will use a separate database
login with the `dortnal_runtime` role after migrations are applied.

The production database migrations, restricted runtime login, owner access, and
initial content have been configured. Deploy the updated application and its
public media together to activate this connection on the live site.
Password recovery uses Supabase's SMTP and redirect settings. New hosted
uploads use Vercel Blob and still require its upload token; Cloudflare R2 is not
configured by this deployment fix.
`DATABASE_MIGRATION_URL` belongs in the trusted migration environment, not the
running Worker. Never upload `.local/` or `.env.local` to GitHub or static assets.

The production database is connected through `HYPERDRIVE`. Hyperdrive stores the
restricted origin login, verifies Supabase's CA and hostname, and has SQL response
caching disabled so permission changes and admin edits are read immediately.
The Worker does not need a duplicate `DATABASE_URL` secret. Regular Node.js
hosting continues to use `DATABASE_URL`.

OpenNext's deploy command also initializes Wrangler's local binding proxies to
read configuration. Hyperdrive requires a `localConnectionString` even though
that deploy step performs no database queries. The checked-in localhost URL
satisfies this requirement without exposing a production credential; deployed
Workers still use the origin configured in Hyperdrive. For a local Workers
preview, run a development PostgreSQL database at that URL or override it with
`CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`. A remote preview
(`npx wrangler dev --remote`) uses the real Hyperdrive binding instead.

The driver must remain in `serverExternalPackages` with its `postgres/cf` files
included in the server trace. Worker clients are request-scoped and closed by
Next.js `after()`; they must not share a TCP connection between requests.

Initial menu/event content is imported with `scripts/migrate-local-content.mjs`.
It refuses to overwrite nonempty production tables. Only referenced public
photos/videos are copied into `public/assets/images` and `public/assets/videos`;
owner credentials and sessions remain private. The import payload and receipt
are stored in ignored `.local/` files. Publish the accompanying assets together
with the database-enabled application. New hosted uploads still require the
existing Vercel Blob integration to be configured separately.

For the Git-connected deployment, commit and push the source/configuration
changes and all accompanying `public/assets/.../uploaded_*` media files. Do not
include the ignored migration connection, generated content payload, or import
receipt. After Cloudflare deploys that commit, open `/admin/login` and sign in
with `dortnalurla@gmail.com` and the password created in Supabase. Check both the
public menu and events before editing production content. A password reset
email and a new media upload have not been verified by the database checks.

The `IMAGES` binding enables Cloudflare's image processing for normal Next images.
The gallery continues to serve its pre-optimized WebP variants directly.
Cache storage is not provisioned automatically; the default adapter cache is
used until a shared production cache is configured separately.
