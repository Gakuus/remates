import { z } from "zod";

/**
 * Contenido editable del sitio (CMS liviano estilo Shopify).
 *
 * Todo lo que el cliente puede personalizar sin tocar código vive acá:
 * ajustes globales, tema (paleta, colores, fuentes, radios y CSS), cabecera,
 * pie, portada (hero + secciones reordenables) y las páginas estáticas.
 * La validación Zod es la fuente de verdad en servidor; los valores por
 * defecto reproducen el sitio actual para que la migración sea transparente.
 */

export const SITE_PALETTES = ["monte", "tierra", "oliva", "pizarra", "bordo", "custom"] as const;
export type SitePalette = (typeof SITE_PALETTES)[number];

export const SITE_PALETTE_LABELS: Record<SitePalette, string> = {
  monte: "Monte",
  tierra: "Tierra",
  oliva: "Oliva",
  pizarra: "Pizarra",
  bordo: "Bordo",
  custom: "Personalizada",
};

export const SITE_FONT_PAIRS = ["editorial", "clasica", "moderna", "tecnica"] as const;
export type SiteFontPair = (typeof SITE_FONT_PAIRS)[number];

export const SITE_FONT_PAIR_LABELS: Record<SiteFontPair, string> = {
  editorial: "Editorial (Fraunces + Inter)",
  clasica: "Clásica (Playfair + DM Sans)",
  moderna: "Moderna (Space Grotesk + DM Sans)",
  tecnica: "Técnica (Space Grotesk + Inter)",
};

export const SITE_HEADING_SCALES = ["compacta", "normal", "grande"] as const;
export type SiteHeadingScale = (typeof SITE_HEADING_SCALES)[number];

export const SITE_HEADING_SCALE_LABELS: Record<SiteHeadingScale, string> = {
  compacta: "Compacta",
  normal: "Normal",
  grande: "Grande",
};

export const SITE_BODY_SCALES = ["compacto", "normal", "grande"] as const;
export type SiteBodyScale = (typeof SITE_BODY_SCALES)[number];

export const SITE_BODY_SCALE_LABELS: Record<SiteBodyScale, string> = {
  compacto: "Compacto",
  normal: "Normal",
  grande: "Grande",
};

export const SITE_RADIUS_STYLES = ["recta", "suave", "redondeada"] as const;
export type SiteRadiusStyle = (typeof SITE_RADIUS_STYLES)[number];

export const SITE_RADIUS_LABELS: Record<SiteRadiusStyle, string> = {
  recta: "Recta",
  suave: "Suave",
  redondeada: "Redondeada",
};

export const HOME_SECTION_TONES = ["crema", "beige", "monte"] as const;
export type HomeSectionTone = (typeof HOME_SECTION_TONES)[number];

export const HOME_SECTION_WIDTHS = ["estandar", "angosto", "ancho"] as const;
export type HomeSectionWidth = (typeof HOME_SECTION_WIDTHS)[number];

export const HOME_SECTION_WIDTH_LABELS: Record<HomeSectionWidth, string> = {
  estandar: "Estándar",
  angosto: "Angosto",
  ancho: "Ancho",
};

export const HOME_SECTION_SPACINGS = ["compacto", "normal", "amplio"] as const;
export type HomeSectionSpacing = (typeof HOME_SECTION_SPACINGS)[number];

export const HOME_SECTION_SPACING_LABELS: Record<HomeSectionSpacing, string> = {
  compacto: "Compacto",
  normal: "Normal",
  amplio: "Amplio",
};

export const HOME_SECTION_ALIGNMENTS = ["izquierda", "centrado"] as const;
export type HomeSectionAlignment = (typeof HOME_SECTION_ALIGNMENTS)[number];

export const HOME_SECTION_ALIGNMENT_LABELS: Record<HomeSectionAlignment, string> = {
  izquierda: "Izquierda",
  centrado: "Centrado",
};

