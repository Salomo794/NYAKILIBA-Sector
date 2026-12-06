#!/bin/sh
# Container startup for the Nyakiliba Sector site.
#
# 1. Fills in safe defaults for configuration that was not supplied by the host
#    (session secret, public site URL, storage driver).
# 2. Makes sure a PostgreSQL database is reachable. When DATABASE_URL is not
#    configured, the PostgreSQL server bundled in the image is started locally so
#    the site is fully functional without any external service.
# 3. Applies Prisma migrations and seeds the first-run content once.
# 4. Hands over to `next start`.
set -eu

log() { printf '[startup] %s\n' "$*"; }

PORT="${PORT:-3000}"
export PORT

# --- Session secret ---------------------------------------------------------
if [ -z "${AUTH_SECRET:-}" ]; then
  AUTH_SECRET="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(48).toString("hex"))')"
  export AUTH_SECRET
  log "AUTH_SECRET was not provided; generated an ephemeral secret. Add AUTH_SECRET in Settings to keep sessions valid after restarts."
fi

# --- Public site URL --------------------------------------------------------
# Deliberately left unset when the host does not provide it: src/lib/base-url.ts
# then derives the public origin from the request (x-forwarded-host), so
# canonical links, Open Graph URLs, the sitemap and emailed links always follow
# whatever domain actually serves the site. Set NEXT_PUBLIC_SITE_URL in Settings
# to pin a single origin, e.g. https://nyakiliba.com with a custom domain.
if [ -n "${NEXT_PUBLIC_SITE_URL:-}" ]; then
  NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL%/}"
  export NEXT_PUBLIC_SITE_URL
  log "Public site URL pinned to ${NEXT_PUBLIC_SITE_URL}"
else
  log "NEXT_PUBLIC_SITE_URL not set; canonical URLs follow the request host"
fi

# --- Local upload storage ---------------------------------------------------
STORAGE_DRIVER="${STORAGE_DRIVER:-local}"
export STORAGE_DRIVER
if [ "${STORAGE_DRIVER}" = "local" ]; then
  mkdir -p /app/public/uploads
fi

PRISMA="/app/node_modules/.bin/prisma"

