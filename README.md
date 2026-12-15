# Mitul — Portfolio and Owner Admin CMS

A dark editorial developer portfolio with a database-driven content model and an owner-only admin CMS. Public content is served from Supabase Postgres views, so every edit can be published without a code change or redeploy.

## Stack

- Next.js 16 (App Router, React 19, TypeScript)
- Tailwind CSS 4 with CSS-variable design tokens (dark default, optional light theme)
- Supabase (Postgres, Auth, Storage) with RLS and published-only public views
- Zod validation, Vitest + happy-dom tests

## Routes

Public: `/`, `/about`, `/work`, `/work/[slug]`, `/now`, `/notes`, `/notes/[slug]`, `/timeline`, `/search`, `/experience`, `/certifications`, `/contact`, `/resume`, `/terminal`, `/privacy`.

Feeds and exports: `/feed.xml` (RSS), `/export.json`, `/export.md`.

Admin (owner only): `/admin/login`, `/admin`, and `/admin/<module>` for profile, links, focus areas, projects, project media, project features, project links, project changelog, skills, categories, experience, organizations, education, certifications, achievements, now, notes, media, résumé, messages, and settings.

Health: `/api/health`.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` with the values below. Without Supabase variables the site still renders in development using the seed content in `src/server/seed/portfolio-seed.ts`; production without Supabase shows empty content rather than drafts.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used for SEO metadata, sitemap, RSS, and exports |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key used for read-only public queries |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key, server-only, used for admin reads/writes |
| `ADMIN_OWNER_EMAIL` | Email address allowed to sign in; the owner row is bootstrapped on first login |
| `SUPABASE_STORAGE_PUBLIC_BUCKET` | Public bucket name (default `portfolio-public`) |
| `SUPABASE_STORAGE_PRIVATE_BUCKET` | Private bucket name (default `portfolio-private`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Optional Cloudflare Turnstile spam protection |
| `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_NOTIFICATION_EMAIL` | Optional email notification for new contact messages |
| `CONTACT_RATE_LIMIT_SALT` | Stable salt used to hash contact abuse keys; a per-process random salt is used when it is unset |
| `NEXT_PUBLIC_ANALYTICS_SRC`, `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Optional privacy-conscious analytics; disabled when unset |
| `SERVERLESS_UPLOAD_MAX_BYTES` | Optional additional upload ceiling in bytes (for example `4194304` on Netlify); unset keeps the built-in limits |

Never commit `.env`, `.env.local`, or the service role key.

Admin upload limits are 8 MB for images, 15 MB for certificates, and 10 MB for résumés. `SERVERLESS_UPLOAD_MAX_BYTES` applies an extra, lower ceiling only when it is configured; it never raises the built-in limits and is unset by default. A value such as `4194304` is a conservative guard for serverless platforms that buffer function request bodies, not a guarantee that every request succeeds.

### Theme preference

The light/dark theme is stored in a first-party `portfolio-theme` cookie and mirrored in local storage. The root layout reads the cookie on the server and renders `data-theme` on the `<html>` element, so the first paint already matches the stored preference and the server and client markup are identical during hydration. The inline bootstrap script only creates the cookie from an existing local storage value; it never writes attributes on the root element, which is what previously caused a hydration mismatch. Toggling writes both stores and updates the root attribute after hydration. The root element also carries `data-scroll-behavior="smooth"`, which tells Next.js to switch smooth scrolling off during route transitions while keeping it for in-page anchors.

### Profile avatar

The avatar is managed in `/admin/profile` and can come from three sources: an image uploaded from the profile form, an existing public image in the media library, or a linked image URL. Uploads are stored in the public bucket under `avatars/`, inserted as a public `media` row, and linked through `profiles.avatar_media_id`; replacing or removing an avatar deletes the previous file only when no other record still references it. Linked URLs are stored in `profiles.avatar_url` and are limited to same-origin paths and `supabase.co` or `supabase.in` hosts, because the content security policy only allows images from those sources. When no avatar is set, the hero and the header keep their initials mark.

### Public page streaming

The public route group has no `loading.tsx` file on purpose. A route-level loading UI streams a pending Suspense boundary, and on Netlify the client could start hydrating that boundary before React had moved the resolved markup into place, which produced a recoverable `Minified React error #418` on every public route. Without the boundary the page markup is sent in one response, so hydration always starts against the final markup. The trade-off is that slow database responses show a blank page instead of a skeleton.

## Database and storage setup
Migrations live in `supabase/migrations` and must be applied in filename order:

