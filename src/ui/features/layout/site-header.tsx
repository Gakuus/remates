"use client";

import { usePathname } from "next/navigation";

import type { SiteContent } from "@/application/dtos/site-content";
import { Button } from "@/ui/components/button";
import { SiteLink as SiteAnchor } from "@/ui/features/layout/site-link";
import { MobileMenu } from "@/ui/features/layout/mobile-menu";

interface SiteHeaderProps {
  content: SiteContent;
}

/**
 * Header de la marca: configurable desde /admin/diseno (logo, menú, CTA,
 * barra de anuncios, fijo o transparente sobre la portada).
 */
export function SiteHeader({ content }: SiteHeaderProps) {
  const { settings, header } = content;
  const pathname = usePathname();
  const onHome = pathname === "/";
  const transparent = onHome && header.transparentOnHome;
  const hasCta = header.ctaLabel.trim().length > 0 && header.ctaHref.trim().length > 0;
  const hasAnnouncement = header.announcement.enabled && header.announcement.text.trim().length > 0;

  const wrapper = transparent
    ? "absolute inset-x-0 top-0 z-40"
    : `${
        header.sticky ? "sticky top-0" : "relative"
      } z-40 border-monte/10 border-b bg-crema/90 backdrop-blur`;
  const brand = transparent ? "text-crema-50 hover:opacity-80" : "text-monte hover:opacity-80";
  const navLink = transparent
    ? "text-crema-50/85 hover:text-crema-50"
    : "text-gris-calido-600 hover:text-monte";

  const ctaClass = transparent
    ? header.ctaStyle === "primary"
      ? "border-transparent bg-crema-50 text-monte-950 hover:bg-salvia-100"
      : "border-crema-50/40 text-crema-50 hover:border-crema-50/70 hover:bg-crema-50/10"
    : "";

  return (
    <header className={wrapper}>
      {hasAnnouncement ? (
        <div
          className={
            transparent
              ? "bg-monte-950/80 text-crema-50 backdrop-blur-sm"
              : "bg-monte text-crema-50"
          }
        >
          <div className="contenedor flex min-h-9 items-center justify-center py-2 text-center text-xs md:text-sm">
            {header.announcement.href ? (
              <SiteAnchor
                href={header.announcement.href}
                className="underline-offset-4 hover:underline"
              >
                {header.announcement.text}
              </SiteAnchor>
            ) : (
              <span>{header.announcement.text}</span>
            )}
          </div>
        </div>
      ) : null}

      <div className="contenedor flex h-16 items-center justify-between gap-6 md:h-20">
        <SiteAnchor
          href="/"
          aria-label={settings.siteName}
          className={`rounded-suave inline-flex shrink-0 items-center gap-2 transition-opacity ${brand}`}
        >
          {header.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={header.logoUrl}
              alt={settings.siteName}
              className="h-9 w-auto max-w-[11rem] object-contain md:h-11"
            />
          ) : (
            <span className="font-display text-lg font-semibold tracking-tight md:text-xl">
              {settings.siteName}
            </span>
          )}
        </SiteAnchor>

        <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
          {header.links.map((item) => (
            <SiteAnchor
              key={`${item.href}-${item.label}`}
              href={item.href}
              className={`text-sm transition-colors ${navLink}`}
            >
              {item.label}
            </SiteAnchor>
          ))}
        </nav>

        {hasCta ? (
          <div className="hidden md:block">
            <SiteAnchor href={header.ctaHref}>
              <Button
                variant={transparent ? "secondary" : header.ctaStyle}
                size="sm"
                className={ctaClass}
              >
                {header.ctaLabel}
              </Button>
            </SiteAnchor>
          </div>
        ) : null}

        <MobileMenu
          nav={header.links}
          tone={transparent ? "cream" : "monte"}
          ctaLabel={hasCta ? header.ctaLabel : undefined}
          ctaHref={hasCta ? header.ctaHref : undefined}
        />
      </div>
    </header>
  );
}
