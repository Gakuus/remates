import type { Metadata } from "next";

import { container } from "@/platform/container";
import { SiteLink } from "@/ui/features/layout/site-link";
import { IconArrowRight, IconMail, IconPin } from "@/ui/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await container.useCases.getSiteContent();
  const page = content.pages.nosotros;
  return {
    title: page.title,
    description: page.intro || content.settings.seoDescription,
    alternates: { canonical: "/nosotros" },
  };
}

export default async function AboutPage() {
  const content = await container.useCases.getSiteContent();
  const page = content.pages.nosotros;
  const { settings } = content;
  const paragraphs = page.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="bg-crema pt-24 md:pt-28">
      <div className="contenedor py-12 md:py-16">
        {page.eyebrow ? <p className="etiqueta">{page.eyebrow}</p> : null}
        <h1 className="text-titulo text-monte-950 mt-3 max-w-3xl">{page.title}</h1>
        {page.intro ? (
          <p className="text-gris-calido-600 mt-4 max-w-2xl text-lg leading-relaxed">
            {page.intro}
          </p>
        ) : null}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            {page.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={page.imageUrl}
                alt={page.title}
                className="rounded-mas border-arena mb-8 h-auto w-full border object-cover"
              />
            ) : null}

            {paragraphs.length > 0 ? (
              <div className="text-tinta-suave max-w-2xl space-y-4 leading-relaxed">
                {paragraphs.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : null}

            {page.ctaLabel && page.ctaHref ? (
              <SiteLink
                href={page.ctaHref}
                className="rounded-suave bg-monte text-crema-50 hover:bg-monte-600 mt-8 inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold transition-colors"
              >
                {page.ctaLabel}
                <IconArrowRight size={16} aria-hidden="true" />
              </SiteLink>
            ) : null}
          </div>

          <aside className="rounded-mas border-arena bg-beige-200 h-fit border p-6 lg:sticky lg:top-24">
            <p className="etiqueta">Contacto</p>
            <h2 className="font-display text-monte-950 mt-2 text-xl">
              {settings.contactLocation || "Escribinos"}
            </h2>
            <ul className="text-tinta-suave mt-4 space-y-3 text-sm">
              {settings.contactEmail ? (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="hover:text-monte inline-flex items-center gap-2 hover:underline"
                  >
                    <IconMail size={16} aria-hidden="true" />
                    {settings.contactEmail}
                  </a>
                </li>
              ) : null}
              {settings.contactPhone ? (
                <li className="inline-flex items-center gap-2">
                  <IconPin size={16} aria-hidden="true" />
                  {settings.contactPhone}
                </li>
              ) : null}
            </ul>
            <SiteLink
              href="/contacto"
              className="border-monte/30 text-monte hover:bg-salvia-100 rounded-suave mt-5 inline-flex h-11 w-full items-center justify-center gap-2 border px-5 text-sm font-medium transition-colors"
            >
              Ir a contacto
              <IconArrowRight size={16} aria-hidden="true" />
            </SiteLink>
          </aside>
        </div>
      </div>
    </div>
  );
}
