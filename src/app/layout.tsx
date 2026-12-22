import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, Inter, Playfair_Display, Space_Grotesk } from "next/font/google";

import { customPaletteCssVariables, isSafeCustomCss } from "@/application/dtos/site-content";
import { siteUrl } from "@/infrastructure/config/env";
import { container } from "@/platform/container";
import { SiteHeader } from "@/ui/features/layout/site-header";
import { SiteFooter } from "@/ui/features/layout/site-footer";
import { WhatsAppFloat } from "@/ui/features/layout/whatsapp-float";
import { JsonLd } from "@/ui/components/json-ld";
import { organizationJsonLd } from "@/adapters/presentation/seo-presenter";
import "@/ui/styles/globals.css";

export const dynamic = "force-dynamic";

/** Fuentes disponibles para las combinaciones tipográficas del panel. */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const content = await container.useCases.getSiteContent();
  const siteName = content.settings.siteName;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: content.settings.seoTitle,
      template: `%s | ${siteName}`,
    },
    description: content.settings.seoDescription,
    openGraph: {
      type: "website",
      locale: "es_UY",
      siteName,
      images: [{ url: "/og-default.png", width: 1200, height: 630 }],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#2f4a3c",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await container.useCases.getSiteContent();
  const { settings, theme } = content;
  const customStyle =
    theme.palette === "custom"
      ? (customPaletteCssVariables(theme.custom) as CSSProperties)
      : undefined;
  const customCss = isSafeCustomCss(theme.customCss) ? theme.customCss : "";

  return (
    <html
      lang="es-UY"
      data-palette={theme.palette}
      data-font-pair={theme.typography.fontPair}
      data-heading-scale={theme.typography.headingScale}
      data-body-scale={theme.typography.bodyScale}
      data-radius={theme.radius}
      style={customStyle}
      className={`${fraunces.variable} ${inter.variable} ${playfair.variable} ${dmSans.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        {customCss ? (
          <style id="site-custom-css" dangerouslySetInnerHTML={{ __html: customCss }} />
        ) : null}
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <JsonLd data={organizationJsonLd({ siteName: settings.siteName, url: siteUrl })} />
        <a
          href="#contenido"
          className="focus:rounded-suave focus:bg-monte focus:text-crema-50 sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:text-sm"
        >
          Saltar al contenido
        </a>
        <SiteHeader content={content} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <SiteFooter content={content} />
        <WhatsAppFloat phone={settings.whatsapp} message={settings.whatsappMessage} />
      </body>
    </html>
  );
}
