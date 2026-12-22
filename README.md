# Remates — Campos del Uruguay

Plataforma web para publicar y consultar **campos y terrenos rurales a la venta
en Uruguay**, además de **remates** y **maquinaria agrícola**. Incluye catálogo
público con búsqueda y filtros, fichas de detalle, formulario de consulta, un
**panel de administración** para gestionar el contenido con fotos y un
**editor visual del sitio** (`/admin/diseno`) estilo CMS liviano.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** con design tokens propios
- **PostgreSQL** vía `pg` (driver directo, sin ORM)
- **Zod** para validación de entorno y DTOs
- **Vitest** + React Testing Library
- Arquitectura **hexagonal** (dominio, aplicación, adaptadores, infraestructura)

## Requisitos

- Node.js **≥ 20.19** (recomendado **24**, igual que CI y producción)
- Docker y Docker Compose (para la base local)

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar entorno
cp .env.example .env        # ajustá ADMIN_PASSWORD y demás valores

# 3. Levantar la base y aplicar migraciones + seed
npm run db:up
npm run db:migrate

# 4. Servidor de desarrollo
npm run dev                 # http://localhost:3000
```

> **Modo demo sin base de datos:** si no hay `DATABASE_URL`, el sitio corre con
> repositorios en memoria (los datos se reinician al apagar el proceso). Útil
> para probar la UI rápido.

### Levantar todo de una (build + base + servidor)

```bash
./levantar.sh            # build de producción en http://localhost:3100
./levantar.sh --dev      # modo desarrollo
./levantar.sh --no-build # usa el build existente
```

`levantar.sh` aplica migraciones si hay `DATABASE_URL` (en `.env` o en el
entorno) y solo levanta el contenedor local si la base no responde. Si la base
ya está corriendo (Docker, Postgres embebido o gestionado), la usa directamente.

## Scripts

| Script                 | Descripción                                             |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo                                  |
| `npm run build`        | Build de producción                                     |
| `npm start`            | Servidor de producción                                  |
| `npm run lint`         | ESLint (incluye reglas de dependencias entre capas)     |
| `npm run typecheck`    | TypeScript sin emitir                                   |
| `npm test`             | Tests (Vitest)                                          |
| `npm run format`       | Formatea con Prettier                                   |
| `npm run format:check` | Verifica formato sin modificar                          |
| `npm run verify`       | lint + typecheck + test + format:check + build          |
| `npm run test:db`      | Suite de repositorios Postgres (usa `DATABASE_URL`)     |
| `npm run preflight`    | Valida env, base, migraciones y storage antes de deploy |
| `npm run db:up`        | Levanta Postgres en Docker (puerto 5433)                |
| `npm run db:migrate`   | Aplica migraciones + seed (idempotente)                 |
| `npm run db:status`    | Conteo de filas por tabla                               |
| `npm run db:reset`     | Vacía las tablas de contenido                           |
| `npm run db:down`      | Apaga el contenedor Postgres                            |

## Estructura

```
src/
  domain/          # Entidades, value objects, enums y reglas (puro, sin imports)
  application/     # Puertos, casos de uso y DTOs (Zod)
  adapters/        # Persistencia (Postgres/in-memory), presentación, storage, http
  platform/        # Contenedor de composición + server actions del panel
  infrastructure/  # Config de entorno, cliente Postgres, rate-limit, admin
  ui/              # Componentes y features (React)
  app/             # Rutas App Router, APIs, proxy de admin, SEO
db/
  migrations/      # Esquema versionado (incluye 0003_site_content.sql)
  seed.sql         # Catálogos de referencia
docs/              # PLAN, ARQUITECTURA, DEPLOY, SEGURIDAD
AGENTS.md          # runbook corto para el agente de IA del servidor
tests/             # Suite espejo de src/
```

Detalle de capas y reglas de dependencia: [`docs/ARQUITECTURA.md`](./docs/ARQUITECTURA.md).

## Panel de administración y editor del sitio

- Entrada: `/admin/login` (enlace discreto en el footer).
- Autenticación con `ADMIN_PASSWORD` (variable de entorno, solo servidor) y
  cookie de sesión firmada (HMAC, HttpOnly, 12 h).
- CRUD de campos, remates y maquinaria; subida de fotos; estado
  borrador/publicado; gestión de consultas recibidas.
- **Editor visual `/admin/diseno`**: nombre/SEO/contacto, cabecera y pie,
  portada (hero + secciones y bloques reordenables), páginas estáticas, paletas
  de color (incluida personalizada), pares tipográficos, escalas, radios, CSS
  propio filtrado, fuentes y WhatsApp. Guarda un único documento JSON validado
  con Zod en `site_content` (migración `0003_site_content.sql`) y conserva
  compatibilidad con contenido guardado anterior.
- Auditoría de seguridad: [`docs/SEGURIDAD.md`](./docs/SEGURIDAD.md).

## Tests y verificación

```bash
npm run verify
```

Los tests se ubican de forma espejo en `tests/` (dominio, aplicación,
adaptadores, infraestructura, ui). La suite de repositorios Postgres se salta
por defecto en `npm test` para no tocar bases reales; para correrla contra la
base local: `npm run test:db` (con `.env` o `DATABASE_URL` cargado).

## Deploy

Guía completa y checklist de producción en [`docs/DEPLOY.md`](./docs/DEPLOY.md).
Resumen:

- Variables de entorno: `DATABASE_URL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`
  (obligatoria en producción, `https://`), `NEXT_PUBLIC_SITE_NAME`,
  `NEXT_PUBLIC_WHATSAPP_NUMBER` (opcional) y `UPLOADS_DIR` (opcional).
- Antes de publicar: `npm ci && npm run verify && npm run db:migrate && npm run preflight`.
- Para el agente de IA del servidor: [`AGENTS.md`](./AGENTS.md) + runbook VPS
  en [`docs/DEPLOY.md`](./docs/DEPLOY.md#01-runbook-para-el-agente-del-servidor-vps).
- Las imágenes se guardan en disco local (`.uploads` o `UPLOADS_DIR`), por lo
  que el deploy necesita un **servidor con disco persistente** (VPS/volumen).
  Respaldá ese directorio junto con la base.
- Health check: `GET /api/health` devuelve `200` si la app y Postgres responden
  (con `site_content` migrada) o `503` si algo falla.
- `/robots.txt` excluye `/admin` y `/api`.
