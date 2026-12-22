# Deploy

> Guía operativa de despliegue. Para el agente de IA que opera el servidor,
> leer también [`AGENTS.md`](../AGENTS.md) (reglas de oro y runbook corto) y el
> [runbook VPS](#01-runbook-para-el-agente-del-servidor-vps) de abajo.

## 0. Checklist rápido de release

En la máquina/servidor de producción, con el entorno cargado:

```bash
npm ci
npm run verify        # lint + typecheck + tests + formato + build (no toca la base)
npm run db:migrate    # aplica migraciones + seed (idempotente)
npm run preflight     # valida env, conexión, migraciones y storage
npm start             # (o el gestor de procesos elegido / restart de systemd)
```

`npm run preflight` falla si falta `DATABASE_URL`, si `ADMIN_PASSWORD` es la
de ejemplo o mide menos de 12 caracteres, si `NEXT_PUBLIC_SITE_URL` no es
`https://` o apunta a localhost, si hay migraciones pendientes o si el
directorio de uploads no se puede escribir.

`npm run verify` y `npm test` **no escriben en la base**: la suite de
repositorios Postgres solo corre con `npm run test:db` (`RUN_POSTGRES_TESTS=1`),
pensada para la base local/staging. No correrla contra producción.

## 0.1 Runbook para el agente del servidor (VPS)

Adaptar `APP_DIR`, usuario y nombre de servicio (`remates.service`) a los del
servidor. Los comandos se ejecutan como el usuario de la app desde la raíz del
proyecto.

### Actualizar una release existente

```bash
git fetch origin
git checkout main
git pull --ff-only origin main

npm ci
npm run verify
npm run db:migrate
npm run preflight

sudo systemctl restart remates
curl -fsS http://127.0.0.1:3100/api/health
```

Si `preflight` falla, **detenerse y corregir** antes de reiniciar el servicio.
Antes de migrar una base con datos reales conviene un backup puntual de
Postgres y del volumen de uploads (ver §3.5 y §9).

### Primera instalación en un servidor nuevo

1. Instalar **Node.js 24** (mínimo ≥ 20.19), `git`, Postgres cliente/servidor
   (o usar un Postgres gestionado) y el reverse proxy con TLS (Nginx/Caddy).
2. Clonar `git@github.com:Gakuus/remates.git` en `APP_DIR` (o usar el remoto
   configurado por el equipo) y ubicarse en `main`.
3. Crear `.env` (permisos `600`, dueño del usuario de la app) o definir las
   variables en el gestor de procesos, con los valores de §1:
   `DATABASE_URL`, `ADMIN_PASSWORD` (12+ caracteres, generada p. ej. con
   `openssl rand -base64 32`), `NEXT_PUBLIC_SITE_URL=https://<dominio>`,
   `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_WHATSAPP_NUMBER` (opcional) y
   `UPLOADS_DIR` apuntando a un volumen persistente fuera de la release.
4. Crear el directorio de uploads persistente y darle permisos al usuario de
   la app (ej. `/var/lib/remates/uploads`).
5. Instalar dependencias y verificar:
   `npm ci && npm run verify && npm run db:migrate && npm run preflight`.
6. Configurar el servicio (`systemd`/`pm2`) y el reverse proxy de §4.
   Ejemplo mínimo de unidad systemd (ajustar usuario, rutas y binario de Node):

   ```ini
   [Unit]
   Description=Remates — Campos del Uruguay
   After=network.target postgresql.service

   [Service]
   Type=simple
   User=remates
   WorkingDirectory=/opt/remates
   Environment=NODE_ENV=production
   Environment=PORT=3100
   EnvironmentFile=/opt/remates/.env
   ExecStart=/usr/bin/npm start -- -p 3100
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```

7. `sudo systemctl daemon-reload && sudo systemctl enable --now remates` y
   ejecutar la verificación post-deploy de §8.

## 1. Variables de entorno

Validadas en arranque por `src/infrastructure/config/env.ts` (Zod). Un valor
inválido **impide arrancar**; un string vacío se trata como ausente.

| Variable                      | ¿Secreta? | Uso                                                                                                                                                      |
| ----------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                | **sí**    | Postgres real (`postgres://…` o `postgresql://…`). Es el modo de producción: con `DATABASE_URL` el sitio usa los adaptadores `Postgres*Repository`       |
| `NEXT_PUBLIC_SITE_URL`        | no        | canonical, sitemap, OG (ej. `https://camposdeluruguay.uy`). **Obligatoria en producción** y con `https://`                                               |
| `NEXT_PUBLIC_SITE_NAME`       | no        | nombre del sitio en metadata                                                                                                                             |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | no        | opcional; formato internacional `59899123456`                                                                                                            |
| `ADMIN_PASSWORD`              | **sí**    | **solo servidor**: contraseña maestra del panel `/admin`. Sin prefijo `NEXT_PUBLIC_`. Si falta, el panel queda bloqueado (login muestra aviso, APIs 503) |
| `UPLOADS_DIR`                 | no        | opcional; directorio persistente de imágenes subidas. Vacío = `.uploads` dentro del proyecto. En producción conviene un volumen absoluto                 |

- **Modos** (ver `src/platform/container.ts`): con `DATABASE_URL` → adaptadores
  Postgres (producción); sin ella → adaptadores en memoria (demo; los datos se
  reinician con el proceso).
- Requiere **Node.js ≥ 20.19** (recomendado 24, igual que CI).
- Las imágenes se guardan en disco. Serví un **volumen persistente** fuera del
  directorio de la release y configuralo en `UPLOADS_DIR` (por ejemplo
  `/var/lib/remates/uploads`); así los deploys no borran las fotos. Respaldá
  ese directorio junto con la base.
- Plantilla: `.env.example` → copiar a `.env` (en local) o cargar las
  variables en el entorno del servidor.
- Regla: nada de `.env*` en git (`.gitignore` ya lo excluye).
- Rotar la contraseña de la base y `ADMIN_PASSWORD` si se filtraron.

## 2. Base de datos local (Postgres en Docker)

Para desarrollo y self-hosting persistente:

1. Levantar la BD + aplicar migraciones y seed:
   `npm run db:up` (o `npm run db:migrate` si el contenedor ya corre).
2. Utilidades: `npm run db:status` (tablas y filas), `npm run db:reset`
   (vacía contenido, conserva catálogos y `site_content`), `npm run db:down`.
3. `bash levantar.sh` detecta `DATABASE_URL` (en `.env` o en el entorno),
   intenta aplicar migraciones y **solo si la base local no responde** levanta
   el contenedor (`docker-compose` o `docker compose`). Si la base ya está
   corriendo (Docker, Postgres embebido o gestionado), la usa directamente.
4. Migraciones versionadas en `db/migrations/*.sql`; el runner
   (`scripts/db.mjs`) crea el schema `auth` y un stub de `auth.jwt()` antes de
   aplicar las migraciones (las políticas RLS los referencian). Cada migración
   corre en su propia transacción y se registra en `schema_migrations`.
5. La fuente de verdad del esquema son las migraciones; el contenedor vive en
   el puerto host 5433 por defecto (`docker-compose.yml`, variable
   `POSTGRES_PORT`).
6. La migración `0003_site_content.sql` crea la tabla `site_content` del CMS
   (`/admin/diseno`). Sin ella el sitio público usa el contenido por defecto,
   pero el panel no puede guardar cambios.

## 3. Postgres en producción

1. Aprovisionar un Postgres gestionado (o self-hosted) con **disco
   persistente**; obtener la cadena de conexión para `DATABASE_URL`
   (con `?sslmode=require` si el proveedor lo exige).
2. Aplicar migraciones + seed: `npm run db:migrate` (con `DATABASE_URL` de
   producción en el entorno). El seed carga catálogos (property types,
   statuses; las migraciones cargan `machinery_categories`).
3. Las migraciones definen políticas RLS por defensa en profundidad. La app
   conecta como owner de las tablas (las bypassa); si en el futuro agregás un
   rol de solo lectura, las políticas siguen vigentes.
4. Imágenes: el storage es el disco local del servidor. Configurá `UPLOADS_DIR`
   apuntando a un **volumen persistente** que sobreviva a los deploys. En un
   entorno serverless efímero (p. ej. Vercel) este storage no sirve: usá un VPS
   o reemplazá `LocalImageStorage` por un adaptador S3-compatible.
5. Copias de vida: backups automáticos diarios de Postgres **y del directorio
   de uploads** + export puntual antes de cada migración.
6. Monitoreo: `GET /api/health` devuelve `200 { ok: true }` si la app y la base
   (con `site_content`) responden, o `503` si algo falla. Usalo como health
   check del uptime/proxy.

## 4. VPS con reverse proxy (recomendado con storage local)

El storage de imágenes es local: el destino natural es un VPS con volumen
persistente y un reverse proxy con TLS (Nginx/Caddy). Ejemplo Nginx:

```nginx
server {
  listen 443 ssl http2;
  server_name camposdeluruguay.uy;

  # TLS (certbot / Let's Encrypt)
  # ssl_certificate ...; ssl_certificate_key ...;

  location / {
    proxy_pass http://127.0.0.1:3100;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    # Sobrescribir (no confiar en lo que manda el cliente): la app usa estas
    # cabeceras para rate limiting y para el check de Origin.
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    client_max_body_size 10m;   # fotos de hasta 8 MB
  }
}

server {
  listen 80;
  server_name camposdeluruguay.uy;
  return 301 https://$host$request_uri;
}
```

- No expongas el puerto de Node (`3100`) directo a internet: el proxy debe
  sobrescribir `X-Real-IP` / `X-Forwarded-For` (el rate limit se apoya en
  ellas) y `Host`/`X-Forwarded-Proto` (para que los checks de `Origin` de las
  APIs del panel coincidan con el dominio HTTPS).
- Gestor de procesos sugerido: `systemd` o `pm2` con `cwd` en la raíz del
  proyecto, `UPLOADS_DIR=/var/lib/remates/uploads`, `NODE_ENV=production` y
  `npm start` (o `PORT=3100 npm start`). Reiniciar tras cada deploy y correr
  `npm run preflight` antes.
- `next.config.ts` ya envía `Content-Security-Policy`,
  `Strict-Transport-Security`, `X-Frame-Options`, `Referrer-Policy` y
  `Permissions-Policy` — no las dupliques en el proxy.

## 5. Vercel

1. Import del repo (framework: Next.js, auto-detectado).
2. Settings → Environment Variables: `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`,
   `ADMIN_PASSWORD` (fuerte), opcional `NEXT_PUBLIC_WHATSAPP_NUMBER`.
   Configurá `Production` (y `Preview` con una base de lectura si querés).
   **Aviso**: Vercel usa filesystem efímero, incompatible con el storage local
   de imágenes (`UPLOADS_DIR` no persiste). Para Vercel necesitás un adaptador
   S3-compatible; con storage local, desplegá en un VPS con volumen persistente
   (ver §4).
3. Build & Development Settings: `npm run build` por defecto, Node 24.
4. `next.config.ts` ya envía los headers de seguridad — no los repitas en el CDN.
5. Desplegar `main`. Verificar con `curl -I https://dominio/` y `curl
https://dominio/api/health`.

> Seguridad del panel: ver `docs/SEGURIDAD.md` (auditoría, amenazas cubiertas
> y riesgos residuales del rate limit en memoria).

Alternativa self-hosted: `npm run build && npm start` (Node ≥ 20.19) detrás de
un reverse proxy que sirva TLS y reenvíe `/uploads` al mismo proceso.

## 6. Dominio y DNS

- Añadir dominio en Vercel/registrador → CNAME/ALIAS/A según el proveedor.
- DNS: apex `A`/`ALIAS` al endpoint, `www` → CNAME.
- `NEXT_PUBLIC_SITE_URL=https://<dominio>` obligatorio: alimenta canonical,
  sitemap, OG y `robots.txt`. HTTPS forzado por HSTS (ya emitido por
  `next.config.ts`).
- Dominio verificado antes de pedir indexación.

## 7. CI/CD

`.github/workflows/ci.yml` corre en `push` a `main` y en PRs:
`npm ci → lint → typecheck → test → format:check → build` (con env de
placeholder). Merge sin checks rojos = deploy automático (Vercel) o paso previo
al deploy en VPS.

## 8. Verificación post-deploy

- `curl -I https://dominio/` con headers de seguridad y CSP (incluye
  `frame-src` para YouTube/Vimeo/Google Maps).
- `GET /api/health` → 200 `{ ok: true, db: "ok" }`.
- `/robots.txt` (sin `/admin` ni `/api`) y `/sitemap.xml` (fichas presentes).
- `/admin/login` responde 200; con sesión, `/admin/diseno` carga el editor y
  guarda cambios que se reflejan en la home.
- Subida de una foto desde el panel y verificación de que se sirve por
  `/uploads/...` desde el volumen persistente.
- `/departamentos` y una ficha: JSON-LD `RealEstateListing` + `Breadcrumb`.
- Formulario de contacto: validación 422, honeypot 201 sin insertar,
  cuarta petición rápida 429 con `Retry-After`.
- Lighthouse móvil (perf/SEO/accesibilidad ≥ 90).
- Consola del navegador sin errores.

## 9. Monitoreo y rollback

- Uptime/monitoreo contra `/api/health` + alerta de 5xx y de fallos de
  `/api/inquiries`.
- Log del servidor para `console.error("[inquiries] …")` (fallo de guardado) y
  `[site-content]` (caída de base).
- Rollback: promover el deploy anterior; si hubo migración incompatible,
  restaurar el backup de Postgres y el directorio de uploads, y volver al commit
  asociado.
- Checkpoint antes de cada release: `npm run verify` (o `npm run lint && npm run
typecheck && npm test && npm run format:check && npm run build`) y
  `npm run preflight`.

## 10. Pendientes explícitos (post-MVP)

- Email/WhatsApp reales en `ContactChannel` (hoy WhatsApp solo arma el link).
- Storage de objetos S3-compatible (para desplegar sin disco persistente).
- Contenido definitivo de la página `/nosotros` y foto del hero del inicio
  (ya editables desde `/admin/diseno`).
- Lighthouse con navegador real (no ejecutable sin red).
- Rate limit y revocación de sesión en memoria: si se escala a varias
  instancias, mover a Redis/Upstash.

> Fotos del panel: ver `docs/ARQUITECTURA.md` (flujo upload → attach) y
> `docs/SEGURIDAD.md` (validación de archivos, rate limit, paths seguros).