export const HERO_LAYOUTS = ["izquierda", "centrado", "dividido"] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];

export const HERO_LAYOUT_LABELS: Record<HeroLayout, string> = {
  izquierda: "Texto a la izquierda",
  centrado: "Texto centrado",
  dividido: "Dividido (texto + imagen)",
};

export const HERO_HEIGHTS = ["compacta", "media", "completa"] as const;
export type HeroHeight = (typeof HERO_HEIGHTS)[number];

export const HERO_HEIGHT_LABELS: Record<HeroHeight, string> = {
  compacta: "Compacta",
  media: "Media",
  completa: "Pantalla completa",
};

export const HERO_IMAGE_POSITIONS = ["center", "top", "bottom"] as const;
export type HeroImagePosition = (typeof HERO_IMAGE_POSITIONS)[number];

export const HERO_IMAGE_POSITION_LABELS: Record<HeroImagePosition, string> = {
  center: "Centrada",
  top: "Arriba",
  bottom: "Abajo",
};

export const SITE_CTA_STYLES = ["primary", "secondary"] as const;
export type SiteCtaStyle = (typeof SITE_CTA_STYLES)[number];

export const HOME_SECTION_TYPES = [
  "destacados",
  "recientes",
  "remates",
  "maquinaria",
  "departamentos",
  "presentacion",
  "cta",
  "texto",
  "galeria",
  "testimonios",
  "faq",
  "video",
  "mapa",
  "banner",
] as const;
export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number];

export const HOME_SECTION_TYPE_LABELS: Record<HomeSectionType, string> = {
  destacados: "Campos destacados",
  recientes: "Recientemente publicados",
  remates: "Próximos remates",
  maquinaria: "Maquinaria reciente",
  departamentos: "Zonas / departamentos",
  presentacion: "Presentación de la empresa",
  cta: "Llamada a la acción",
  texto: "Bloque de texto libre",
  galeria: "Galería de imágenes",
  testimonios: "Testimonios",
  faq: "Preguntas frecuentes",
  video: "Video (YouTube / Vimeo)",
  mapa: "Mapa de ubicación",
  banner: "Banner con imagen",
};

/** Bloques que el editor puede agregar libremente a la portada. */
export const ADDABLE_HOME_SECTION_TYPES: HomeSectionType[] = [
  "texto",
  "galeria",
  "testimonios",
  "faq",
  "video",
  "mapa",
  "banner",
];

