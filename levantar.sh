#!/usr/bin/env bash
#
# Levanta el sitio local (Campos del Uruguay) y deja el panel de
# administración listo para cargar publicaciones.
#
# Uso:
#   ./levantar.sh            # build + servidor de producción en :3100
#   ./levantar.sh --dev      # modo desarrollo (recarga automática de código)
#   ./levantar.sh --no-build # usa el build existente (más rápido)
#
# Datos: si hay DATABASE_URL (en `.env` o en el entorno) aplica migraciones y
# levanta el contenedor Postgres local solo si la base no responde todavía.
# Si la base ya está corriendo (Docker, Postgres embebido o gestionado), la usa
# directamente. Sin DATABASE_URL, todo vive en memoria del proceso y se
# reinicia cuando lo apagás. La contraseña del panel está en `.env` (variable
# ADMIN_PASSWORD).

set -euo pipefail

PORT="${PORT:-3100}"
LOG="${TMPDIR:-/tmp}/campos-server.log"
MIGRATE_LOG="${TMPDIR:-/tmp}/remates-db-migrate.log"
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR"

port_pid() {
  ss -ltnp 2>/dev/null \
    | grep -E "[:.]$PORT[[:space:]]" \
    | grep -o 'pid=[0-9]*' \
    | head -1 \
    | cut -d= -f2 || true
}

active_pid="$(port_pid)"

stop_existing() {
  if [ -n "$active_pid" ]; then
    owner="$(ps -o user= -p "$active_pid" 2>/dev/null || echo "")"
    if [ "$owner" = "$(id -un)" ]; then
      printf 'Deteniendo el servidor anterior (PID %s) en el puerto %s...\n' "$active_pid" "$PORT"
      kill "$active_pid" 2>/dev/null || true
      sleep 2
    else
      printf 'El puerto %s está ocupado por un proceso ajeno (PID %s). Usá PORT=3101 ./levantar.sh.\n' "$PORT" "$active_pid" >&2
      exit 1
    fi
  fi
}

has_database() {
  if [ -n "${DATABASE_URL:-}" ]; then return 0; fi
  grep -qE '^[[:space:]]*DATABASE_URL=.+' .env 2>/dev/null
}

database_url_value() {
  if [ -n "${DATABASE_URL:-}" ]; then
    printf '%s' "$DATABASE_URL"
  else
    grep -E '^[[:space:]]*DATABASE_URL=' .env 2>/dev/null | head -1 | cut -d= -f2-
  fi
}

database_is_local() {
  database_url_value | grep -qE '@(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?/'
}

start_docker_db() {
  local compose_cmd=""
  if command -v docker-compose >/dev/null 2>&1; then
    compose_cmd="docker-compose"
  elif command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    compose_cmd="docker compose"
  else
    return 1
  fi

  printf 'Levantando la base Postgres (%s)...\n' "$compose_cmd"
  $compose_cmd up -d >/dev/null 2>&1 || return 1

  local health="starting"
  for _ in $(seq 1 30); do
    health="$(docker inspect -f '{{.State.Health.Status}}' remates-postgres 2>/dev/null || echo starting)"
    if [ "$health" = "healthy" ]; then break; fi
    sleep 1
  done
  if [ "$health" != "healthy" ]; then
    printf '  La base no quedó sana (estado: %s). Revisá "docker logs remates-postgres"\n' "$health" >&2
    return 1
  fi
}

case "${1:-}" in
  --dev)
    stop_existing
    printf 'Iniciando en MODO DESARROLLO en http://localhost:%s ...\n' "$PORT"
    exec npm run dev -- -p "$PORT"
    ;;
  --no-build)
    stop_existing
    ;;
  *)
    stop_existing
    printf 'Compilando el proyecto...\n'
    npm run build
    ;;
esac

if [ -n "${1:-}" ] && [ "$1" != "--no-build" ] && [ "$1" != "--dev" ]; then
  printf 'Argumento desconocido: %s\n' "$1" >&2
  exit 1
fi

# Base de datos: aplica migraciones; si es local y no responde, intenta Docker.
if has_database; then
  printf 'Aplicando migraciones...\n'
  if ! npm run db:migrate >"$MIGRATE_LOG" 2>&1; then
    if database_is_local && start_docker_db; then
      if ! npm run db:migrate >"$MIGRATE_LOG" 2>&1; then
        cat "$MIGRATE_LOG" >&2
        printf '  No se pudieron aplicar las migraciones. Revisá el log de arriba.\n' >&2
        exit 1
      fi
    else
      cat "$MIGRATE_LOG" >&2
      if database_is_local; then
        printf '  La base local no responde y no se pudo levantar con Docker.\n' >&2
      else
        printf '  No se pudo conectar a la base configurada en DATABASE_URL.\n' >&2
      fi
      exit 1
    fi
  fi
  printf '  Base lista.\n'
fi

printf 'Arrancando servidor en http://localhost:%s (log: %s)\n' "$PORT" "$LOG"
setsid nohup npm start -- -p "$PORT" >"$LOG" 2>&1 < /dev/null &

for _ in $(seq 1 30); do
  if curl -s -o /dev/null "http://localhost:$PORT/"; then
    break
  fi
  sleep 1
done

if ! curl -s -o /dev/null "http://localhost:$PORT/"; then
  printf 'El servidor no respondió. Revisá el log: %s\n' "$LOG" >&2
  exit 1
fi

admin_password="$(grep -E '^ADMIN_PASSWORD=' .env 2>/dev/null | head -1 | cut -d= -f2-)"

printf '\n==============================================================\n'
printf '  Sitio:         http://localhost:%s\n' "$PORT"
printf '  Panel admin:   http://localhost:%s/admin\n' "$PORT"
if [ -n "$admin_password" ]; then
  printf '  Contraseña:    (definida en ADMIN_PASSWORD; no se muestra en pantalla)\n'
else
  printf '  Contraseña:    (definila como ADMIN_PASSWORD en tu archivo .env)\n'
fi
if has_database; then
  printf '  Datos:         Postgres (npm run db:status)\n'
else
  printf '  Datos:         memoria del proceso (no persisten)\n'
fi
printf '  Apagar:        kill %s\n' "$(port_pid)"
printf '==============================================================\n'
printf '\nPublicaste algo desde el panel? Se crea como borrador; desde la\n'
printf 'lista tocá "Publicar" para que aparezca en el sitio.\n'