1. `202612130001_initial_schema.sql` — tables, enums, indexes, RLS policies, public views, storage buckets and policies
2. `202612130002_seed_drafts.sql` — draft seed content from the supplied CV
3. `202612130003_publication_safety.sql` — published-profile join, public PDF access, private bucket read policy
4. `202612130004_project_relations.sql` — related-project links
5. `202612130005_integrity_indexes.sql` — profile singleton and relation indexes
6. `202612130006_phase2_content.sql` — now entries and notes
7. `202612130007_phase3_content.sql` — résumé variants, project changelog, bilingual columns
8. `202612130008_content_reviews.sql` — owner review tracking for published records
9. `202612130009_service_role_grants.sql` — service role table grants and role-aware default privileges
10. `202612130010_profile_avatar_url.sql` — optional external avatar link and the updated public profile view

Apply them with the Supabase CLI (`supabase db push`) or by running each file in the Supabase SQL editor. The public role only has `select` on `public_*` views; every write goes through server actions guarded by `requireAdminMutation()`.

Migration 009 grants the service role `select, insert, update, delete` on the 27 application tables and registers default privileges for the roles that create schema objects, so tables added by later migrations stay reachable by the admin client. It grants nothing to `anon` or `authenticated`, no access to the `public_*` views, and no function privileges; the public views stay read-only through the anon key. Default privileges only apply to objects created by the role they name, so the migration declares them for the migration runner role and, when they exist, `postgres` and `supabase_admin`.

Storage buckets:

- `portfolio-public` — public images and PDFs; publicly readable objects only
- `portfolio-private` — private uploads; readable only by the owner through the service role

## Admin bootstrap

1. Create a user in Supabase Auth (email + password) and confirm the email address.
2. Set `ADMIN_OWNER_EMAIL` to exactly that address and `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` in the environment.
3. Sign in at `/admin/login`. The owner row in `admin_users` is created on the first successful login.
4. Every admin mutation is re-checked server-side; the proxy only redirects unauthenticated requests, it is not an access-control mechanism.

## Deployment

Docker (recommended for a self-hosted VPS):

```bash
docker compose up -d --build
```

The image uses the Next.js standalone output, runs as a non-root user, and exposes `/api/health` for container health checks. Terminate TLS in a reverse proxy (Caddy, nginx, or Traefik) in front of port 3000.

Managed hosting: deploy to any Node-compatible platform. The build command is `npm run build`, the start command is `npm run start`, and the same environment variables are required. Set `NEXT_PUBLIC_SITE_URL` to the production origin so canonical URLs, sitemap entries, and the RSS feed are correct.

### Netlify

The repository builds on Netlify with the official Next.js runtime. `netlify.toml` sets the build command and Node 22; the Netlify build plugin reads the Next.js configuration directly, so no publish directory and no pinned adapter version are needed. The `output: "standalone"` setting in `next.config.ts` is supported by the Netlify plugin and is also what the Docker image uses.

Configure the environment variables under **Site configuration → Environment variables**:

| Variable | Scope | Contains secret values |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Builds and functions | No |
| `NEXT_PUBLIC_SUPABASE_URL` | Builds and functions | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Builds and functions | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Functions | Yes |
| `ADMIN_OWNER_EMAIL` | Functions | No |
| `SUPABASE_STORAGE_PUBLIC_BUCKET` | Functions | No |
| `SUPABASE_STORAGE_PRIVATE_BUCKET` | Functions | No |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Builds and functions | No |
| `TURNSTILE_SECRET_KEY` | Functions | Yes |
| `RESEND_API_KEY` | Functions | Yes |
| `EMAIL_FROM` | Functions | No |
| `CONTACT_NOTIFICATION_EMAIL` | Functions | No |
| `CONTACT_RATE_LIMIT_SALT` | Functions | Yes |
| `NEXT_PUBLIC_ANALYTICS_SRC` | Builds and functions | No |
| `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Builds and functions | No |
| `SERVERLESS_UPLOAD_MAX_BYTES` | Functions | No |

Secret classification rules:

- Mark only real credentials as **Contains secret values**: `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, and `CONTACT_RATE_LIMIT_SALT`.
- Do **not** mark the storage bucket names or the anon key as secret. Their values are embedded in the build output on purpose (the anon key is public and the bucket names are resource identifiers), and Netlify fails the build with `Secret env var "…" value detected` when a secret-marked value is found in the repository or build output.
- Netlify fixes the secret flag when a variable is created, and the flag cannot be changed afterwards. If the build reports a secret detection for a variable that must stay plain, **delete the variable and create it again with *Contains secret values* unchecked**. Do not disable the secret scan.
- If smart detection flags the anon key, exclude that single key from smart detection; the value is public by design.

