import Link from "next/link";

import { formatFooterLegal, type SiteContent } from "@/application/dtos/site-content";
import { SiteLink } from "@/ui/features/layout/site-link";

interface SiteFooterProps {
  content: SiteContent;
}

export function SiteFooter({ content }: SiteFooterProps) {
  const { settings, footer } = content;
  const columns = footer.columns.filter((col) => col.links.length > 0 || col.title.trim());

  return (
    <footer className="bg-monte-950 text-salvia-300">
      <div className="contenedor py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-display text-crema-50 text-xl font-semibold">{settings.siteName}</p>
            {footer.description ? (
              <p className="mt-3 max-w-xs text-sm leading-relaxed">{footer.description}</p>
            ) : null}

            {footer.social.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {footer.social.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <SiteLink
                      href={link.href}
                      className="border-crema-50/20 text-crema-50/90 hover:border-crema-50/60 hover:bg-crema-50/10 rounded-full border px-3 py-1.5 text-xs transition-colors"
                    >
                      {link.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {columns.length > 0 ? (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 lg:grid-cols-4">
              {columns.map((col, index) => (
                <nav key={`${col.title}-${index}`} aria-label={col.title}>
                  <h3 className="text-salvia mb-4 text-xs font-semibold tracking-widest uppercase">
                    {col.title}
                  </h3>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={`${link.href}-${link.label}`}>
                        <SiteLink
                          href={link.href}
                          className="hover:text-crema-50 text-sm transition-colors"
                        >
                          {link.label}
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          ) : null}
        </div>

        <div className="border-crema-50/10 mt-14 flex flex-col gap-3 border-t pt-6 text-xs md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {footer.legal ? <p>{formatFooterLegal(footer.legal)}</p> : null}
            {footer.note ? <p>{footer.note}</p> : null}
          </div>
          {footer.showAdminLink ? (
            <Link
              href="/admin"
              className="text-salvia/70 hover:text-salvia-300 transition-colors"
              aria-label="Acceso reservado al equipo"
            >
              Administración
            </Link>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
