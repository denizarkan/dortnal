# Cloudflare deployment

This project deploys to Cloudflare Workers using the pinned OpenNext adapter.
The Worker name is `dortnal` in `wrangler.jsonc`.

## Git-connected Cloudflare builds

Use these settings in Cloudflare's build configuration:

- Build command: leave empty. If the dashboard requires one, use `npm run typecheck`.
- Deploy command: `npm run deploy`.
- Root directory: the repository root.

Wrangler's custom build runs `npm run build:cloudflare`. OpenNext invokes the
normal Next.js build, prepares the middleware trace, and produces the Worker.
There is no need to run an automatic migration during deployment. The previous
`npm run build` / `npx wrangler deploy` settings also work, but build Next.js twice.

Commit `package.json`, `package-lock.json`, `wrangler.jsonc`, `open-next.config.ts`,
the preparation script, and `public/_headers`. Generated `.next`, `.open-next`,
and `.wrangler` directories remain ignored.

## Check before publishing

```sh
npm ci
npm run deploy -- --dry-run
```

The dry run builds and bundles locally without uploading a Worker. To preview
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

The admin panel still needs Supabase authentication, a PostgreSQL database with
the project's migrations, an authorized owner account, and upload storage.
Password recovery uses Supabase's SMTP and redirect settings. Existing hosted
uploads use Vercel Blob; Cloudflare R2 is not configured by this deployment fix.
`DATABASE_MIGRATION_URL` belongs in the trusted migration environment, not the
running Worker. Never upload `.local/` or `.env.local` to GitHub or static assets.

The `IMAGES` binding enables Cloudflare's image processing for normal Next images.
The gallery continues to serve its pre-optimized WebP variants directly.
Cache storage is not provisioned automatically; the default adapter cache is
used until a shared production cache is configured separately.
