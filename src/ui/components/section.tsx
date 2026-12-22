import type { ReactNode } from "react";

export interface SectionProps {
  children: ReactNode;
  /** Tono de fondo de la sección. */
  tone?: "crema" | "beige" | "monte";
  /** Ancho del contenido: contenedor estándar, ancho completo o variantes. */
  width?: "container" | "full" | "narrow" | "wide";
  /** Ritmo vertical de la sección. */
  spacing?: "compacto" | "normal" | "amplio";
  className?: string;
  /** Elemento HTML raíz (section, article...). */
  as?: "section" | "div" | "article";
  id?: string;
}

const tones = {
  crema: "bg-crema",
  beige: "bg-beige-200",
  monte: "bg-monte text-crema-50",
} as const;

const widths = {
  container: "contenedor",
  full: "",
  narrow: "mx-auto w-full max-w-3xl px-4 md:px-8",
  wide: "mx-auto w-full max-w-[96rem] px-4 md:px-8",
} as const;

const spacings = {
  compacto: "py-10 md:py-14",
  normal: "py-16 md:py-24",
  amplio: "py-24 md:py-36",
} as const;

/**
 * Bloque de sección con ritmo editorial: el fondo y el espaciado ocupan todo
 * el ancho y el contenido se alinea según `width` (estándar, angosto, ancho
 * o sin restricción). Así los fondos siguen siendo de borde a borde.
 */
export function Section({
  children,
  tone = "crema",
  width = "container",
  spacing = "normal",
  className = "",
  as = "section",
  id,
}: SectionProps) {
  const Element = as;

  return (
    <Element id={id} className={`${tones[tone]} ${spacings[spacing]} ${className}`}>
      <div className={widths[width]}>{children}</div>
    </Element>
  );
}
