import type { ReactNode } from "react";

export interface SectionHeadingProps {
  /** Etiqueta editorial pequeña sobre el título. */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Acción alineada a la derecha (desktop). */
  action?: ReactNode;
  /** Tono: fondos oscuros usan texto claro. */
  tone?: "dark" | "light";
  /** Alineación del bloque completo. */
  align?: "left" | "center";
  className?: string;
}

/** Titular de sección: etiqueta + título serif + descripción opcional. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = "light",
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const titleTone = tone === "dark" ? "text-crema-50" : "text-monte-950";
  const descTone = tone === "dark" ? "text-salvia-300" : "text-gris-calido-600";
  const centered = align === "center";

  return (
    <div
      className={`mb-8 flex flex-col gap-4 ${
        centered
          ? "items-center text-center"
          : "md:mb-12 md:flex-row md:items-end md:justify-between"
      } ${className}`}
    >
      <div className={`max-w-2xl ${centered ? "mx-auto" : ""}`}>
        {eyebrow ? (
          <p className={`etiqueta mb-3 ${tone === "dark" ? "text-salvia" : ""}`}>{eyebrow}</p>
        ) : null}
        <h2 className={`text-titulo ${titleTone}`}>{title}</h2>
        {description ? (
          <p className={`mt-3 text-base leading-relaxed ${descTone}`}>{description}</p>
        ) : null}
      </div>
      {action ? <div className={centered ? "" : "shrink-0"}>{action}</div> : null}
    </div>
  );
}
