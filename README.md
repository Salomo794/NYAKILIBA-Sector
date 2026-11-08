# Nyakiliba Sector Website

Official full-stack website for **Nyakiliba Sector** (Umurenge wa Nyakiliba), Rwanda — _“our better choice”_.

The site includes a public multilingual website, resident accounts, online service requests with tracking, contact messages, and a secure staff/admin dashboard for managing all content.

## Features

- Public pages: home, about, leadership, services, news, events, gallery, contact, search.
- Trilingual UI: Kinyarwanda (default), English, French. `/` redirects to `/rw`.
- Resident accounts: register, login, password reset, account dashboard.
- Service requests: submit online, receive a tracking code, check status without an account.
- Contact form with spam protection and admin inbox.
- Admin dashboard: news, events, gallery, leaders, services, emergency contacts, messages, service requests, users, site settings.
- Role-based access: `ADMIN`, `STAFF` (news/events/gallery), `RESIDENT`.
- Security: signed HttpOnly session JWT, CSRF tokens, password hashing (bcrypt), in-memory rate limiting, honeypot fields, CSP and security headers.
- Uploads processed with `sharp` (WebP, max ~300 KB); local or S3-compatible storage.
- SEO: localized metadata, sitemap, robots, web manifest, Open Graph/Twitter cards.
- Unit tests with Vitest.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 3 · Prisma 6 · PostgreSQL · Zod · jose · bcryptjs · sharp · nodemailer · AWS S3 SDK · Vitest.

## Requirements

- Node.js 20.9 or newer
- PostgreSQL 14 or newer
- npm

## Local setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set at least:

```env
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/nyakiliba?schema=public"
AUTH_SECRET="<at-least-32-random-characters>"
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Create the database schema and seed placeholder content:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

Open <http://localhost:3000>. The first visit sets a CSRF cookie and redirects to `/rw`.

### Default admin account

The seed script creates:

- Email: `admin@nyakiliba.example`
- Password: `ChangeMe-1234!`

**Change this password immediately after the first login.** You can override the seed values with `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and `SEED_ADMIN_NAME`. To create another admin later: `npm run create-admin`.

## Useful scripts

| Command                           | Purpose                                         |
| --------------------------------- | ----------------------------------------------- |
| `npm run dev`                     | Start development server                        |
| `npm run build`                   | Generate Prisma client and build for production |
| `npm start`                       | Run the production build                        |
| `npm run lint`                    | ESLint                                          |
| `npm run typecheck`               | TypeScript without emitting                     |
| `npm test`                        | Run unit tests                                  |
| `npm run format` / `format:check` | Prettier                                        |
| `npm run db:migrate`              | Create/apply migrations in development          |
| `npm run db:deploy`               | Apply migrations in production                  |
| `npm run db:seed`                 | Seed placeholder content and the admin user     |
| `npm run db:studio`               | Open Prisma Studio                              |
| `npm run create-admin`            | Create/promote an admin account                 |

## Email and uploads

- If SMTP variables are empty, outgoing email (password reset, request status updates) is printed to the server log instead of being sent.
- `STORAGE_DRIVER=local` writes to `public/uploads` (fine for development). On serverless platforms such as Vercel the filesystem is ephemeral, so use `STORAGE_DRIVER=s3` with an S3-compatible bucket (AWS S3, Cloudflare R2, MinIO, Supabase Storage).

## Production deployment notes

1. Provision PostgreSQL and set all environment variables on the host.
2. Run `npm run db:deploy` and then `npm run db:seed` once.
3. Run `npm run build` and start with `npm start`, or deploy to a Node-capable host.
4. Serve the site over HTTPS. Session and CSRF cookies are marked `Secure` in production.
5. Point `NEXT_PUBLIC_SITE_URL` at the public HTTPS origin.
6. Change the seeded admin password and replace all placeholder content.

## Content that must be replaced with verified real information

The repository intentionally contains no invented sector facts. Search for `[Placeholder` / `Placeholder` in the admin dashboard and replace:

- Sector contact email, phone number, physical address, office hours, and Google Maps location.
- Official figures: population, number of cells, number of villages, last-updated date.
- Names, titles, photos, and biographies of sector leaders.
- Service descriptions, requirements, fees, processing times, and downloadable forms.
- Emergency contact numbers and any other important phone numbers.
- Real news articles, events, and gallery photos (the supplied office photo is included).
- Social media links, if any.

All placeholder news, events, services, leaders, and emergency numbers are seeded with obvious `[Placeholder]` text so they are easy to find and replace.

## Project structure

```
prisma/                 Prisma schema, migration, seed script
src/app/[locale]/       Public pages, auth pages, account, admin dashboard
src/actions/            Server actions (public, auth, admin)
src/components/         Site, form, and admin UI components
src/i18n/               Locale config, dictionaries, rw/en/fr messages
src/lib/                Auth, database, validation, storage, email, SEO, utilities
src/middleware.ts       Locale routing, CSRF cookie, admin route protection
tests/                  Vitest unit tests
public/images/          Supplied sector office photo
public/uploads/         Local upload destination (development)
```

## License

Private project for Nyakiliba Sector. All rights reserved.
