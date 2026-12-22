import { NextResponse } from "next/server";

import { isPostgresConfigured } from "@/infrastructure/config/env";
import { getPool } from "@/infrastructure/postgres/client";

export const dynamic = "force-dynamic";

/**
 * Health check para monitoreo/uptime.
 *
 * - 200 si la app responde y (cuando hay Postgres) la base contesta y la
 *   tabla `site_content` existe (es decir, las migraciones están aplicadas).
 * - 503 si la base no responde o faltan migraciones.
 * - Sin `DATABASE_URL` (modo demo) responde 200 con `db: "disabled"`.
 *
 * No expone secretos ni detalles de error.
 */
export async function GET(): Promise<NextResponse> {
  const headers = { "Cache-Control": "no-store, no-cache, must-revalidate, private" };
  let db: "ok" | "error" | "disabled" = "disabled";

  if (isPostgresConfigured()) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("db_timeout")), 2000);
      });
      await Promise.race([getPool().query("select count(*)::int as n from site_content"), timeout]);
      db = "ok";
    } catch {
      db = "error";
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const ok = db !== "error";
  return NextResponse.json(
    {
      ok,
      status: ok ? "ok" : "degraded",
      db,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers },
  );
}
