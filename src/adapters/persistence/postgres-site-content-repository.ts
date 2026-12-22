import type { SiteContentRepository } from "@/application/ports/site-content-repository";
import type { SiteContent } from "@/application/dtos/site-content";
import { getPool } from "@/infrastructure/postgres/client";

interface SiteContentRow {
  payload: SiteContent;
}

/**
 * Persiste el documento de contenido del sitio en una única fila (`id = 1`).
 */
export class PostgresSiteContentRepository implements SiteContentRepository {
  async get(): Promise<SiteContent | null> {
    const { rows } = await getPool().query<SiteContentRow>(
      `select payload from site_content where id = 1`,
    );
    return rows[0]?.payload ?? null;
  }

  async save(content: SiteContent): Promise<void> {
    await getPool().query(
      `insert into site_content (id, payload, updated_at)
       values (1, $1::jsonb, now())
       on conflict (id) do update
         set payload = excluded.payload,
             updated_at = now()`,
      [JSON.stringify(content)],
    );
  }
}
