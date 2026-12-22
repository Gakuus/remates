import type { Metadata } from "next";

import { container } from "@/platform/container";
import { SiteLink } from "@/ui/features/layout/site-link";
import { IconArrowRight, IconCheck } from "@/ui/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await container.useCases.getSiteContent();
  const page = content.pages.publicar;
  return {
    title: page.title,
    description: page.intro || content.settings.seoDescription,
    alternates: { canonical: "/publicar" },
  };
}

/** Publicación de campos: flujo asistido en el MVP (Sprint 5). */
export default async function PublishPage() {
  const content = await container.useCases.getSiteContent();
  const page = content.pages.publicar;
  const checklist = page.checklist.filter((item) => item.trim().length > 0);

  return (
    <div className="bg-crema pt-24 md:pt-28">
      <div className="contenedor py-12 md:py-16">
        {page.eyebrow ? <p className="etiqueta">{page.eyebrow}</p> : null}
        <h1 className="text-titulo text-monte-950 mt-3 max-w-2xl">{page.title}</h1>
        {page.intro ? (
          <p className="text-gris-calido-600 mt-4 max-w-xl leading-relaxed">{page.intro}</p>
        ) : null}

        {page.steps.length > 0 ? (
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {page.steps.map((step, index) => (
              <li
                key={`${step.title}-${index}`}
                className="rounded-mas border-arena bg-crema-50 border p-6"
              >
                <span className="font-display text-oliva tabular text-2xl">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display text-monte-950 mt-2 text-xl">{step.title}</h2>
                <p className="text-tinta-suave mt-2 text-sm leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="rounded-mas border-arena bg-beige-200 mt-10 border p-6 md:p-8">
          {page.checklistTitle ? (
            <h2 className="font-display text-monte-950 text-xl">{page.checklistTitle}</h2>
          ) : null}
          {checklist.length > 0 ? (
            <ul className="text-tinta-suave mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {checklist.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-2">
                  <IconCheck size={18} className="text-oliva mt-0.5 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          {page.ctaLabel && page.ctaHref ? (
            <SiteLink
              href={page.ctaHref}
              className="rounded-suave bg-monte text-crema-50 hover:bg-monte-600 mt-6 inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold transition-colors"
            >
              {page.ctaLabel}
              <IconArrowRight size={16} aria-hidden="true" />
            </SiteLink>
          ) : null}
        </div>
      </div>
    </div>
  );
}
