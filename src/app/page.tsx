import type { Metadata } from "next";
import type { HomeSection, SiteContent } from "@/application/dtos/site-content";
import { mapEmbedUrl, videoEmbedUrl } from "@/application/dtos/site-content";
import { container } from "@/platform/container";
import { presentPropertyCard } from "@/adapters/presentation/property-presenter";
import { presentAuctionCard } from "@/adapters/presentation/auction-presenter";
import { presentMachineryCard } from "@/adapters/presentation/machinery-presenter";
import { URUGUAY_DEPARTMENTS } from "@/domain/enums/department";
import { departmentSlug } from "@/domain/value-objects/slug";
import { HeroSearch } from "@/ui/features/home/hero-search";
import { PropertyGrid } from "@/ui/features/catalog/property-grid";
import { CardGrid } from "@/ui/features/catalog/catalog-grid";
import { AuctionCard } from "@/ui/features/catalog/auction-card";
import { MachineryCard } from "@/ui/features/catalog/machinery-card";
import { SiteLink } from "@/ui/features/layout/site-link";
import { Section } from "@/ui/components/section";
import { SectionHeading } from "@/ui/components/section-heading";
import { IconArrowRight, IconPhotos } from "@/ui/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await container.useCases.getSiteContent();
  return {
    title: content.settings.seoTitle,
    description: content.settings.seoDescription,
    alternates: { canonical: "/" },
    openGraph: {
      url: "/",
      title: content.settings.seoTitle,
      description: content.settings.seoDescription,
    },
  };
}

async function getHomeData() {
  try {
    const [featured, recent, summary, upcomingAuctions, recentMachinery] = await Promise.all([
      container.useCases.getFeaturedProperties(3),
      container.useCases.getRecentProperties(6),
      container.useCases.getCatalogSummary(),
      container.useCases.getUpcomingAuctions(3),
      container.useCases.getRecentMachinery(3),
    ]);
    return { featured, recent, summary, upcomingAuctions, recentMachinery, failure: false };
  } catch {
    return {
      featured: [],
      recent: [],
      summary: { total: 0, byDepartment: [] },
      upcomingAuctions: [],
      recentMachinery: [],
      failure: true,
    };
  }
}

type HomeData = Awaited<ReturnType<typeof getHomeData>>;

const HERO_HEIGHT_CLASS = {
  compacta: "min-h-[70svh]",
  media: "min-h-[92svh]",
  completa: "min-h-[100svh]",
} as const;

const HERO_OBJECT_POSITION = {
  center: "center",
  top: "top",
  bottom: "bottom",
} as const;

const SECTION_SPACING = {
  compacto: "compacto",
  normal: "normal",
  amplio: "amplio",
} as const;

export default async function HomePage() {
  const [content, data] = await Promise.all([container.useCases.getSiteContent(), getHomeData()]);
  const { summary } = data;
  const visibleSections = content.home.sections.filter((section) => section.enabled);

  const departmentsWithCounts = new Map(
    summary.byDepartment.map((row) => [row.department, row.count]),
  );

  return (
    <>
      <Hero content={content} />
      {visibleSections.map((section) => renderHomeSection(section, data, departmentsWithCounts))}
    </>
  );
}

