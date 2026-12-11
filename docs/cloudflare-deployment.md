# Dörtnal on Cloudflare Workers

The vinext configuration targets **dortnal-v2**. It declares no custom domains, zone routes or connection to the OpenNext Worker. The existing production site uses the OpenNext revision recorded in the [migration report](vinext-migration.md).

## Local development and verification

Use a supported Node release from the range in `package.json`. The migration was exercised with **Node 24.24.0** and **npm 11.15.0** on Windows. Use `npm ci` to install the committed lockfile.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Generate static images and run Vite with Workers bindings on loopback port 3000. |
| `npm run dev:local` | Run the existing filesystem-backed Next.js development workflow. Leave hosted service variables empty to enable its local admin mode. |
| `npm run cf-typegen` | Generate Cloudflare runtime and binding types. |
| `npm run typecheck` | Generate Next route validators and Worker types, then check the application and Worker TypeScript projects. |
| `npm run lint` and `npm test` | Run ESLint, the color-token checks and the unit suites. |
| `npm run build` | Generate hashed WebP variants and build the production Worker and assets. |
| `npm start` or `npm run preview:cloudflare` | Serve the compiled production Worker through the Cloudflare Vite plugin on port 3000. |
| `npm run test:e2e -- --workers=4` | Start its own compiled preview, then exercise desktop and mobile Chromium. Build first and leave port 3000 free. |

For a representative rehearsal, run an isolated Supabase Auth service and a PostgreSQL database with the existing Drizzle schema, a login inheriting `dortnal_runtime`, an Auth user with active `dortnal.admin_access`, a populated menu and scheduled events. Supply the local Auth URL, publishable key and site origin in the **build shell** before building. Set `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` in the preview shell to the restricted local login. Install the matching browser with `npx --no-install playwright install chromium`. The email/password test account belongs only in the isolated fixture. The production Worker has no filesystem admin fallback.

## Configuration

| Setting | Where and why |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public build and runtime value. Used for recovery redirects. The checked-in default matches the OpenNext configuration. Set it to the **v2** test origin for a v2-only recovery rehearsal and allow its callback in the test Supabase project. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public build and Worker values used by Supabase Auth. Supply them as a pair. The defaults in `public-env.ts` reproduce the repository's public production settings. |
| `ASSETS`, `IMAGES` | Native static-assets and Cloudflare Images bindings. The site's responsive photos normally use the build-time WebP files. |
| `HYPERDRIVE` | References the existing Hyperdrive ID. The restricted origin login, TLS settings and SQL cache configuration belong to Hyperdrive. Local development defaults to the original localhost database setting. |
| `WORKER_VERSION` | Native version metadata. Its ID namespaces the public edge cache per deployed Worker version. |
| `BLOB_READ_WRITE_TOKEN` | Required Worker secret for authenticated Vercel Blob uploads. Provision the same store's credential from its trusted source. A new Worker has its own secrets. |
| `DATABASE_MIGRATION_URL` | Privileged schema-maintenance tooling only. No migration runs during build or deploy. |
| `DATABASE_URL` | Node development or maintenance connection. Workers use Hyperdrive. |
| `RESEND_API_KEY`, `ADMIN_EMAIL_FROM`, `DORTNAL_LOCAL_NAMESPACE` | Optional filesystem-mode recovery and test isolation settings. Hosted recovery uses Supabase Auth's SMTP settings. |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Deployment CLI only for CI. An authenticated local CLI session is also supported. |

The browser build explicitly receives three public variables. Keep secret files outside the source tree or in ignored local files. Before the first hosted rehearsal, compare the names of variables and secrets on the existing Worker against this table and declare any additional dashboard-only settings that v2 needs.

## First v2 deployment, when authorized

1. Use a clean checkout of the reviewed migration commit, set the intended public build variables, run `npm ci`, then `npm run build`. A QA build compiled with localhost settings belongs only in QA.
2. Inspect `.cloudflare/output/v1/workers/default/worker.config.json`. Verify the Worker name, Hyperdrive ID, public values, secret declaration and absence of routes and domains.
3. For a new Worker with a declared secret, use the first-deploy form below. Set the secret file path to a private JSON or dotenv file containing the v2 Blob credential. The command publishes the prebuilt Worker.
4. Use the v2 workers.dev address to verify its real bindings, an authorized disposable upload, and the recovery callback. Keep the existing production Worker and domain in service. Subsequent authorized v2 releases can use `npm run deploy`, which regenerates the images and builds the Worker before publishing. If using Workers Builds, connect **dortnal-v2** separately and call the npm deploy script so its image-generation hook runs.

```powershell
npx --no-install cf deploy --prebuilt --mode production --secrets-file "$env:DORTNAL_V2_SECRETS_FILE"
```

## Rollback

During this side-by-side rehearsal, production traffic continues to reach `dortnal`. If v2 fails, stop the rehearsal and continue serving that deployment. The original scripts, Wrangler bindings and OpenNext build are reproducible from Git revision `ed7624397398403f58ea8be4f716cbd0b4063c8f`. No database schema change or media relocation is part of this migration.

Cloudflare documents separate Worker deployments, secret initialization and the Workers preview workflow in its [OpenNext migration guide](https://github.com/cloudflare/vinext/blob/main/docs/getting-started/migrating-from-opennext.mdx).