/** Enlaces permitidos: relativos al sitio, anclas, mail/tel o https. */
export function isSafeHref(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  if (/[\s"'<>\\]/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  if (/^(https:\/\/|mailto:|tel:)/i.test(trimmed)) return true;
  return false;
}

/** Imágenes permitidas: rutas locales (/uploads/...) o https. */
export function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  if (/[\s"'<>\\]/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (/^https:\/\//i.test(trimmed)) return true;
  return false;
}

/** URL embebible de YouTube o Vimeo; null si no es un enlace válido. */
export function videoEmbedUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0] ?? "";
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v") ?? "";
        return /^[A-Za-z0-9_-]{11}$/.test(id)
          ? `https://www.youtube-nocookie.com/embed/${id}`
          : null;
      }
      const match = url.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = url.pathname.match(/(?:^|\/)(?:video\/)?(\d{6,12})(?:\/|$)/);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function isSafeVideoUrl(value: string): boolean {
  return videoEmbedUrl(value) !== null;
}

/** URL de mapa embebible a partir de una dirección o coordenadas. */
export function mapEmbedUrl(query: string): string | null {
  const trimmed = query.trim();
  if (!trimmed) return null;
  return `https://www.google.com/maps?q=${encodeURIComponent(trimmed)}&output=embed`;
}

/**
 * El CSS personalizado solo lo edita un administrador, pero igual se filtra:
 * sin etiquetas HTML, sin importaciones ni `url()` externas para evitar
 * exfiltración de datos o cierres prematuros de la etiqueta `<style>`.
 */
export function isSafeCustomCss(value: string): boolean {
  if (value.length > 12000) return false;
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) return false;
  if (/[<>]/.test(value)) return false;
  if (
    /@import|expression\s*\(|javascript\s*:|vbscript\s*:|behavior\s*:|-moz-binding|url\s*\(/i.test(
      value,
    )
  ) {
    return false;
  }
  return true;
}

const shortText = (max: number) => z.string().trim().max(max);

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color inválido (usá formato #RRGGBB).");

const hrefSchema = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || isSafeHref(value), "Enlace inválido.");

const imageUrlSchema = z
  .union([z.string().trim().max(500), z.null()])
  .transform((value) => (value === null || value.length === 0 ? null : value))
  .refine((value) => value === null || isSafeImageUrl(value), "URL de imagen inválida.");

const linkSchema = z.object({
  label: z.string().trim().min(1, "El texto del enlace es obligatorio.").max(80),
  href: z
    .string()
    .trim()
    .min(1, "El enlace es obligatorio.")
    .max(500)
    .refine(isSafeHref, "Enlace inválido."),
});

const statSchema = z.object({
  value: shortText(40).min(1, "El valor es obligatorio."),
  label: shortText(80).min(1, "La etiqueta es obligatoria."),
});

const sectionItemSchema = z.object({
  title: shortText(140),
  subtitle: shortText(140),
  text: shortText(1000),
  imageUrl: imageUrlSchema,
  href: hrefSchema,
});

const homeSectionSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-zA-Z0-9_-]+$/, "Id de sección inválido."),
  type: z.enum(HOME_SECTION_TYPES),
  enabled: z.boolean(),
  eyebrow: shortText(120),
  title: shortText(200),
  description: shortText(1500),
  body: shortText(3000),
  ctaLabel: shortText(80),
  ctaHref: hrefSchema,
  secondaryCtaLabel: shortText(80),
  secondaryCtaHref: hrefSchema,
  tone: z.enum(HOME_SECTION_TONES),
  imageUrl: imageUrlSchema,
  stats: z.array(statSchema).max(8),
  width: z.enum(HOME_SECTION_WIDTHS).default("estandar"),
  spacing: z.enum(HOME_SECTION_SPACINGS).default("normal"),
  alignment: z.enum(HOME_SECTION_ALIGNMENTS).default("izquierda"),
  customClass: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-zA-Z0-9 _-]*$/, "Clase inválida (solo letras, números, guiones y espacios).")
    .default(""),
  items: z.array(sectionItemSchema).max(12).default([]),
  videoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => value === "" || isSafeVideoUrl(value),
      "Enlace de video inválido (solo YouTube o Vimeo).",
    )
    .default(""),
  mapQuery: shortText(200).default(""),
});

