import { describe, expect, it, vi } from "vitest";

import {
  ADDABLE_HOME_SECTION_TYPES,
  DEFAULT_SITE_CONTENT,
  createHomeSection,
  customPaletteCssVariables,
  defaultSiteContent,
  formatFooterLegal,
  isSafeCustomCss,
  isSafeHref,
  isSafeImageUrl,
  mapEmbedUrl,
  parseSiteContent,
  parseStoredSiteContent,
  videoEmbedUrl,
  type SiteContent,
} from "@/application/dtos/site-content";
import { InMemorySiteContentRepository } from "@/adapters/persistence/in-memory-repositories";
import {
  createGetSiteContent,
  createUpdateSiteContent,
} from "@/application/use-cases/site-content";

function editedContent(): SiteContent {
  const content = defaultSiteContent();
  content.settings.siteName = "Campos del Litoral";
  content.theme.palette = "tierra";
  content.home.hero.title = "Nuevo título de portada";
  content.home.sections = content.home.sections.filter((section) => section.id !== "remates");
  content.pages.contacto.title = "Hablemos";
  return content;
}

describe("site content :: validación", () => {
  it("acepta el contenido por defecto y el editado", () => {
    expect(parseSiteContent(DEFAULT_SITE_CONTENT).ok).toBe(true);
    expect(parseSiteContent(editedContent()).ok).toBe(true);
  });

  it("rechaza enlaces peligrosos (javascript:, data:, //)", () => {
    const content = defaultSiteContent();
    content.header.links[0]!.href = "javascript:alert(1)";
    const result = parseSiteContent(content);
    expect(result.ok).toBe(false);

    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("data:text/html,hola")).toBe(false);
    expect(isSafeHref("//evil.com")).toBe(false);
    expect(isSafeHref("/campos?tipo=ganadero")).toBe(true);
    expect(isSafeHref("mailto:hola@ejemplo.com")).toBe(true);
    expect(isSafeHref("https://ejemplo.com")).toBe(true);
  });

  it("rechaza URLs de imagen no permitidas", () => {
    const content = defaultSiteContent();
    content.home.hero.backgroundImageUrl = "data:image/svg+xml,<svg />";
    expect(parseSiteContent(content).ok).toBe(false);

    expect(isSafeImageUrl("/uploads/site/site/foto.webp")).toBe(true);
    expect(isSafeImageUrl("https://cdn.ejemplo.com/foto.jpg")).toBe(true);
    expect(isSafeImageUrl("//evil.com/foto.jpg")).toBe(false);
    expect(isSafeImageUrl("javascript:alert(1)")).toBe(false);
  });

  it("rechaza títulos obligatorios vacíos y paletas inexistentes", () => {
    const sinTitulo = defaultSiteContent();
    sinTitulo.home.hero.title = "   ";
    expect(parseSiteContent(sinTitulo).ok).toBe(false);

    const paletaInvalida = defaultSiteContent() as unknown as Record<string, unknown>;
    (paletaInvalida.theme as { palette: string }).palette = "neon";
    expect(parseSiteContent(paletaInvalida).ok).toBe(false);
  });

  it("completa campos faltantes de contenido guardado con los defaults", () => {
    const stored = parseStoredSiteContent({ settings: { siteName: "Otro nombre" } });
    expect(stored.settings.siteName).toBe("Otro nombre");
    expect(stored.settings.seoDescription).toBe(DEFAULT_SITE_CONTENT.settings.seoDescription);
    expect(stored.home.sections.length).toBe(DEFAULT_SITE_CONTENT.home.sections.length);
  });

  it("formatea el año en el texto legal", () => {
    expect(formatFooterLegal("© {year} Marca", 2030)).toBe("© 2030 Marca");
  });

  it("valida colores hexadecimales y CSS personalizado seguro", () => {
    const content = defaultSiteContent();
    content.theme.palette = "custom";
    content.theme.custom.primary = "#123456";
    expect(parseSiteContent(content).ok).toBe(true);

    content.theme.custom.primary = "red; background:url(javascript:alert(1))";
    expect(parseSiteContent(content).ok).toBe(false);

    const safeCss = defaultSiteContent();
    safeCss.theme.customCss = "#seccion-cta { background: #f3eadc; }";
    expect(parseSiteContent(safeCss).ok).toBe(true);

    for (const unsafe of [
      "</style><script>alert(1)</script>",
      "@import url('https://evil.com/x.css');",
      "body { background: url(https://evil.com/x.png); }",
      "div { behavior: url(x.htc); }",
    ]) {
      const next = defaultSiteContent();
      next.theme.customCss = unsafe;
      expect(parseSiteContent(next).ok).toBe(false);
    }

    expect(isSafeCustomCss("a { color: #2f4a3c; }")).toBe(true);
    expect(isSafeCustomCss("a { background: url(x); }")).toBe(false);
  });

  it("valida videos embebidos y mapas desde dominios permitidos", () => {
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(videoEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(videoEmbedUrl("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789",
    );
    expect(videoEmbedUrl("https://evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(videoEmbedUrl("javascript:alert(1)")).toBeNull();

    expect(mapEmbedUrl("Durazno, Uruguay")).toBe(
      "https://www.google.com/maps?q=Durazno%2C%20Uruguay&output=embed",
    );

    const withVideo = defaultSiteContent();
    const video = createHomeSection("video", "mi-video");
    video.videoUrl = "https://evil.com/embed/1";
    withVideo.home.sections.push(video);
    expect(parseSiteContent(withVideo).ok).toBe(false);

    video.videoUrl = "https://youtu.be/dQw4w9WgXcQ";
    expect(parseSiteContent(withVideo).ok).toBe(true);
  });

  it("crea bloques nuevos con contenido inicial editable", () => {
    for (const type of ADDABLE_HOME_SECTION_TYPES) {
      const section = createHomeSection(type, `bloque-${type}`);
      expect(section.type).toBe(type);
      expect(section.enabled).toBe(true);
      expect(section.title.length).toBeGreaterThan(0);
    }
    const faq = createHomeSection("faq", "preguntas");
    expect(faq.items.length).toBeGreaterThan(0);
    expect(
      parseSiteContent({
        ...defaultSiteContent(),
        home: {
          ...defaultSiteContent().home,
          sections: [...defaultSiteContent().home.sections, faq],
        },
      }).ok,
    ).toBe(true);
  });

  it("genera variables CSS seguras para la paleta personalizada", () => {
    const vars = customPaletteCssVariables(defaultSiteContent().theme.custom);
    expect(vars["--color-monte"]).toBe("#2f4a3c");
    for (const value of Object.values(vars)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("tolera contenido guardado de versiones anteriores sin los campos nuevos", () => {
    const oldStored = {
      settings: { siteName: "Marca vieja" },
      theme: { palette: "oliva" },
      header: { links: [], ctaLabel: "", ctaHref: "", ctaStyle: "secondary" },
      home: {
        hero: {
          eyebrow: "",
          title: "Hero viejo",
          subtitle: "Sub",
          backgroundImageUrl: null,
          searchEnabled: true,
        },
        sections: [
          {
            id: "destacados",
            type: "destacados",
            enabled: true,
            eyebrow: "",
            title: "Campos",
            description: "",
            body: "",
            ctaLabel: "",
            ctaHref: "",
            secondaryCtaLabel: "",
            secondaryCtaHref: "",
            tone: "crema",
            imageUrl: null,
            stats: [],
          },
        ],
      },
    };
    const parsed = parseStoredSiteContent(oldStored);
    expect(parsed.settings.siteName).toBe("Marca vieja");
    expect(parsed.theme.palette).toBe("oliva");
    expect(parsed.theme.typography.fontPair).toBe(DEFAULT_SITE_CONTENT.theme.typography.fontPair);
    expect(parsed.home.hero.title).toBe("Hero viejo");
    expect(parsed.home.hero.layout).toBe(DEFAULT_SITE_CONTENT.home.hero.layout);
    expect(parsed.home.sections[0]!.width).toBe("estandar");
    expect(parsed.home.sections[0]!.items).toEqual([]);
    expect(parsed.header.sticky).toBe(DEFAULT_SITE_CONTENT.header.sticky);
    expect(parsed.footer.columns.length).toBe(DEFAULT_SITE_CONTENT.footer.columns.length);
  });
});

describe("site content :: casos de uso", () => {
  it("sin contenido guardado devuelve una copia de los defaults", async () => {
    const repo = new InMemorySiteContentRepository();
    const get = createGetSiteContent(repo);
    const first = await get();
    expect(first.settings.siteName).toBe(DEFAULT_SITE_CONTENT.settings.siteName);
    first.settings.siteName = "Mutado en memoria";
    const second = await get();
    expect(second.settings.siteName).toBe(DEFAULT_SITE_CONTENT.settings.siteName);
  });

  it("guarda y recupera los cambios", async () => {
    const repo = new InMemorySiteContentRepository();
    const update = createUpdateSiteContent(repo);
    const get = createGetSiteContent(repo);

    const result = await update(editedContent());
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const loaded = await get();
    expect(loaded.settings.siteName).toBe("Campos del Litoral");
    expect(loaded.theme.palette).toBe("tierra");
    expect(loaded.home.hero.title).toBe("Nuevo título de portada");
    expect(loaded.home.sections.some((section) => section.id === "remates")).toBe(false);
    expect(loaded.pages.contacto.title).toBe("Hablemos");
  });

  it("no guarda datos inválidos", async () => {
    const repo = new InMemorySiteContentRepository();
    const update = createUpdateSiteContent(repo);
    const invalid = editedContent();
    invalid.header.ctaHref = "javascript:alert(1)";

    const result = await update(invalid);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.toLowerCase()).toContain("enlace");
    expect(await repo.get()).toBeNull();
  });

  it("si el repositorio falla, la lectura pública usa los defaults", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const get = createGetSiteContent({
      get: async () => {
        throw new Error("db caída");
      },
      save: async () => {},
    });
    const content = await get();
    expect(content.settings.siteName).toBe(DEFAULT_SITE_CONTENT.settings.siteName);
    errorSpy.mockRestore();
  });
});