# --- Embedded PostgreSQL (used only when DATABASE_URL is absent) ------------
find_pg_bin() {
  for dir in /usr/libexec/postgresql* /usr/lib/postgresql/*/bin /usr/local/pgsql/bin /usr/bin; do
    if [ -x "$dir/$1" ]; then
      printf '%s' "$dir/$1"
      return 0
    fi
  done
  command -v "$1" 2>/dev/null
}

start_embedded_postgres() {
  PGDATA="${PGDATA:-/app/.pgdata}"
  export PGDATA

  if [ ! -s "${PGDATA}/PG_VERSION" ]; then
    log "Initialising the bundled PostgreSQL cluster in ${PGDATA}"
    mkdir -p "${PGDATA}"
    "$(find_pg_bin initdb)" -D "${PGDATA}" -U nyakiliba --auth=trust --encoding=UTF8 --locale=C >/dev/null
  fi

  if ! "$(find_pg_bin pg_ctl)" -D "${PGDATA}" status >/dev/null 2>&1; then
    log "Starting the bundled PostgreSQL server on 127.0.0.1:5432"
    "$(find_pg_bin pg_ctl)" -D "${PGDATA}" \
      -l "${PGDATA}/postgres.log" \
      -o "-c listen_addresses=127.0.0.1 -c port=5432 -c unix_socket_directories=/tmp -c shared_buffers=64MB -c max_connections=20" \
      -w -t 60 start >/dev/null
  fi

  if [ "$("$(find_pg_bin psql)" -h 127.0.0.1 -p 5432 -U nyakiliba -d postgres -tAc \
    "SELECT 1 FROM pg_database WHERE datname='nyakiliba'")" != "1" ]; then
    "$(find_pg_bin createdb)" -h 127.0.0.1 -p 5432 -U nyakiliba nyakiliba
  fi
}

if [ -z "${DATABASE_URL:-}" ]; then
  log "DATABASE_URL is not set; using the PostgreSQL instance bundled in this container."
  if start_embedded_postgres; then
    DATABASE_URL="postgresql://nyakiliba:nyakiliba@127.0.0.1:5432/nyakiliba?schema=public&connection_limit=5&connect_timeout=15"
    export DATABASE_URL
  else
    log "WARNING: the bundled PostgreSQL instance could not start; the site will serve its static fallback content."
  fi
else
  log "Using the configured external DATABASE_URL."
fi

# --- Schema migrations (retried, non-fatal: public pages degrade gracefully) -
if [ -n "${DATABASE_URL:-}" ]; then
  attempt=1
  while [ "${attempt}" -le 5 ]; do
    if "${PRISMA}" migrate deploy; then
      log "Database schema is up to date."
      break
    fi
    if [ "${attempt}" -eq 5 ]; then
      log "WARNING: prisma migrate deploy failed 5 times. Starting anyway; public pages fall back to static content until the database is reachable."
      break
    fi
    log "prisma migrate deploy failed (attempt ${attempt}); retrying in 5s"
    attempt=$((attempt + 1))
    sleep 5
  done
fi

# --- First-run content ------------------------------------------------------
# `prisma db seed` resolves its command through PATH, which does not contain
# node_modules/.bin in this container (it failed with "spawn tsx ENOENT" and left
# the site without an admin account). Call the TypeScript runner directly.
run_seed() {
  if [ -x /app/node_modules/.bin/tsx ]; then
    /app/node_modules/.bin/tsx /app/prisma/seed.ts
  elif command -v tsx >/dev/null 2>&1; then
    tsx /app/prisma/seed.ts
  else
    # Node 22.6+ strips TypeScript types without an extra runner.
    node --experimental-strip-types /app/prisma/seed.ts
  fi
}

seed_if_needed() {
  count="$(node -e '
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    prisma.user
      .count()
      .then((value) => process.stdout.write(String(value)))
      .catch(() => process.stdout.write("unavailable"))
      .finally(() => prisma.$disconnect());
  ' 2>/dev/null || printf 'unavailable')"

  case "${count}" in
    0)
      log "Empty database detected; loading the first-run content."
      if ! run_seed; then
        log "WARNING: seeding failed; the site will start with empty content lists."
      fi
      ;;
    unavailable)
      log "Could not inspect the database; skipping the first-run seed."
      ;;
    *)
      log "Database already holds ${count} user account(s); skipping the seed."
      ;;
  esac
}

seed_if_needed

if [ -z "${DATABASE_URL:-}" ]; then
  log "No database available; skipping the first-run content seed."
fi

# --- Administrator ----------------------------------------------------------
# No administrator is ever seeded from a file: the account is created from the
# hosting environment variables ADMIN_EMAIL / ADMIN_NAME / ADMIN_PASSWORD, so the
# password never enters the repository, the seed or the logs. An existing account
# is left untouched, so a password the owner changed is never overwritten.
remove_legacy_default_admin() {
  node -e '
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    prisma.user
      .deleteMany({ where: { email: "admin@nyakiliba.example" } })
      .then((result) => {
        if (result.count > 0) console.log("[startup] Removed the legacy default admin account.");
      })
      .catch(() => console.log("[startup] The legacy default admin account could not be removed automatically."))
      .finally(() => prisma.$disconnect());
  ' 2>/dev/null || true
}

bootstrap_admin() {
  if [ -z "${ADMIN_EMAIL:-}" ] || [ -z "${ADMIN_PASSWORD:-}" ]; then
    log "No ADMIN_EMAIL/ADMIN_PASSWORD configured; skipping admin bootstrap (use npm run create-admin or set them in Settings)."
    return 0
  fi
  export ADMIN_EMAIL ADMIN_PASSWORD
  ADMIN_NAME="${ADMIN_NAME:-Sector Administrator}"
  export ADMIN_NAME
  # Never reset an existing account: the owner's changed password must survive restarts.
  export ADMIN_ONLY_IF_MISSING=1
  if [ -x /app/node_modules/.bin/tsx ]; then
    /app/node_modules/.bin/tsx /app/scripts/create-admin.ts || log "WARNING: admin bootstrap failed; check that ADMIN_PASSWORD has at least 10 characters with letters and numbers."
  elif command -v tsx >/dev/null 2>&1; then
    tsx /app/scripts/create-admin.ts || log "WARNING: admin bootstrap failed; check ADMIN_PASSWORD strength."
  else
    node --experimental-strip-types /app/scripts/create-admin.ts || log "WARNING: admin bootstrap failed; check ADMIN_PASSWORD strength."
  fi
}

if [ -n "${DATABASE_URL:-}" ]; then
  remove_legacy_default_admin
  bootstrap_admin
fi

log "Starting the web server on 0.0.0.0:${PORT}"
exec npm start