const siteContentSchema = z.object({
  settings: z.object({
    siteName: shortText(80).min(1, "El nombre del sitio es obligatorio."),
    seoTitle: shortText(200).min(1, "El título SEO es obligatorio."),
    seoDescription: shortText(500).min(1, "La descripción SEO es obligatoria."),
    contactEmail: shortText(254).refine(
      (value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "Email inválido.",
    ),
    contactPhone: shortText(80),
    contactLocation: shortText(120),
    whatsapp: shortText(40).refine(
      (value) => value === "" || value.replace(/\D/g, "").length >= 8,
      "Ingresá al menos 8 dígitos de WhatsApp.",
    ),
    whatsappMessage: shortText(300),
  }),
  theme: z.object({
    palette: z.enum(SITE_PALETTES),
    custom: z.object({
      primary: hexColorSchema,
      primaryDark: hexColorSchema,
      accent: hexColorSchema,
      soft: hexColorSchema,
      background: hexColorSchema,
    }),
    typography: z.object({
      fontPair: z.enum(SITE_FONT_PAIRS),
      headingScale: z.enum(SITE_HEADING_SCALES),
      bodyScale: z.enum(SITE_BODY_SCALES),
    }),
    radius: z.enum(SITE_RADIUS_STYLES),
    customCss: z
      .string()
      .max(12000, "El CSS es demasiado largo.")
      .refine(isSafeCustomCss, "CSS no permitido: evitá etiquetas, @import o url()."),
  }),
  header: z.object({
    links: z.array(linkSchema).max(10),
    ctaLabel: shortText(80),
    ctaHref: hrefSchema,
    ctaStyle: z.enum(SITE_CTA_STYLES),
    logoUrl: imageUrlSchema,
    sticky: z.boolean(),
    transparentOnHome: z.boolean(),
    announcement: z.object({
      enabled: z.boolean(),
      text: shortText(160),
      href: hrefSchema,
    }),
  }),
  footer: z.object({
    description: shortText(500),
    columns: z
      .array(
        z.object({
          title: shortText(60).min(1, "El título de la columna es obligatorio."),
          links: z.array(linkSchema).max(12),
        }),
      )
      .max(5),
    social: z.array(linkSchema).max(8),
    showAdminLink: z.boolean(),
    legal: shortText(200),
    note: shortText(200),
  }),
  home: z.object({
    hero: z.object({
      eyebrow: shortText(120),
      title: shortText(200).min(1, "El título del hero es obligatorio."),
      subtitle: shortText(500),
      backgroundImageUrl: imageUrlSchema,
      searchEnabled: z.boolean(),
      layout: z.enum(HERO_LAYOUTS),
      height: z.enum(HERO_HEIGHTS),
      overlayOpacity: z.number().int().min(0).max(90),
      imagePosition: z.enum(HERO_IMAGE_POSITIONS),
      ctaLabel: shortText(80),
      ctaHref: hrefSchema,
      secondaryCtaLabel: shortText(80),
      secondaryCtaHref: hrefSchema,
    }),
    sections: z.array(homeSectionSchema).max(20),
  }),
  pages: z.object({
    nosotros: z.object({
      eyebrow: shortText(120),
      title: shortText(200).min(1, "El título es obligatorio."),
      intro: shortText(700),
      body: shortText(4000),
      imageUrl: imageUrlSchema,
      ctaLabel: shortText(80),
      ctaHref: hrefSchema,
    }),
    publicar: z.object({
      eyebrow: shortText(120),
      title: shortText(200).min(1, "El título es obligatorio."),
      intro: shortText(700),
      steps: z
        .array(
          z.object({
            title: shortText(100).min(1, "El título del paso es obligatorio."),
            text: shortText(500),
          }),
        )
        .max(8),
      checklistTitle: shortText(120),
      checklist: z.array(shortText(200)).max(16),
      ctaLabel: shortText(80),
      ctaHref: hrefSchema,
    }),
    contacto: z.object({
      eyebrow: shortText(120),
      title: shortText(200).min(1, "El título es obligatorio."),
      intro: shortText(700),
      formTitle: shortText(120),
      formIntro: shortText(300),
      defaultMessage: shortText(500),
      sidebarEyebrow: shortText(120),
      sidebarTitle: shortText(120),
      sidebarText: shortText(600),
      sidebarCtaLabel: shortText(80),
      sidebarCtaHref: hrefSchema,
    }),
  }),
});

export type SiteLink = z.infer<typeof linkSchema>;
export type SectionItem = z.infer<typeof sectionItemSchema>;
export type HomeSection = z.infer<typeof homeSectionSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;
export type SiteTheme = SiteContent["theme"];
export type SiteCustomPalette = SiteTheme["custom"];
export type SiteContentParseResult =
  { ok: true; content: SiteContent } | { ok: false; error: string };

function emptySection(
  overrides: Partial<HomeSection> & Pick<HomeSection, "id" | "type" | "title">,
): HomeSection {
  return {
    enabled: true,
    eyebrow: "",
    description: "",
    body: "",
    ctaLabel: "",
    ctaHref: "",
    secondaryCtaLabel: "",
    secondaryCtaHref: "",
    tone: "crema",
    imageUrl: null,
    stats: [],
    width: "estandar",
    spacing: "normal",
    alignment: "izquierda",
    customClass: "",
    items: [],
    videoUrl: "",
    mapQuery: "",
    ...overrides,
  };
}

/** Crea un bloque nuevo con contenido de ejemplo listo para editar. */
export function createHomeSection(type: HomeSectionType, id: string): HomeSection {
  const base = emptySection({ id, type, title: HOME_SECTION_TYPE_LABELS[type] });

  switch (type) {
    case "texto":
      return {
        ...base,
        eyebrow: "Novedades",
        title: "Nuevo bloque de texto",
        body: "Contá acá lo que quieras destacar. Podés usar varios párrafos y enlaces.",
      };
    case "galeria":
      return {
        ...base,
        eyebrow: "Galería",
        title: "Galería de imágenes",
        description: "Subí fotos y agregá un epígrafe a cada una.",
      };
    case "testimonios":
      return {
        ...base,
        eyebrow: "Testimonios",
        title: "Lo que dicen nuestros clientes",
        items: [
          {
            title: "Nombre del cliente",
            subtitle: "Productor en Durazno",
            text: "Contá acá la experiencia de quien trabajó con ustedes.",
            imageUrl: null,
            href: "",
          },
        ],
      };
    case "faq":
      return {
        ...base,
        eyebrow: "Preguntas frecuentes",
        title: "Antes de consultar",
        items: [
          {
            title: "¿Cómo publico mi campo?",
            subtitle: "",
            text: "Escribinos desde la página de contacto y te acompañamos en todo el proceso.",
            imageUrl: null,
            href: "",
          },
          {
            title: "¿Los precios están en dólares?",
            subtitle: "",
            text: "Sí, los valores publicados se expresan en dólares estadounidenses (USD).",
            imageUrl: null,
            href: "",
          },
        ],
      };
    case "video":
      return {
        ...base,
        eyebrow: "Video",
        title: "Conocé el campo en video",
        description: "Pegá un enlace de YouTube o Vimeo para mostrarlo acá.",
      };
    case "mapa":
      return {
        ...base,
        eyebrow: "Ubicación",
        title: "Dónde estamos",
        description: "Escribí una dirección o coordenadas para ubicar el mapa.",
        mapQuery: "Montevideo, Uruguay",
      };
    case "banner":
      return {
        ...base,
        eyebrow: "Destacado",
        title: "Tu campo en el centro de la escena",
        description: "Un banner con imagen de fondo para destacar una campaña o propiedad.",
        ctaLabel: "Publicá tu campo",
        ctaHref: "/publicar",
        tone: "monte",
      };
    default:
      return base;
  }
}

/** Contenido inicial: replica exactamente el sitio actual. */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  settings: {
    siteName: "Campos del Uruguay",
    seoTitle: "Campos del Uruguay — Campos y terrenos rurales a la venta",
    seoDescription:
      "Campos y terrenos rurales a la venta en Uruguay. Descubrí propiedades agrícolas, ganaderas y mixtas por departamento, superficie y precio.",
    contactEmail: "hola@camposdeluruguay.uy",
    contactPhone: "+598 2900 0000",
    contactLocation: "Montevideo, Uruguay",
    whatsapp: "",
    whatsappMessage: "Hola, quiero consultar por un campo.",
  },
  theme: {
    palette: "monte",
    custom: {
      primary: "#2f4a3c",
      primaryDark: "#1b2a23",
      accent: "#6b7a4f",
      soft: "#a3b18a",
      background: "#f6f1e7",
    },
    typography: {
      fontPair: "editorial",
      headingScale: "normal",
      bodyScale: "normal",
    },
    radius: "suave",
    customCss: "",
  },
  header: {
    links: [
      { label: "Campos", href: "/campos" },
      { label: "Remates", href: "/remates" },
      { label: "Maquinaria", href: "/maquinaria" },
      { label: "Zonas", href: "/departamentos" },
      { label: "Nosotros", href: "/nosotros" },
      { label: "Contacto", href: "/contacto" },
    ],
    ctaLabel: "Publicá tu campo",
    ctaHref: "/publicar",
    ctaStyle: "secondary",
    logoUrl: null,
    sticky: true,
    transparentOnHome: true,
    announcement: {
      enabled: false,
      text: "",
      href: "",
    },
  },
  footer: {
    description:
      "Publicación y comercialización de campos y terrenos rurales en todo el territorio uruguayo.",
    columns: [
      {
        title: "Explorar",
        links: [
          { label: "Todos los campos", href: "/campos" },
          { label: "Campos agrícolas", href: "/campos?tipo=agricola" },
          { label: "Campos ganaderos", href: "/campos?tipo=ganadero" },
          { label: "Campos mixtos", href: "/campos?tipo=mixto" },
          { label: "Más de 500 ha", href: "/campos?ha_min=500" },
        ],
      },
      {
        title: "Empresa",
        links: [
          { label: "Nosotros", href: "/nosotros" },
          { label: "Publicá tu campo", href: "/publicar" },
          { label: "Contacto", href: "/contacto" },
        ],
      },
      {
        title: "Contacto",
        links: [
          { label: "hola@camposdeluruguay.uy", href: "mailto:hola@camposdeluruguay.uy" },
          { label: "+598 2900 0000", href: "tel:+59829000000" },
          { label: "Montevideo, Uruguay", href: "/contacto" },
        ],
      },
      {
        title: "Zonas",
        links: [
          { label: "Artigas", href: "/departamentos/artigas" },
          { label: "Canelones", href: "/departamentos/canelones" },
          { label: "Cerro Largo", href: "/departamentos/cerro-largo" },
          { label: "Colonia", href: "/departamentos/colonia" },
          { label: "Durazno", href: "/departamentos/durazno" },
          { label: "Flores", href: "/departamentos/flores" },
        ],
      },
    ],
    social: [],
    showAdminLink: true,
    legal: "© {year} Campos del Uruguay. Todos los derechos reservados.",
    note: "Valores expresados en dólares estadounidenses (USD).",
  },
  home: {
    hero: {
      eyebrow: "Campos y terrenos rurales · Uruguay",
      title: "El campo uruguayo, publicado con criterio.",
      subtitle:
        "Propiedades rurales seleccionadas: ubicación, superficie y precio, con fotografía a la altura.",
      backgroundImageUrl: null,
      searchEnabled: true,
      layout: "izquierda",
      height: "media",
      overlayOpacity: 55,
      imagePosition: "center",
      ctaLabel: "",
      ctaHref: "",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
    },
    sections: [
      emptySection({
        id: "destacados",
        type: "destacados",
        eyebrow: "Selección",
        title: "Campos destacados",
        description:
          "Propiedades que consideramos destacadas por su ubicación, superficie o estado.",
        ctaLabel: "Ver todos",
        ctaHref: "/campos?orden=recientes",
        tone: "crema",
      }),
      emptySection({
        id: "recientes",
        type: "recientes",
        eyebrow: "Novedades",
        title: "Recientemente publicados",
        description: "Las últimas incorporaciones al catálogo.",
        ctaLabel: "Ver todos",
        ctaHref: "/campos?orden=recientes",
        tone: "beige",
      }),
      emptySection({
        id: "remates",
        type: "remates",
        eyebrow: "Agenda",
        title: "Próximos remates",
        description: "Remates ganaderos y rurales por venir: fecha, lugar, rematador y base.",
        ctaLabel: "Ver todos",
        ctaHref: "/remates",
        tone: "crema",
      }),
      emptySection({
        id: "maquinaria",
        type: "maquinaria",
        eyebrow: "Equipamiento",
        title: "Maquinaria reciente",
        description: "Tractores, cosechadoras y equipos publicados con datos de uso reales.",
        ctaLabel: "Ver todos",
        ctaHref: "/maquinaria",
        tone: "beige",
      }),
      emptySection({
        id: "departamentos",
        type: "departamentos",
        eyebrow: "Zonas",
        title: "Explorá por departamento",
        description: "Cada departamento con su cantidad de campos disponibles.",
        tone: "crema",
      }),
      emptySection({
        id: "presentacion",
        type: "presentacion",
        eyebrow: "La empresa",
        title: "Una marca especializada en campos uruguayos",
        description:
          "Trabajamos exclusivamente con propiedades rurales: conocemos el territorio, los tipos de suelo, las mejoras y lo que hace que un campo valga la pena. Cada publicación se presenta con fotografía, ubicación y datos verificados.",
        body: "",
        ctaLabel: "Conocé más sobre nosotros",
        ctaHref: "/nosotros",
        tone: "monte",
        stats: [
          { value: "{campos}", label: "Campos publicados" },
          { value: "{departamentos}", label: "Departamentos" },
          { value: "USD", label: "Moneda de publicación" },
          { value: "100%", label: "Enfocados en el campo" },
        ],
      }),
      emptySection({
        id: "cta",
        type: "cta",
        title: "¿Buscás un campo o querés publicar uno?",
        description:
          "Escribinos y te respondemos con las opciones disponibles o con el proceso de publicación.",
        ctaLabel: "Consultar por un campo",
        ctaHref: "/contacto",
        secondaryCtaLabel: "Publicá tu campo",
        secondaryCtaHref: "/publicar",
        tone: "beige",
      }),
    ],
  },
  pages: {
    nosotros: {
      eyebrow: "Nosotros",
      title: "Una marca especializada en campos uruguayos",
      intro:
        "Trabajamos exclusivamente con propiedades rurales. Conocemos el territorio, los tipos de suelo, las mejoras y lo que hace que un campo valga la pena.",
      body: "Cada publicación se presenta con fotografía, ubicación y datos verificados para que quien esté buscando un campo pueda decidir con información real.\n\nAcompañamos todo el proceso: desde la primera consulta hasta la visita a la propiedad y el cierre de la operación.",
      imageUrl: null,
      ctaLabel: "Ver campos disponibles",
      ctaHref: "/campos",
    },
    publicar: {
      eyebrow: "Publicá tu campo",
      title: "Sumá tu propiedad al catálogo",
      intro:
        "Publicamos campos rurales seleccionados de todo el Uruguay. El proceso es asistido: vos contás el campo, nosotros preparamos la ficha completa.",
      steps: [
        {
          title: "Escribinos",
          text: "Contanos dónde está el campo, cuántas hectáreas tiene y cómo es el terreno.",
        },
        {
          title: "Armamos la ficha",
          text: "Visitamos la propiedad, tomamos fotos y preparamos la publicación completa.",
        },
        {
          title: "Publicamos",
          text: "Tu campo queda en el catálogo, filtrable por departamento, superficie y tipo.",
        },
      ],
      checklistTitle: "Qué necesitamos saber",
      checklist: [
        "Departamento y localidad",
        "Superficie en hectáreas",
        "Tipo de uso (agrícola, ganadero o mixto)",
        "Acceso, agua y mejoras existentes",
      ],
      ctaLabel: "Consultar por publicar mi campo",
      ctaHref: "/contacto",
    },
    contacto: {
      eyebrow: "Contacto",
      title: "Consultas y publicaciones",
      intro:
        "Escribinos para conocer un campo del catálogo o para sumar tu propiedad. Respondemos dentro de las 24 h hábiles.",
      formTitle: "Envianos tu consulta",
      formIntro: "Contanos qué estás buscando o qué campo querés publicar.",
      defaultMessage: "Hola, quiero consultar por un campo del catálogo.",
      sidebarEyebrow: "¿Sos dueño de un campo?",
      sidebarTitle: "Publicá tu propiedad",
      sidebarText:
        "Sumamos tu campo al catálogo con fotografías, ubicación y datos productivos para que lo vean compradores en todo el país.",
      sidebarCtaLabel: "Publicá tu campo",
      sidebarCtaHref: "/publicar",
    },
  },
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Mezcla profunda de defaults con contenido guardado (tolerancia a versiones). */
function mergeWithDefaults(defaults: unknown, value: unknown): unknown {
  if (Array.isArray(defaults)) {
    return Array.isArray(value) ? value : defaults;
  }
  if (defaults !== null && typeof defaults === "object") {
    if (value === null || typeof value !== "object" || Array.isArray(value)) return defaults;
    const source = value as Record<string, unknown>;
    const defaultRecord = defaults as Record<string, unknown>;
    const merged: Record<string, unknown> = {};
    for (const key of Object.keys(defaultRecord)) {
      merged[key] = mergeWithDefaults(defaultRecord[key], source[key]);
    }
    return merged;
  }
  return value === undefined ? defaults : value;
}

/** Valida y normaliza el payload que envía el editor (server action). */
export function parseSiteContent(input: unknown): SiteContentParseResult {
  const result = siteContentSchema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.length ? issue.path.join(".") : "";
    const message = issue?.message ?? "Datos inválidos.";
    return { ok: false, error: path ? `${message} (${path})` : message };
  }
  return { ok: true, content: result.data };
}

