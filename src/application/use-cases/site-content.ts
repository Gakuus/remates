import type { SiteContentRepository } from "@/application/ports/site-content-repository";
import {
  defaultSiteContent,
  parseSiteContent,
  parseStoredSiteContent,
  type SiteContent,
} from "@/application/dtos/site-content";

export type GetSiteContent = () => Promise<SiteContent>;

export type UpdateSiteContentResult =
  { ok: true; content: SiteContent } | { ok: false; error: string };

export type UpdateSiteContent = (input: unknown) => Promise<UpdateSiteContentResult>;

/**
 * Lee el contenido editable del sitio. Nunca lanza: si la base no está
 * disponible (o la tabla todavía no existe), devuelve el contenido por
 * defecto para no tumbar las páginas públicas.
 */
export function createGetSiteContent(repo: SiteContentRepository): GetSiteContent {
  return async () => {
    try {
      const stored = await repo.get();
      return stored ? parseStoredSiteContent(stored) : defaultSiteContent();
    } catch (error) {
      console.error("[site-content] no se pudo leer el contenido, se usa el default", error);
      return defaultSiteContent();
    }
  };
}

/** Valida con Zod y persiste el documento completo. */
export function createUpdateSiteContent(repo: SiteContentRepository): UpdateSiteContent {
  return async (input) => {
    const parsed = parseSiteContent(input);
    if (!parsed.ok) return parsed;
    await repo.save(parsed.content);
    return { ok: true, content: parsed.content };
  };
}
