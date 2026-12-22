import path from "node:path";

import { envServer } from "@/infrastructure/config/env";

/**
 * Raíz en disco de las imágenes subidas desde el panel.
 *
 * En desarrollo/local es `.uploads` dentro del proyecto. En producción
 * conviene apuntar `UPLOADS_DIR` a un volumen persistente fuera del
 * directorio de la release (por ejemplo `/var/lib/remates/uploads`), así
 * los deploys no se llevan puestas las fotos.
 */
export function uploadsDirectory(): string {
  const configured = envServer.UPLOADS_DIR?.trim();
  return configured ? path.resolve(configured) : path.resolve(process.cwd(), ".uploads");
}