Uploads on Netlify: functions buffer request bodies and Netlify caps them, so set `SERVERLESS_UPLOAD_MAX_BYTES=4194304` for a conservative 4 MB ceiling. This is an application-side guard only — the platform limit remains authoritative, and a rejected request surfaces as a request error rather than a validation message. The proper long-term solution is direct browser-to-Supabase signed uploads, where the browser uploads to Storage and only the signed URL passes through the function.

Contact rate limiting on serverless: the limiter keeps counters in instance memory, so the effective limit is per instance. Set `CONTACT_RATE_LIMIT_SALT` to a stable secret so abuse keys are comparable across instances; when it is missing, a random per-process salt is used and the contact form keeps working unchanged.

Post-deploy checks:

```bash
curl -i https://your-domain.example/api/health
curl -I https://your-domain.example/admin
```

`/api/health` returns `200` with `{"status":"ok"}` when Supabase is reachable, and `503` with `"degraded"` otherwise.

## Backups and restore

Database backups are managed by the database provider (Supabase point-in-time recovery on paid plans, or scheduled `pg_dump` on self-hosted PostgreSQL). A minimal scheduled dump:

```bash
pg_dump "$DATABASE_URL" --format=custom --file "backup-$(date +%F).dump"
```

Restore into a clean database:

```bash
createdb portfolio_restore
pg_restore --dbname portfolio_restore --clean --if-exists "backup-2026-01-01.dump"
```

Storage objects live in Supabase Storage; mirror the buckets with the Storage API or `supabase storage` tooling and keep bucket copies in the same retention window as the database dumps. Restore practice:

1. Restore the database dump into a staging project.
2. Copy storage objects back into the staging buckets.
3. Re-run every migration in order to confirm the schema is current.
4. Verify `/`, `/work`, `/resume`, and `/api/health` in staging before promoting to production.

## Content workflow

1. Edit records in `/admin/<module>`; unpublished changes stay drafts.
2. Use **Save as draft** or the publish control to change publication state.
3. Published records appear on the public site immediately — public queries read `public_*` views and the public layout is dynamically rendered.
4. Use the **Preview** button for authenticated draft previews; draft pages are `noindex` and never public.
5. Use **Mark reviewed** on published records to track owner sign-off. The dashboard shows how many published records are still awaiting review.

## Testing

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Tests cover publication visibility, contact validation, upload validation, current-résumé selection, terminal command safety, note parsing, localization helpers, portfolio export, logging redaction, and health payload construction.

`src/tests/database-migrations.test.ts` runs the full migration chain against an embedded Postgres (PGlite) with Supabase-compatible `auth` and `storage` shims. It verifies that every migration applies cleanly, that RLS is enabled on content tables, that both storage buckets are created with the expected visibility, that drafts never appear in `public_*` views, that anonymous reads of base tables are blocked, that the service role can read and write all 27 application tables, that the public role keeps view-only access, and that tables created after migration 009 inherit the service role privileges. This runs locally with no Docker or Supabase project.

`src/tests/accessibility.test.tsx` renders the public header, footer, work archive, terminal, contact form, note body, and 404 page, then runs axe-core against the rendered markup. `src/tests/presentation.test.ts` checks the reduced-motion stylesheet, the narrow-viewport overflow guards, focus visibility, minimum touch-target sizes, and the skip link and labelled navigation landmarks.

## Security headers

`next.config.ts` applies a strict Content Security Policy plus `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` in production. The CSP allows Supabase storage images and realtime, the Cloudflare Turnstile challenge frame, and the analytics origin when `NEXT_PUBLIC_ANALYTICS_SRC` is set. `/admin/*` additionally sends `X-Robots-Tag: noindex, nofollow`, and `X-Powered-By` is disabled.

## Release checklist

1. `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` all pass.
2. Migrations 001–009 are applied to the target database, in order.
3. `NEXT_PUBLIC_SITE_URL` matches the production origin.
4. Storage buckets exist with the expected visibility and policies.
5. `ADMIN_OWNER_EMAIL` is set to the owner account, and a non-owner cannot reach `/admin`.
6. `/api/health` returns `200` with `{"status":"ok"}`.
7. Contact form delivery works (Turnstile and Resend keys set, or the form degrades safely).
8. Published content is reviewed in the admin dashboard and marked reviewed.
9. Security headers and the social preview image are present on the live origin.
10. On Netlify, every environment variable has the correct scope and secret classification, and the bucket variables are plain values.
11. On serverless hosting, `SERVERLESS_UPLOAD_MAX_BYTES` is set to a conservative value, or left unset on platforms without a request-body limit.
12. A database dump and a storage mirror exist for the current release.
