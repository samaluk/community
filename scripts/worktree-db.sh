#!/usr/bin/env bash
set -euo pipefail

# Only inject URLs into local scripts that respect process.env. In particular,
# seed:dev-from-prod reads its reset target directly from .env.local.
if [[ -n "${CI:-}${VERCEL:-}" || "${NODE_ENV:-}" == production ]]; then
  echo "The worktree database task is for local development only." >&2
  exit 1
fi
case "${1:-}" in
  ''|dev|migrate|migrate:test|test:int|build) ;;
  *) echo "Expected dev, migrate, migrate:test, test:int or build." >&2; exit 1 ;;
esac

database=community
if [[ "$(git rev-parse --absolute-git-dir)" != "$(git rev-parse --path-format=absolute --git-common-dir)" ]]; then
  # The checkout path survives branch changes and distinguishes equal basenames.
  id=$(git rev-parse --show-toplevel | git hash-object --stdin)
  database+="_${id:0:16}"
fi

# Never provision an unrelated server (including Compose) occupying this port.
container=$(docker ps -q --filter volume=community-mise-pg19)
if [[ -z "$container" || "$(docker port "$container" 5432)" != "127.0.0.1:5419" ]]; then
  echo "Expected the mise Postgres container on 127.0.0.1:5419. Run mise -E postgres run db." >&2
  exit 1
fi

for name in "$database" "${database}_test"; do
  docker exec -i -u postgres "$container" psql -Xq -U postgres -v ON_ERROR_STOP=1 -v db="$name" <<'SQL'
SELECT pg_advisory_lock(hashtext(:'db')) \g /dev/null
SELECT format('CREATE DATABASE %I', :'db')
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = :'db') \gexec
\connect :db
SELECT pg_advisory_lock(hashtext(:'db')) \g /dev/null
CREATE EXTENSION IF NOT EXISTS postgis;
SQL
done

# Remember the choice for hk in this checkout only. Never persist credentials.
marker=$(git rev-parse --git-path community-mise-postgres)
touch "$marker"
echo "Prepared $database and ${database}_test"
if [[ -n "${1:-}" ]]; then
  export POSTGRES_URL="postgres://postgres:community-mise@127.0.0.1:5419/$database"
  export TEST_POSTGRES_URL="${POSTGRES_URL}_test"
  exec pnpm --dir apps/web run "$1"
fi
