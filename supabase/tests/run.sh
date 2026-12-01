#!/usr/bin/env bash
# Testa as migrações num PostgreSQL descartável (Docker), com simulação do Supabase Auth.
# Uso: npm run test:db
set -euo pipefail
cd "$(dirname "$0")/.."

CONTAINER=lynus-db-test
docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
docker run -d --name "$CONTAINER" -e POSTGRES_PASSWORD=test postgres:17-alpine >/dev/null
trap 'docker rm -f "$CONTAINER" >/dev/null 2>&1 || true' EXIT

until docker exec "$CONTAINER" pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
sleep 1

run_sql() {
  docker exec -i "$CONTAINER" psql -U postgres -d postgres -v ON_ERROR_STOP=1 -q -t -o /dev/null "$@"
}

echo "→ stub do Supabase"
run_sql < tests/00_supabase_stub.sql
for f in migrations/*.sql; do
  echo "→ $f"
  run_sql < "$f"
done
echo "→ testes"
for f in tests/[1-9]*.sql; do
  echo "→ $f"
  run_sql < "$f" 2>&1 | sed 's/^psql:[^ ]* NOTICE:  /  /'
done
