# AGENTS.md — Guía para el agente de IA del servidor

Este archivo está pensado para el agente que despliega o actualiza la app en
producción. El objetivo es que puedas llevarla a un servidor desde cero o
actualizar una release existente sin romper datos ni filtrar secretos.

## Contexto del proyecto

- **Repo:** `Gakuus/remates` (rama `main`).
- **App:** Next.js 16 + React 19 + TypeScript + Tailwind 4, arquitectura
  hexagonal (`src/domain`, `src/application`, `src/adapters`,
  `src/infrastructure`, `src/platform`, `src/ui`, `src/app`).
- **Persistencia:** Postgres vía `pg` (sin ORM), migraciones SQL en
  `db/migrations/`. Sin `DATABASE_URL` corre en modo demo en memoria.
- **Imágenes:** disco local, en `.uploads` o en `UPLOADS_DIR` (usar volumen
  persistente en producción; `/uploads/...` las sirve una route handler).
- **Panel:** `/admin` (login `/admin/login`) y editor visual del sitio
  `/admin/diseno`. La contraseña es `ADMIN_PASSWORD` (solo servidor).
- **Health check:** `GET /api/health` → `200` con `{ ok: true, db: "ok" }` o
  `503` si falla la base/migraciones.

## Antes de tocar nada

Leer, en este orden:

1. [`docs/DEPLOY.md`](./docs/DEPLOY.md) — runbook completo de deploy en VPS,
   variables de entorno, systemd/nginx, backups, verificación y rollback.
2. [`README.md`](./README.md) — stack, scripts y puesta en marcha.
3. [`docs/SEGURIDAD.md`](./docs/SEGURIDAD.md) — auth, rate limit, uploads, CSP.
4. [`docs/ARQUITECTURA.md`](./docs/ARQUITECTURA.md) — capas y reglas de
   dependencia antes de modificar código.

`docs/PLAN.md` es el documento histórico de planificación; puede mencionar
Supabase o el estado previo. Las fuentes operativas son las anteriores.

## Reglas de oro

- **Nunca** commitear, imprimir ni pegar en logs `.env` ni secretos
  (`DATABASE_URL`, `ADMIN_PASSWORD`). Verificar `git status` antes de commitear.
- **Nunca** ejecutar `npm run db:reset` en producción: vacía tablas de
  contenido.
- **Nunca** borrar ni mover `.uploads` / `UPLOADS_DIR`: contiene las fotos
  subidas desde el panel. Tener backup antes de actualizar.
- **Nunca** exponer el puerto de Node (`3100`) directo a internet; va detrás
  del reverse proxy con TLS que sobrescribe `X-Real-IP`/`X-Forwarded-For` y
  `Host`/`X-Forwarded-Proto` (ver `docs/DEPLOY.md` §4).
- En producción `NEXT_PUBLIC_SITE_URL` debe ser `https://<dominio real>` (no
  localhost) y `ADMIN_PASSWORD` propia de 12+ caracteres. `npm run preflight`
  lo valida y **debe pasar** antes de reiniciar el servicio.
- `npm run verify` / `npm test` **no tocan la base** (la suite Postgres solo
  corre con `npm run test:db`). No correr `test:db` contra la base de producción.
- No inventar secretos ni dominios: si falta un dato, detenerse y pedírselo a
  la persona a cargo. No se necesita pedir confirmación para `npm ci`,
  `npm run verify`, `npm run db:migrate` ni `npm run preflight` (son seguros e
  idempotentes).
- Node.js **≥ 20.19** (recomendado 24). No usar `npm install` en producción:
  usar `npm ci`.

## Runbook de deploy / actualización

Adaptar rutas y nombres de servicio a los del servidor (`APP_DIR`, usuario,
`remates.service`). Comandos desde la raíz del proyecto:

```bash
# 1. Traer la release
git fetch origin
git checkout main
git pull --ff-only origin main

# 2. Dependencias reproducibles
npm ci

# 3. Verificación (no escribe en la base)
npm run verify

# 4. Migraciones + seed (idempotente; hacer backup antes si ya hay datos)
npm run db:migrate

# 5. Validar entorno, base, migraciones y storage
npm run preflight

# 6. Reiniciar el proceso gestionado (systemd/pm2) y verificar
sudo systemctl restart remates
curl -fsS http://127.0.0.1:3100/api/health
```

Si `npm run preflight` falla, **no continuar**: corregir las variables, la
conexión o las migraciones y volver a correrlo.

### Variables de entorno mínimas en el servidor

Archivo `.env` en la raíz del proyecto (permisos `600`, dueño del usuario de
la app) o variables del gestor de procesos:

```dotenv
DATABASE_URL=postgres://USUARIO:PASSWORD@HOST:5432/BASE?sslmode=require
ADMIN_PASSWORD=<generar con: openssl rand -base64 32>
NEXT_PUBLIC_SITE_URL=https://<dominio-real>
NEXT_PUBLIC_SITE_NAME=Campos del Uruguay
NEXT_PUBLIC_WHATSAPP_NUMBER=
UPLOADS_DIR=/var/lib/remates/uploads
```

- Crear el directorio persistente: `sudo mkdir -p /var/lib/remates/uploads` y
  asignarlo al usuario que corre la app.
- Si el servidor ya tiene `.env`, **no sobreescribirlo**: agregar solo las
  variables faltantes y conservar `DATABASE_URL`/`ADMIN_PASSWORD` existentes.
- Cambiar `ADMIN_PASSWORD` invalida las sesiones activas (efecto deseado si se
  rotó por seguridad).

## Verificación post-deploy (obligatoria)

Con el dominio real o `http://127.0.0.1:3100` según corresponda:

```bash
curl -fsS https://<dominio>/api/health          # {"ok":true,"status":"ok","db":"ok",...}
curl -sI https://<dominio>/                    # 200 + CSP con frame-src + HSTS
curl -fsS https://<dominio>/robots.txt         # no permite /admin ni /api/
curl -fsS https://<dominio>/sitemap.xml        # 200 con URLs del dominio
curl -fsS -o /dev/null -w '%{http_code}\n' https://<dominio>/nonexistent  # 404
curl -fsS -o /dev/null -w '%{http_code}\n' https://<dominio>/admin/login  # 200
```

- `/admin/diseno` sin sesión debe redirigir a `/admin/login` (307) y
  `/api/admin/images/upload` sin sesión devolver `401`.
- Probar una subida desde el panel y confirmar que la imagen se sirve por
  `/uploads/...` y queda en `UPLOADS_DIR` (persistente).
- Revisar logs del servicio (`journalctl -u remates -n 100 --no-pager`) sin
  errores de arranque, base o `[site-content]`.

## Rollback

1. Volver al commit anterior en `main` (o release anterior).
2. `npm ci && npm run build`.
3. Si la migración fue incompatible, restaurar backup de Postgres y del
   volumen de uploads antes de reiniciar.
4. Reiniciar el servicio y repetir la verificación post-deploy.

## Desarrollo local (referencia)

```bash
npm install
cp .env.example .env
npm run db:up && npm run db:migrate
npm run dev
# o: ./levantar.sh / ./levantar.sh --dev / ./levantar.sh --no-build
```

Tests locales contra Postgres: `npm run test:db` (con `.env` o `DATABASE_URL`
apuntando a la base local, nunca a producción).
