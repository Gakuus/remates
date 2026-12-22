import type { Metadata } from "next";

import { container } from "@/platform/container";
import { InquiryForm } from "@/ui/features/property/inquiry-form";
import { SiteLink } from "@/ui/features/layout/site-link";
import { IconArrowRight, IconMail, IconPin } from "@/ui/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await container.useCases.getSiteContent();
  const page = content.pages.contacto;
  return {
    title: page.title,
    description: page.intro || content.settings.seoDescription,
    alternates: { canonical: "/contacto" },
  };
}

/** Contacto: consultas generales y publicación de campos (PLAN §8.7). */
export default async function ContactPage() {
  const content = await container.useCases.getSiteContent();
  const page = content.pages.contacto;
  const { settings } = content;

  return (
    <div className="bg-crema pt-24 md:pt-28">
      <div className="contenedor py-12 md:py-16">
        {page.eyebrow ? <p className="etiqueta">{page.eyebrow}</p> : null}
        <h1 className="text-titulo text-monte-950 mt-3">{page.title}</h1>
        {page.intro ? (
          <p className="text-gris-calido-600 mt-4 max-w-xl leading-relaxed">{page.intro}</p>
        ) : null}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="rounded-mas border-arena bg-crema-50 border p-6 md:p-8">
            <InquiryForm
              subject={{ type: "property", id: null }}
              heading={page.formTitle}
              intro={page.formIntro || undefined}
              defaultMessage={page.defaultMessage}
            />
          </div>

          <aside className="rounded-mas border-arena bg-beige-200 border p-6 lg:sticky lg:top-24 lg:h-fit">
            {page.sidebarEyebrow ? <p className="etiqueta">{page.sidebarEyebrow}</p> : null}
            <h2 className="font-display text-monte-950 mt-2 text-xl">{page.sidebarTitle}</h2>
            {page.sidebarText ? (
              <p className="text-tinta-suave mt-3 text-sm leading-relaxed">{page.sidebarText}</p>
            ) : null}
            {page.sidebarCtaLabel && page.sidebarCtaHref ? (
              <SiteLink
                href={page.sidebarCtaHref}
                className="border-monte/30 text-monte hover:bg-salvia-100 rounded-suave mt-5 inline-flex h-11 w-full items-center justify-center gap-2 border px-5 text-sm font-medium transition-colors"
              >
                {page.sidebarCtaLabel}
                <IconArrowRight size={16} aria-hidden="true" />
              </SiteLink>
            ) : null}

            {settings.contactEmail || settings.contactPhone || settings.contactLocation ? (
              <ul className="border-arena text-tinta-suave mt-6 space-y-2.5 border-t pt-5 text-sm">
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
                {settings.contactLocation ? (
                  <li className="inline-flex items-center gap-2">
                    <IconPin size={16} aria-hidden="true" />
                    {settings.contactLocation}
                  </li>
                ) : null}
              </ul>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
