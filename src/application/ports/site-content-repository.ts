import type { SiteContent } from "@/application/dtos/site-content";

/**
 * Puerto de persistencia del contenido editable del sitio.
 * Una única fila (documento JSON) para ajustes, portada, cabecera, pie y páginas.
 */
export interface SiteContentRepository {
  /** Devuelve el documento guardado o `null` si todavía no hay cambios. */
  get(): Promise<SiteContent | null>;
  /** Guarda (upsert) el documento completo. */
  save(content: SiteContent): Promise<void>;
}
