# Seven Procure

Procurement operations platform — RFQ projects, reverse/forward auctions, commercial analysis, vendor/buyer directories, and settings. Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, PostgreSQL, and Prisma. Real authentication, real persistence, real file storage — no mock data at runtime.

## Getting started

### 1. Database

You need a PostgreSQL server reachable from this app. Two options:

**Docker** (if available):
```bash
docker compose up -d
```
This starts Postgres on `localhost:5433`.

**Native install** (if Docker isn't available, e.g. this machine): install PostgreSQL directly and create a database/role matching `DATABASE_URL` below.

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
- `DATABASE_URL` — must point at your Postgres instance. Adjust the port to match whichever option you used above (`5433` for the bundled `docker-compose.yml`, or your native install's port).
- `AUTH_SECRET` — generate one with `openssl rand -base64 32`. Required in production; a `.env.local` without it will fail to sign sessions.
- `UPLOAD_DIR` — where project attachments are stored on disk. Defaults to `./uploads`.
- `SMTP_*` — optional. If `SMTP_HOST` is left blank, user-invite emails are logged to the server console instead of sent — fine for local development.

**Note for Prisma CLI**: the `prisma` CLI reads a plain `.env` file, not `.env.local` (that's a Next.js-only convention). Keep both in sync, or just copy the same values into a `.env` file too.

### 3. Install, migrate, seed

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3100](http://localhost:3100).

### Demo credentials

| Email | Password | Role |
| --- | --- | --- |
| `simranjeet@sevenprocure.com` | `sevenprocure` | Manager |
| `anand.mishra@sevenprocure.com` | `sevenprocure123` | Team Member |
| `anshika.lakhani@sevenprocure.com` | `sevenprocure123` | Team Member |
| `khushboo.sharma@sevenprocure.com` | `sevenprocure123` | Team Member |
| `nitin.bansal@sevenprocure.com` | `sevenprocure123` | Team Member |

Sessions are real httpOnly-cookie JWTs — they survive page refreshes and server restarts, unlike the app's original mock-data prototype.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server on port 3100 |
| `npm run build` | Production build (do not run this while `npm run dev` is also active against the same `.next` directory — the two conflict and corrupt the dev server's cache; stop `dev` first, or build in a separate checkout) |
| `npm run start` | Serve the production build on port 3100 |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Regenerate the Prisma client after schema changes |
| `npm run db:migrate` | Create/apply a dev migration |
| `npm run db:migrate:deploy` | Apply pending migrations without prompting (production) |
| `npm run db:seed` | Re-seed demo data (safe to re-run; `prisma migrate reset` wipes and reseeds in one step) |
| `npm run db:studio` | Open Prisma Studio to browse the database |

## Architecture

- **Database**: PostgreSQL via Prisma (`prisma/schema.prisma`). Every domain the UI shows — projects, clients, contacts (vendors/buyers), comments, materials, commercial bids, attachments, users, auction strategies, settings lists, notification/email rules, notifications, and the audit log — is a real table, not seeded mock state.
- **Auth**: hand-rolled JWT session in an httpOnly cookie (`src/lib/auth/`), enforced by `src/middleware.ts` for every page and API route except `/login`, `/accept-invite`, and `/api/auth/*`. Passwords are bcrypt-hashed.
- **User invites**: creating a user (Settings → Users → Invite User) generates a random token and emails an accept-invite link via `src/lib/mail/sendMail.ts`. Without `SMTP_HOST` configured, the link is printed to the server console instead.
- **API**: Next.js Route Handlers under `src/app/api/**`, one resource per route, using Zod for request validation and a shared `logAction()` helper (`src/lib/api/audit.ts`) that writes every mutation to the audit log with the real signed-in user.
- **Frontend data**: TanStack Query (`src/hooks/use*.ts`) is the source of truth for all server data. The one remaining Zustand store, `src/store/ui.store.ts`, holds only pure client-side state (nav collapse, draft filters, bulk-select checkboxes) — nothing server-backed lives in Zustand anymore.
- **Attachments**: real files, written to `UPLOAD_DIR` on disk and streamed back on download (`src/app/api/projects/[id]/attachments/`). This assumes a single long-lived server process with a persistent disk — see the Scaling note below before deploying behind multiple instances or on a platform with an ephemeral filesystem (e.g. most serverless hosts).
- **Pagination**: Projects and Vendor Data Base pages page server-side (25/page); other list views (dashboard, reports, search, CSV export) currently fetch up to 200 rows per request, which comfortably covers a company at this scale but would need dedicated aggregate endpoints if the record count grows into the thousands.

## Deployment

### Docker

```bash
docker build -t seven-procure -f Dockerfile .
docker run -p 3100:3100 --env-file .env seven-procure
```

The image uses Next's `output: 'standalone'` build (see `next.config.mjs`), runs as a non-root user, and exposes `GET /api/health` for container health checks / load balancer probes. Run `npx prisma migrate deploy` against your production database before (or as part of) the container's first start — the image does not run migrations automatically.

### Any Node host (a VM, Render, Fly, etc.)

```bash
npm run build
npx prisma migrate deploy
npm run start
```

Needs: a reachable Postgres instance, a writable, persistent path for `UPLOAD_DIR`, and the env vars in `.env.example` set for real (especially `AUTH_SECRET`, `DATABASE_URL`, `APP_URL`, and `SMTP_*` if you want real invite emails instead of console-logged links).

### Scaling beyond one server

The local-disk attachment store and the 10-connection `DATABASE_URL` pool are both sized for a single long-lived Node process — the right fit for an internal tool at this scale. If you outgrow one server (multiple app instances behind a load balancer, or a platform with an ephemeral filesystem), attachments need to move to shared object storage (S3-compatible) instead of local disk, and the Postgres connection pool should go through PgBouncer or a managed pooler rather than each instance holding its own direct pool.
