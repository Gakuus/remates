#!/usr/bin/env node
/**
 * Preflight de producción: valida variables, base de datos y storage antes
 * de publicar una release.
 *
 *   npm run preflight
 *
 * Variables (se pueden cargar desde `.env` o desde el entorno del servidor):
 *   DATABASE_URL, ADMIN_PASSWORD, NEXT_PUBLIC_SITE_URL, UPLOADS_DIR (opcional).
 *
 * Sale con código 0 si todo está listo y 1 si hay algún bloqueante.
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const results = [];
let failed = false;

function pass(label, detail = "") {
  results.push({ ok: true, label, detail });
}

function fail(label, detail) {
  failed = true;
  results.push({ ok: false, label, detail });
}

function checkEnv() {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
  if (!databaseUrl) {
    fail("DATABASE_URL", "Falta la cadena de conexión de Postgres.");
  } else {
    try {
      const url = new URL(databaseUrl);
      if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
        fail("DATABASE_URL", "Debe empezar con postgres:// o postgresql://.");
      } else {
        pass("DATABASE_URL", `configurada (${url.hostname}${url.port ? `:${url.port}` : ""})`);
      }
    } catch {
      fail("DATABASE_URL", "No es una URL válida.");
    }
  }

  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  if (!adminPassword) {
    fail("ADMIN_PASSWORD", "Falta la contraseña maestra del panel.");
  } else if (adminPassword === "cambia-esta-password" || adminPassword.length < 12) {
    fail("ADMIN_PASSWORD", "Usá una contraseña propia de al menos 12 caracteres.");
  } else {
    pass("ADMIN_PASSWORD", "configurada y con longitud suficiente");
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  if (!siteUrl) {
    fail("NEXT_PUBLIC_SITE_URL", "Falta la URL pública del sitio (https://tu-dominio).");
  } else {
    try {
      const url = new URL(siteUrl);
      const host = url.hostname.toLowerCase();
      const local =
        host === "localhost" ||
        host === "127.0.0.1" ||
        host === "0.0.0.0" ||
        host === "::1" ||
        host.endsWith(".local");
      if (url.protocol !== "https:") {
        fail("NEXT_PUBLIC_SITE_URL", "En producción debe usar https://.");
      } else if (local) {
        fail("NEXT_PUBLIC_SITE_URL", "Sigue apuntando a una dirección local.");
      } else {
        pass("NEXT_PUBLIC_SITE_URL", url.origin);
      }
    } catch {
      fail("NEXT_PUBLIC_SITE_URL", "No es una URL válida.");
    }
  }

  const siteName = process.env.NEXT_PUBLIC_SITE_NAME?.trim() ?? "";
  if (siteName) pass("NEXT_PUBLIC_SITE_NAME", siteName);
  else pass("NEXT_PUBLIC_SITE_NAME", "sin definir (se usa el nombre del contenido del sitio)");
}

async function checkUploadsDir() {
  const configured = process.env.UPLOADS_DIR?.trim();
  const dir = configured ? path.resolve(configured) : path.join(root, ".uploads");
  try {
    await mkdir(dir, { recursive: true });
    const probe = path.join(dir, `.preflight-${process.pid}-${Date.now()}`);
    await writeFile(probe, "ok");
    await rm(probe, { force: true });
    pass("UPLOADS_DIR", `${dir} (escritura OK)`);
  } catch (error) {
    fail(
      "UPLOADS_DIR",
      `No se puede escribir en ${dir}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

async function checkDatabase() {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
  if (!databaseUrl) return;

  let client;
  try {
    client = new pg.Client({
      connectionString: databaseUrl,
      connectionTimeoutMillis: 5000,
    });
    await client.connect();
    await client.query("select 1");
    pass("Postgres", "conexión OK");
  } catch (error) {
    fail(
      "Postgres",
      `No se pudo conectar: ${error instanceof Error ? error.message : String(error)}`,
    );
    return;
  }

  try {
    const migrationFiles = (await readdir(path.join(root, "db", "migrations")))
      .filter((file) => file.endsWith(".sql"))
      .sort();
    const expected = [...migrationFiles, "seed.sql"];

    let applied = new Set();
    try {
      const { rows } = await client.query(
        "select name from schema_migrations where name = any($1::text[])",
        [expected],
      );
      applied = new Set(rows.map((row) => row.name));
    } catch {
      fail("Migraciones", "Falta la tabla schema_migrations; corré npm run db:migrate.");
      return;
    }

    const pending = expected.filter((name) => !applied.has(name));
    if (pending.length > 0) {
      fail("Migraciones", `Pendientes: ${pending.join(", ")}. Corré npm run db:migrate.`);
    } else {
      pass("Migraciones", `${expected.length} aplicadas`);
    }

    const { rows } = await client.query(
      "select to_regclass('public.site_content')::text as table_name",
    );
    if (rows[0]?.table_name) pass("Tabla site_content", "presente");
    else fail("Tabla site_content", "No existe; falta aplicar 0003_site_content.sql.");
  } finally {
    await client.end().catch(() => {});
  }
}

checkEnv();
await checkUploadsDir();
await checkDatabase();

console.log("\nPreflight de producción:\n");
for (const result of results) {
  console.log(
    `${result.ok ? "✓" : "✗"} ${result.label}${result.detail ? ` — ${result.detail}` : ""}`,
  );
}

if (failed) {
  console.error("\nHay bloqueantes. Corregilos antes de desplegar.");
  process.exit(1);
}

console.log("\nTodo listo para desplegar.");