function Hero({ content }: { content: SiteContent }) {
  const hero = content.home.hero;
  const split = hero.layout === "dividido";
  const centered = hero.layout === "centrado";
  const headerTransparent = content.header.transparentOnHome;
  const topPadding = headerTransparent ? "pt-36 md:pt-44" : "pt-14 md:pt-20";
  const hasCta = hero.ctaLabel.trim().length > 0 && hero.ctaHref.trim().length > 0;
  const hasSecondaryCta =
    hero.secondaryCtaLabel.trim().length > 0 && hero.secondaryCtaHref.trim().length > 0;
  const objectPosition = HERO_OBJECT_POSITION[hero.imagePosition];

  const background = (
    <>
      {hero.backgroundImageUrl && !split ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hero.backgroundImageUrl}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            style={{ objectPosition }}
          />
          <div
            aria-hidden="true"
            className="bg-monte-950 absolute inset-0 -z-10"
            style={{ opacity: hero.overlayOpacity / 100 }}
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage:
                "radial-gradient(120% 100% at 20% 10%, var(--color-monte-600) 0%, var(--color-monte-900) 45%, var(--color-monte-950) 100%)",
            }}
          />
          <div aria-hidden="true" className="bg-monte-950/35 absolute inset-0 -z-10" />
        </>
      )}
    </>
  );

  const copy = (
    <>
      {hero.eyebrow ? <p className="etiqueta text-salvia">{hero.eyebrow}</p> : null}

      <h1
        className={`text-display text-crema-50 mt-4 max-w-3xl ${
          centered ? "mx-auto max-w-4xl" : ""
        }`}
      >
        {hero.title}
      </h1>

      {hero.subtitle ? (
        <p
          className={`text-salvia-300 mt-5 text-lg leading-relaxed md:text-xl ${
            centered ? "mx-auto max-w-2xl" : "max-w-xl"
          }`}
        >
          {hero.subtitle}
        </p>
      ) : null}

      {hasCta || hasSecondaryCta ? (
        <div className={`mt-8 flex flex-col gap-3 sm:flex-row ${centered ? "justify-center" : ""}`}>
          {hasCta ? (
            <SiteLink
              href={hero.ctaHref}
              className="rounded-suave bg-crema-50 text-monte-950 hover:bg-salvia-100 inline-flex h-12 items-center justify-center px-7 text-base font-medium transition-colors"
            >
              {hero.ctaLabel}
            </SiteLink>
          ) : null}
          {hasSecondaryCta ? (
            <SiteLink
              href={hero.secondaryCtaHref}
              className="rounded-suave border-crema-50/40 text-crema-50 hover:border-crema-50/70 hover:bg-crema-50/10 inline-flex h-12 items-center justify-center border px-7 text-base font-medium transition-colors"
            >
              {hero.secondaryCtaLabel}
            </SiteLink>
          ) : null}
        </div>
      ) : null}

      {hero.searchEnabled ? (
        <div className={centered ? "mx-auto max-w-3xl text-left" : ""}>
          <HeroSearch />
        </div>
      ) : null}
    </>
  );

  return (
    <section
      className={`bg-monte-950 relative isolate flex ${HERO_HEIGHT_CLASS[hero.height]} flex-col justify-end overflow-hidden`}
    >
      {background}

      {split ? (
        <div
          className={`contenedor relative grid items-center gap-10 ${topPadding} pb-14 md:grid-cols-[1.05fr_0.95fr] md:pb-20`}
        >
          <div>{copy}</div>
          <div>
            {hero.backgroundImageUrl ? (
              <div className="rounded-mas border-crema-50/15 overflow-hidden border shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={hero.backgroundImageUrl}
                  alt=""
                  className="h-[22rem] w-full object-cover md:h-[32rem]"
                  style={{ objectPosition }}
                />
              </div>
            ) : (
              <div
                className="rounded-mas border-crema-50/15 relative flex min-h-[20rem] flex-col justify-end overflow-hidden border p-8"
                style={{
                  backgroundImage:
                    "radial-gradient(100% 100% at 20% 10%, var(--color-monte-600) 0%, var(--color-monte-900) 55%, var(--color-monte-950) 100%)",
                }}
              >
                <p className="font-display text-crema-50 max-w-xs text-3xl leading-tight">
                  {content.settings.siteName}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={`contenedor relative ${topPadding} pb-14 md:pb-20`}>
          <div className={centered ? "mx-auto max-w-4xl text-center" : ""}>{copy}</div>
        </div>
      )}
    </section>
  );
}

function sectionDesign(section: HomeSection) {
  const width =
    section.width === "angosto"
      ? ("narrow" as const)
      : section.width === "ancho"
        ? ("wide" as const)
        : ("container" as const);
  return {
    tone: section.tone,
    width,
    spacing: SECTION_SPACING[section.spacing],
    id: `seccion-${section.id}`,
    className: section.customClass || undefined,
  };
}

function renderHomeSection(
  section: HomeSection,
  data: HomeData,
  departmentsWithCounts: Map<string, number>,
) {
  const design = sectionDesign(section);
  const dark = section.tone === "monte";
  const align = section.alignment === "centrado" ? ("center" as const) : ("left" as const);
  const headingTone = dark ? ("dark" as const) : ("light" as const);
  const action =
    section.ctaLabel && section.ctaHref ? (
      <SectionAction section={section} dark={dark} />
    ) : undefined;

  switch (section.type) {
    case "destacados":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {data.failure ? (
            <Unavailable />
          ) : data.featured.length > 0 ? (
            <PropertyGrid items={data.featured.map(presentPropertyCard)} />
          ) : (
            <EmptyState label="Aún no hay campos destacados." />
          )}
        </Section>
      );

    case "recientes":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {data.failure ? (
            <Unavailable />
          ) : data.recent.length > 0 ? (
            <PropertyGrid items={data.recent.map(presentPropertyCard)} />
          ) : (
            <EmptyState label="Todavía no hay campos publicados." />
          )}
        </Section>
      );

    case "remates":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {data.failure ? (
            <Unavailable />
          ) : data.upcomingAuctions.length > 0 ? (
            <CardGrid>
              {data.upcomingAuctions.map((auction) => (
                <AuctionCard key={auction.slug} auction={presentAuctionCard(auction)} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState label="Todavía no hay remates en agenda." />
          )}
        </Section>
      );

    case "maquinaria":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {data.failure ? (
            <Unavailable />
          ) : data.recentMachinery.length > 0 ? (
            <CardGrid>
              {data.recentMachinery.map((item) => (
                <MachineryCard key={item.slug} item={presentMachineryCard(item)} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState label="Todavía no hay maquinaria publicada." />
          )}
        </Section>
      );

    case "departamentos":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {URUGUAY_DEPARTMENTS.map((department) => {
              const count = departmentsWithCounts.get(department) ?? 0;
              return (
                <li key={department}>
                  <SiteLink
                    href={`/departamentos/${departmentSlug(department)}`}
                    className="rounded-suave border-arena bg-crema-50 hover:border-salvia hover:bg-salvia-100 flex items-center justify-between gap-2 border px-4 py-3.5 transition-colors"
                  >
                    <span className="text-tinta text-sm font-medium">{department}</span>
                    <span className="tabular text-gris-calido text-xs">
                      {count > 0 ? `${count} ${count === 1 ? "campo" : "campos"}` : "—"}
                    </span>
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </Section>
      );

    case "presentacion": {
      const stats = section.stats.map((stat) => ({
        ...stat,
        value: stat.value
          .replaceAll("{campos}", String(data.summary.total || "—"))
          .replaceAll("{departamentos}", String(URUGUAY_DEPARTMENTS.length)),
      }));
      return (
        <Section key={section.id} {...design}>
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className={align === "center" ? "text-center" : ""}>
              {section.eyebrow ? (
                <p className={`etiqueta ${dark ? "text-salvia" : ""}`}>{section.eyebrow}</p>
              ) : null}
              <h2 className={`text-titulo mt-3 ${dark ? "text-crema-50" : "text-monte-950"}`}>
                {section.title}
              </h2>
              {section.description ? (
                <p
                  className={`mt-5 leading-relaxed ${
                    dark ? "text-salvia-300" : "text-gris-calido-600"
                  }`}
                >
                  {section.description}
                </p>
              ) : null}
              {section.body ? (
                <div
                  className={`mt-4 space-y-3 leading-relaxed whitespace-pre-line ${
                    dark ? "text-salvia-300" : "text-gris-calido-600"
                  }`}
                >
                  {section.body}
                </div>
              ) : null}
              {section.ctaLabel && section.ctaHref ? (
                <div className={`mt-7 ${align === "center" ? "flex justify-center" : ""}`}>
                  <SiteLink
                    href={section.ctaHref}
                    className={`inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline ${
                      dark ? "text-crema-50" : "text-oliva-600 hover:text-monte"
                    }`}
                  >
                    {section.ctaLabel}
                    <IconArrowRight size={15} />
                  </SiteLink>
                </div>
              ) : null}
            </div>

            {section.imageUrl || stats.length > 0 ? (
              <div>
                {section.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={section.imageUrl}
                    alt={section.title}
                    className="rounded-mas border-arena mb-4 h-auto w-full border object-cover"
                  />
                ) : null}
                {stats.length > 0 ? (
                  <dl className="grid grid-cols-2 gap-4">
                    {stats.map((stat) => (
                      <div
                        key={stat.label}
                        className={`rounded-mas border p-5 ${
                          dark ? "border-crema-50/15 bg-crema-50/5" : "border-arena bg-crema-50"
                        }`}
                      >
                        <dt
                          className={`text-xs tracking-widest uppercase ${
                            dark ? "text-salvia" : "text-gris-calido"
                          }`}
                        >
                          {stat.label}
                        </dt>
                        <dd
                          className={`tabular font-display mt-1.5 text-3xl ${
                            dark ? "text-crema-50" : "text-monte-950"
                          }`}
                        >
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            ) : null}
          </div>
        </Section>
      );
    }

    case "cta":
      return (
        <Section key={section.id} {...design}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className={`text-titulo ${dark ? "text-crema-50" : ""}`}>{section.title}</h2>
            {section.description ? (
              <p className={`mt-4 ${dark ? "text-salvia-300" : "text-gris-calido-600"}`}>
                {section.description}
              </p>
            ) : null}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {section.ctaLabel && section.ctaHref ? (
                <SiteLink
                  href={section.ctaHref}
                  className={`rounded-suave inline-flex h-12 items-center justify-center px-7 text-base font-medium transition-colors ${
                    dark
                      ? "bg-crema-50 text-monte-950 hover:bg-salvia-100"
                      : "bg-monte text-crema-50 hover:bg-monte-600"
                  }`}
                >
                  {section.ctaLabel}
                </SiteLink>
              ) : null}
              {section.secondaryCtaLabel && section.secondaryCtaHref ? (
                <SiteLink
                  href={section.secondaryCtaHref}
                  className={`rounded-suave inline-flex h-12 items-center justify-center border px-7 text-base font-medium transition-colors ${
                    dark
                      ? "border-crema-50/40 text-crema-50 hover:border-crema-50/70 hover:bg-crema-50/10"
                      : "border-monte/30 text-monte hover:border-monte/60 hover:bg-salvia-100"
                  }`}
                >
                  {section.secondaryCtaLabel}
                </SiteLink>
              ) : null}
            </div>
          </div>
        </Section>
      );

    case "texto":
      return (
        <Section key={section.id} {...design}>
          {section.eyebrow || section.title || section.description ? (
            <SectionHeading
              tone={headingTone}
              align={align}
              eyebrow={section.eyebrow || undefined}
              title={section.title}
              description={section.description || undefined}
            />
          ) : null}
          <div
            className={
              section.imageUrl
                ? "grid items-center gap-8 md:grid-cols-2"
                : align === "center"
                  ? "mx-auto max-w-3xl text-center"
                  : "max-w-3xl"
            }
          >
            <div>
              {section.body ? (
                <div
                  className={`space-y-4 leading-relaxed whitespace-pre-line ${
                    dark ? "text-salvia-300" : "text-tinta-suave"
                  }`}
                >
                  {section.body}
                </div>
              ) : null}
              {section.ctaLabel && section.ctaHref ? (
                <div className={`mt-7 ${align === "center" ? "flex justify-center" : ""}`}>
                  <SiteLink
                    href={section.ctaHref}
                    className={`inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline ${
                      dark ? "text-crema-50" : "text-oliva-600 hover:text-monte"
                    }`}
                  >
                    {section.ctaLabel}
                    <IconArrowRight size={15} />
                  </SiteLink>
                </div>
              ) : null}
            </div>
            {section.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={section.imageUrl}
                alt={section.title}
                className="rounded-mas border-arena h-auto w-full border object-cover"
              />
            ) : null}
          </div>
        </Section>
      );

    case "galeria":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {section.items.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item, index) => {
                const card = (
                  <figure className="group h-full">
                    <div className="rounded-mas border-arena bg-beige-200 overflow-hidden border">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.title || "Imagen de la galería"}
                          className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="text-gris-calido flex h-56 items-center justify-center">
                          <IconPhotos size={30} aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    {item.title || item.text ? (
                      <figcaption className={`mt-3 ${align === "center" ? "text-center" : ""}`}>
                        {item.title ? (
                          <p
                            className={`font-display text-lg ${
                              dark ? "text-crema-50" : "text-monte-950"
                            }`}
                          >
                            {item.title}
                          </p>
                        ) : null}
                        {item.text ? (
                          <p
                            className={`mt-1 text-sm leading-relaxed ${
                              dark ? "text-salvia-300" : "text-gris-calido-600"
                            }`}
                          >
                            {item.text}
                          </p>
                        ) : null}
                      </figcaption>
                    ) : null}
                  </figure>
                );
                return (
                  <li key={index}>
                    {item.href ? (
                      <SiteLink href={item.href} className="block h-full">
                        {card}
                      </SiteLink>
                    ) : (
                      card
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <BlockPlaceholder label="Agregá imágenes a la galería desde el panel." />
          )}
        </Section>
      );

    case "testimonios":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {section.items.length > 0 ? (
            <ul className="grid gap-5 md:grid-cols-3">
              {section.items.map((item, index) => (
                <li
                  key={index}
                  className={`rounded-mas border p-6 ${
                    dark ? "border-crema-50/15 bg-crema-50/5" : "border-arena bg-crema-50"
                  }`}
                >
                  <blockquote
                    className={`leading-relaxed ${dark ? "text-salvia-300" : "text-tinta-suave"}`}
                  >
                    “{item.text}”
                  </blockquote>
                  {item.title || item.subtitle ? (
                    <footer className="mt-5 flex items-center gap-3">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="size-10 shrink-0 rounded-full object-cover"
                        />
                      ) : null}
                      <div className="min-w-0">
                        {item.title ? (
                          <p
                            className={`text-sm font-semibold ${
                              dark ? "text-crema-50" : "text-monte-950"
                            }`}
                          >
                            {item.title}
                          </p>
                        ) : null}
                        {item.subtitle ? (
                          <p className={`text-xs ${dark ? "text-salvia" : "text-gris-calido"}`}>
                            {item.subtitle}
                          </p>
                        ) : null}
                      </div>
                    </footer>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <BlockPlaceholder label="Agregá testimonios desde el panel." />
          )}
        </Section>
      );

    case "faq":
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {section.items.length > 0 ? (
            <div className="mx-auto max-w-3xl space-y-3">
              {section.items.map((item, index) => (
                <details
                  key={index}
                  className={`rounded-mas border px-5 py-4 ${
                    dark ? "border-crema-50/15 bg-crema-50/5" : "border-arena bg-crema-50"
                  }`}
                >
                  <summary
                    className={`cursor-pointer text-base font-medium ${
                      dark ? "text-crema-50" : "text-monte-950"
                    }`}
                  >
                    {item.title}
                  </summary>
                  {item.text ? (
                    <p
                      className={`mt-3 text-sm leading-relaxed whitespace-pre-line ${
                        dark ? "text-salvia-300" : "text-tinta-suave"
                      }`}
                    >
                      {item.text}
                    </p>
                  ) : null}
                </details>
              ))}
            </div>
          ) : (
            <BlockPlaceholder label="Agregá preguntas frecuentes desde el panel." />
          )}
        </Section>
      );

    case "video": {
      const embed = videoEmbedUrl(section.videoUrl);
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {embed ? (
            <div className="rounded-mas border-arena bg-monte-950 aspect-video overflow-hidden border">
              <iframe
                src={embed}
                title={section.title || "Video"}
                className="h-full w-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <BlockPlaceholder label="Pegá un enlace de YouTube o Vimeo en el panel para mostrar el video." />
          )}
        </Section>
      );
    }

    case "mapa": {
      const embed = mapEmbedUrl(section.mapQuery);
      return (
        <Section key={section.id} {...design}>
          <SectionHeading
            tone={headingTone}
            align={align}
            eyebrow={section.eyebrow || undefined}
            title={section.title}
            description={section.description || undefined}
            action={action}
          />
          {embed ? (
            <div className="rounded-mas border-arena overflow-hidden border">
              <iframe
                src={embed}
                title={section.title || "Mapa de ubicación"}
                className="h-[24rem] w-full md:h-[28rem]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : (
            <BlockPlaceholder label="Escribí una dirección o coordenadas en el panel para mostrar el mapa." />
          )}
        </Section>
      );
    }

    case "banner":
      return (
        <Section key={section.id} {...design}>
          <div className="rounded-mas bg-monte-950 relative isolate flex min-h-[26rem] items-end overflow-hidden">
            {section.imageUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={section.imageUrl}
                  alt=""
                  className="absolute inset-0 -z-20 h-full w-full object-cover"
                />
                <div aria-hidden="true" className="bg-monte-950/60 absolute inset-0 -z-10" />
              </>
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10"
                style={{
                  backgroundImage:
                    "radial-gradient(120% 100% at 20% 10%, var(--color-monte-600) 0%, var(--color-monte-900) 45%, var(--color-monte-950) 100%)",
                }}
              />
            )}
            <div className="relative max-w-2xl p-8 md:p-12">
              {section.eyebrow ? <p className="etiqueta text-salvia">{section.eyebrow}</p> : null}
              <h2 className="text-titulo text-crema-50 mt-3">{section.title}</h2>
              {section.description ? (
                <p className="text-salvia-300 mt-4 leading-relaxed">{section.description}</p>
              ) : null}
              {section.ctaLabel && section.ctaHref ? (
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <SiteLink
                    href={section.ctaHref}
                    className="rounded-suave bg-crema-50 text-monte-950 hover:bg-salvia-100 inline-flex h-12 items-center justify-center px-6 text-base font-medium transition-colors"
                  >
                    {section.ctaLabel}
                  </SiteLink>
                  {section.secondaryCtaLabel && section.secondaryCtaHref ? (
                    <SiteLink
                      href={section.secondaryCtaHref}
                      className="rounded-suave border-crema-50/40 text-crema-50 hover:border-crema-50/70 hover:bg-crema-50/10 inline-flex h-12 items-center justify-center border px-6 text-base font-medium transition-colors"
                    >
                      {section.secondaryCtaLabel}
                    </SiteLink>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </Section>
      );
  }
}

function SectionAction({ section, dark }: { section: HomeSection; dark: boolean }) {
  if (!section.ctaLabel || !section.ctaHref) return null;
  return (
    <SiteLink
      href={section.ctaHref}
      className={`inline-flex items-center gap-1.5 text-sm font-medium ${
        dark ? "text-crema-50 hover:text-salvia-300" : "text-oliva-600 hover:text-monte"
      }`}
    >
      {section.ctaLabel}
      <IconArrowRight size={15} />
    </SiteLink>
  );
}

function BlockPlaceholder({ label }: { label: string }) {
  return (
    <div className="rounded-mas border-arena bg-crema-50 border border-dashed px-6 py-12 text-center">
      <p className="text-gris-calido-600 text-sm">{label}</p>
    </div>
  );
}

function Unavailable() {
  return (
    <div className="rounded-mas border-arena bg-crema-50 border border-dashed px-6 py-12 text-center">
      <p className="font-display text-monte-950 text-lg">Contenido en carga</p>
      <p className="text-gris-calido-600 mt-1.5 text-sm">
        Revisá la configuración de la base de datos (<code>DATABASE_URL</code>) para ver los campos.
      </p>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-mas border-arena bg-crema-50 border border-dashed px-6 py-12 text-center">
      <p className="text-gris-calido-600 text-sm">{label}</p>
      <div className="mt-4">
        <SiteLink
          href="/campos"
          className="rounded-suave border-monte/30 text-monte hover:bg-salvia-100 inline-flex h-9 items-center justify-center border px-4 text-sm font-medium transition-colors"
        >
          Explorar el catálogo
        </SiteLink>
      </div>
    </div>
  );
}