/**
 * Interpreta lo guardado en la base: completa campos nuevos con los
 * defaults y valida. Si algo quedó corrupto, vuelve al contenido por defecto.
 */
export function parseStoredSiteContent(raw: unknown): SiteContent {
  const merged = mergeWithDefaults(DEFAULT_SITE_CONTENT, raw);
  const result = siteContentSchema.safeParse(merged);
  return result.success ? result.data : clone(DEFAULT_SITE_CONTENT);
}

/** Copia segura del contenido por defecto para no mutar la constante. */
export function defaultSiteContent(): SiteContent {
  return clone(DEFAULT_SITE_CONTENT);
}

export function formatFooterLegal(template: string, year = new Date().getFullYear()): string {
  return template.replaceAll("{year}", String(year));
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function rgbToHex(rgb: [number, number, number]): string {
  return `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

function mixHex(from: string, to: string, amount: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return rgbToHex([
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount,
  ]);
}

/**
 * Variables CSS derivadas de la paleta personalizada (tokens seguros #RRGGBB).
 * Se aplican inline en <html> sólo cuando theme.palette === "custom".
 */
export function customPaletteCssVariables(custom: SiteCustomPalette): Record<string, string> {
  return {
    "--color-monte-950": custom.primaryDark,
    "--color-monte-900": mixHex(custom.primaryDark, custom.primary, 0.35),
    "--color-monte": custom.primary,
    "--color-monte-600": mixHex(custom.primary, "#ffffff", 0.14),
    "--color-monte-400": mixHex(custom.primary, "#ffffff", 0.42),
    "--color-oliva": custom.accent,
    "--color-oliva-600": mixHex(custom.accent, "#000000", 0.18),
    "--color-oliva-300": mixHex(custom.accent, "#ffffff", 0.32),
    "--color-salvia": custom.soft,
    "--color-salvia-300": mixHex(custom.soft, "#ffffff", 0.28),
    "--color-salvia-100": mixHex(custom.soft, "#ffffff", 0.68),
    "--color-crema": custom.background,
    "--color-crema-50": mixHex(custom.background, "#ffffff", 0.6),
    "--color-beige": mixHex(custom.background, "#000000", 0.05),
    "--color-beige-200": mixHex(custom.background, "#000000", 0.025),
    "--color-beige-100": mixHex(custom.background, "#000000", 0.012),
  };
}
