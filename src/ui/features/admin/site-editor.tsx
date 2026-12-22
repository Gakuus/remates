"use client";

import { useState } from "react";

import {
  ADDABLE_HOME_SECTION_TYPES,
  createHomeSection,
  HERO_HEIGHT_LABELS,
  HERO_HEIGHTS,
  HERO_IMAGE_POSITION_LABELS,
  HERO_IMAGE_POSITIONS,
  HERO_LAYOUT_LABELS,
  HERO_LAYOUTS,
  HOME_SECTION_ALIGNMENT_LABELS,
  HOME_SECTION_ALIGNMENTS,
  HOME_SECTION_SPACING_LABELS,
  HOME_SECTION_SPACINGS,
  HOME_SECTION_TONES,
  HOME_SECTION_TYPE_LABELS,
  HOME_SECTION_WIDTH_LABELS,
  HOME_SECTION_WIDTHS,
  SITE_BODY_SCALE_LABELS,
  SITE_BODY_SCALES,
  SITE_CTA_STYLES,
  SITE_FONT_PAIR_LABELS,
  SITE_FONT_PAIRS,
  SITE_HEADING_SCALE_LABELS,
  SITE_HEADING_SCALES,
  SITE_PALETTE_LABELS,
  SITE_PALETTES,
  SITE_RADIUS_LABELS,
  SITE_RADIUS_STYLES,
  type HomeSection,
  type HomeSectionType,
  type SiteContent,
  type SitePalette,
} from "@/application/dtos/site-content";
import { saveSiteContent, type AdminActionState } from "@/platform/admin-actions";
import { Button } from "@/ui/components/button";
import { Input, Select, Textarea } from "@/ui/components/field";
import {
  CollapsibleCard,
  ColorField,
  ImageField,
  ItemsEditor,
  LinksEditor,
  RangeField,
  StatsEditor,
  StepsEditor,
  StringListField,
  Toggle,
} from "@/ui/features/admin/site-editor-fields";
import { IconChevronDown, IconCheck, IconX } from "@/ui/icons";

type EditorTab = "portada" | "cabecera" | "pie" | "paginas" | "ajustes";

const TABS: Array<{ id: EditorTab; label: string }> = [
  { id: "portada", label: "Portada" },
  { id: "cabecera", label: "Cabecera" },
  { id: "pie", label: "Pie de página" },
  { id: "paginas", label: "Páginas" },
  { id: "ajustes", label: "Ajustes y tema" },
];

const PALETTE_PREVIEW: Record<
  Exclude<SitePalette, "custom">,
  { bg: string; primary: string; accent: string }
> = {
  monte: { bg: "#f6f1e7", primary: "#2f4a3c", accent: "#a3b18a" },
  tierra: { bg: "#f6f1e7", primary: "#6b4a34", accent: "#c2ad94" },
  oliva: { bg: "#f6f1e7", primary: "#4d6136", accent: "#b1b88c" },
  pizarra: { bg: "#f6f1e7", primary: "#2f4a5e", accent: "#9db4c0" },
  bordo: { bg: "#f6f1e7", primary: "#6b2f3a", accent: "#c4a3a0" },
};

const TONE_LABELS: Record<(typeof HOME_SECTION_TONES)[number], string> = {
  crema: "Crema",
  beige: "Beige",
  monte: "Monte (oscuro)",
};

type UpdateContent = (mutator: (draft: SiteContent) => void) => void;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function palettePreview(content: SiteContent, palette: SitePalette) {
  if (palette === "custom") {
    return {
      bg: content.theme.custom.background,
      primary: content.theme.custom.primary,
      accent: content.theme.custom.soft,
    };
  }
  return PALETTE_PREVIEW[palette];
}

interface SiteEditorProps {
  initialContent: SiteContent;
}

/**
 * Editor visual del sitio (estilo Shopify): formulario por pestañas a la
 * izquierda y vista previa en vivo a la derecha. "Guardar cambios" invoca
 * una server action que valida y publica en todo el sitio.
 */
export function SiteEditor({ initialContent }: SiteEditorProps) {
  const [content, setContent] = useState<SiteContent>(() => clone(initialContent));
  const [savedContent, setSavedContent] = useState<SiteContent>(() => clone(initialContent));
  const [tab, setTab] = useState<EditorTab>("portada");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewKey, setPreviewKey] = useState(0);

  const dirty = JSON.stringify(content) !== JSON.stringify(savedContent);

  const updateContent: UpdateContent = (mutator) => {
    setContent((current) => {
      const draft = clone(current);
      mutator(draft);
      return draft;
    });
    setNotice(null);
    setError(null);
  };

  async function handleSave() {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result: AdminActionState = await saveSiteContent(content);
      if (!result.ok) {
        setError(result.error ?? "No se pudieron guardar los cambios.");
      } else {
        setSavedContent(clone(content));
        setNotice(result.message ?? "Cambios publicados en el sitio.");
        setPreviewKey((key) => key + 1);
      }
    } catch {
      setError("No se pudo conectar con el servidor. Probá de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    setContent(clone(savedContent));
    setError(null);
    setNotice(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="font-display text-monte-950 text-3xl">Personalizar sitio</h1>
          <p className="text-tinta-suave mt-2 max-w-prose">
            Cambiá textos, fotos, secciones, cabecera, pie, páginas, colores, tipografías y CSS. Los
            cambios se publican al guardar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dirty ? (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              Cambios sin guardar
            </span>
          ) : (
            <span className="bg-salvia-100 text-monte rounded-full px-3 py-1 text-xs font-medium">
              Todo guardado
            </span>
          )}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="rounded-suave border-monte/30 text-monte hover:bg-salvia-100 inline-flex h-9 items-center justify-center border px-3.5 text-sm font-medium transition-colors"
          >
            Ver sitio ↗
          </a>
          {dirty ? (
            <Button variant="ghost" size="sm" onClick={handleDiscard} disabled={saving}>
              Descartar
            </Button>
          ) : null}
          <Button size="sm" onClick={handleSave} disabled={saving || !dirty}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </div>

      {error ? (
        <p
          className="rounded-mas border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <div
          className="rounded-mas border-monte/30 bg-salvia-100 text-monte flex items-center gap-2 border p-4 text-sm font-medium"
          role="status"
        >
          <IconCheck size={16} aria-hidden="true" />
          {notice}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,38rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          <nav
            aria-label="Secciones del editor"
            className="border-arena flex flex-wrap gap-2 border-b pb-3"
          >
            {TABS.map((item) => {
              const active = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-monte text-crema-50"
                      : "text-tinta hover:bg-salvia-100 hover:text-monte"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-5 space-y-5">
            {tab === "portada" ? <HomeTab content={content} updateContent={updateContent} /> : null}
            {tab === "cabecera" ? (
              <HeaderTab content={content} updateContent={updateContent} />
            ) : null}
            {tab === "pie" ? <FooterTab content={content} updateContent={updateContent} /> : null}
            {tab === "paginas" ? (
              <PagesTab content={content} updateContent={updateContent} />
            ) : null}
            {tab === "ajustes" ? (
              <SettingsTab content={content} updateContent={updateContent} />
            ) : null}
          </div>
        </div>

        <div className="hidden xl:block">
          <div className="sticky top-6">
            <div className="rounded-mas border-arena bg-blanco-roto overflow-hidden border shadow-sm">
              <div className="border-arena flex items-center justify-between border-b px-3 py-2">
                <p className="text-tinta-suave text-xs font-medium">Vista previa en vivo</p>
                <p className="text-gris-calido text-xs">Se actualiza al guardar</p>
              </div>
              <iframe
                key={previewKey}
                src="/"
                title="Vista previa del sitio"
                className="bg-crema h-[calc(100vh-12rem)] min-h-[32rem] w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Portada ───────────────────────────────────────────────────────────── */

function HomeTab({
  content,
  updateContent,
}: {
  content: SiteContent;
  updateContent: UpdateContent;
}) {
  const [openSectionId, setOpenSectionId] = useState<string | null>(null);
  const [newSectionType, setNewSectionType] = useState<HomeSectionType>("texto");

  function addSection(type: HomeSectionType) {
    const id = `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    updateContent((draft) => {
      draft.home.sections.push(createHomeSection(type, id));
    });
    setOpenSectionId(id);
  }

  return (
    <>
      <CollapsibleCard
        title="Hero principal"
        subtitle="Lo primero que se ve al entrar a la portada"
        defaultOpen
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Diseño"
            value={content.home.hero.layout}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.layout = event.target
                  .value as SiteContent["home"]["hero"]["layout"];
              })
            }
          >
            {HERO_LAYOUTS.map((layout) => (
              <option key={layout} value={layout}>
                {HERO_LAYOUT_LABELS[layout]}
              </option>
            ))}
          </Select>
          <Select
            label="Altura"
            value={content.home.hero.height}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.height = event.target
                  .value as SiteContent["home"]["hero"]["height"];
              })
            }
          >
            {HERO_HEIGHTS.map((height) => (
              <option key={height} value={height}>
                {HERO_HEIGHT_LABELS[height]}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Etiqueta superior"
          value={content.home.hero.eyebrow}
          onChange={(event) =>
            updateContent((draft) => {
              draft.home.hero.eyebrow = event.target.value;
            })
          }
        />
        <Input
          label="Título principal"
          value={content.home.hero.title}
          onChange={(event) =>
            updateContent((draft) => {
              draft.home.hero.title = event.target.value;
            })
          }
        />
        <Textarea
          label="Subtítulo"
          rows={3}
          value={content.home.hero.subtitle}
          onChange={(event) =>
            updateContent((draft) => {
              draft.home.hero.subtitle = event.target.value;
            })
          }
        />
        <ImageField
          label="Imagen de fondo"
          hint="Opcional. En diseño dividido se muestra como imagen lateral."
          value={content.home.hero.backgroundImageUrl}
          onChange={(value) =>
            updateContent((draft) => {
              draft.home.hero.backgroundImageUrl = value;
            })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Posición de la imagen"
            value={content.home.hero.imagePosition}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.imagePosition = event.target
                  .value as SiteContent["home"]["hero"]["imagePosition"];
              })
            }
          >
            {HERO_IMAGE_POSITIONS.map((position) => (
              <option key={position} value={position}>
                {HERO_IMAGE_POSITION_LABELS[position]}
              </option>
            ))}
          </Select>
          <RangeField
            label="Oscurecimiento de la imagen"
            min={0}
            max={90}
            value={content.home.hero.overlayOpacity}
            hint="Más alto = texto más legible."
            onChange={(value) =>
              updateContent((draft) => {
                draft.home.hero.overlayOpacity = value;
              })
            }
          />
        </div>
        <div className="border-arena grid gap-4 border-t pt-4 sm:grid-cols-2">
          <Input
            label="Botón principal (texto)"
            hint="Opcional"
            value={content.home.hero.ctaLabel}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.ctaLabel = event.target.value;
              })
            }
          />
          <Input
            label="Botón principal (enlace)"
            placeholder="/campos"
            value={content.home.hero.ctaHref}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.ctaHref = event.target.value;
              })
            }
          />
          <Input
            label="Botón secundario (texto)"
            hint="Opcional"
            value={content.home.hero.secondaryCtaLabel}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.secondaryCtaLabel = event.target.value;
              })
            }
          />
          <Input
            label="Botón secundario (enlace)"
            placeholder="/contacto"
            value={content.home.hero.secondaryCtaHref}
            onChange={(event) =>
              updateContent((draft) => {
                draft.home.hero.secondaryCtaHref = event.target.value;
              })
            }
          />
        </div>
        <Toggle
          label="Mostrar buscador en el hero"
          hint="Departamento, localidad, tipo de campo y superficie."
          checked={content.home.hero.searchEnabled}
          onChange={(checked) =>
            updateContent((draft) => {
              draft.home.hero.searchEnabled = checked;
            })
          }
        />
      </CollapsibleCard>

      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-monte-950 text-xl">Secciones de la portada</h2>
            <p className="text-gris-calido text-xs">
              Activá, ocultá, cambiá el orden y el diseño. Se muestran de arriba hacia abajo.
            </p>
          </div>
          <div className="flex items-end gap-2">
            <div className="w-48">
              <Select
                label="Nueva sección"
                value={newSectionType}
                onChange={(event) => setNewSectionType(event.target.value as HomeSectionType)}
              >
                {ADDABLE_HOME_SECTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {HOME_SECTION_TYPE_LABELS[type]}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={content.home.sections.length >= 20}
              onClick={() => addSection(newSectionType)}
            >
              + Agregar
            </Button>
          </div>
        </div>

        <div className="space-y-2.5">
          {content.home.sections.map((section, index) => (
            <HomeSectionCard
              key={section.id}
              section={section}
              index={index}
              total={content.home.sections.length}
              open={openSectionId === section.id}
              onToggle={() =>
                setOpenSectionId((current) => (current === section.id ? null : section.id))
              }
              onChange={(next) =>
                updateContent((draft) => {
                  const target = draft.home.sections.find((item) => item.id === section.id);
                  if (target) Object.assign(target, next);
                })
              }
              onMove={(direction) =>
                updateContent((draft) => {
                  const sections = draft.home.sections;
                  const from = sections.findIndex((item) => item.id === section.id);
                  const to = from + direction;
                  if (from < 0 || to < 0 || to >= sections.length) return;
                  const [moved] = sections.splice(from, 1);
                  if (moved) sections.splice(to, 0, moved);
                })
              }
              onRemove={() => {
                if (!confirm("¿Eliminar este bloque de la portada?")) return;
                updateContent((draft) => {
                  draft.home.sections = draft.home.sections.filter(
                    (item) => item.id !== section.id,
                  );
                });
                setOpenSectionId((current) => (current === section.id ? null : current));
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}

function HomeSectionCard({
  section,
  index,
  total,
  open,
  onToggle,
  onChange,
  onMove,
  onRemove,
}: {
  section: HomeSection;
  index: number;
  total: number;
  open: boolean;
  onToggle: () => void;
  onChange: (next: HomeSection) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const typeLabel = HOME_SECTION_TYPE_LABELS[section.type];
  const isCta = section.type === "cta";
  const isBanner = section.type === "banner";
  const isCtaLike = isCta || isBanner;
  const isTexto = section.type === "texto";
  const isPresentacion = section.type === "presentacion";
  const supportsBody = isPresentacion || isTexto;
  const supportsStats = isPresentacion;
  const supportsImage = isTexto || isPresentacion || isBanner;
  const supportsItems =
    section.type === "galeria" || section.type === "testimonios" || section.type === "faq";
  const itemsKind = supportsItems ? (section.type as "galeria" | "testimonios" | "faq") : null;
  const isVideo = section.type === "video";
  const isMapa = section.type === "mapa";
  const isRemovable = ADDABLE_HOME_SECTION_TYPES.includes(section.type);

  function patch(next: Partial<HomeSection>) {
    onChange({ ...section, ...next });
  }

  return (
    <div
      className={`rounded-mas bg-blanco-roto border ${
        section.enabled ? "border-arena" : "border-arena/60 opacity-75"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 p-3">
        <label className="text-gris-calido-600 flex shrink-0 cursor-pointer items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            checked={section.enabled}
            onChange={(event) => patch({ enabled: event.target.checked })}
            className="accent-monte size-3.5"
            aria-label={`Mostrar sección ${typeLabel}`}
          />
          Visible
        </label>

        <button
          type="button"
          onClick={onToggle}
          className="min-w-0 flex-1 text-left"
          aria-expanded={open}
        >
          <span className="text-tinta block truncate text-sm font-medium">
            {section.title || typeLabel}
          </span>
          <span className="text-gris-calido block truncate text-xs">{typeLabel}</span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Mover sección arriba"
            title="Mover arriba"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border disabled:opacity-30"
          >
            <IconChevronDown size={13} className="rotate-180" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Mover sección abajo"
            title="Mover abajo"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border disabled:opacity-30"
          >
            <IconChevronDown size={13} aria-hidden="true" />
          </button>
          <Button variant="ghost" size="sm" onClick={onToggle}>
            {open ? "Cerrar" : "Editar"}
          </Button>
          {isRemovable ? (
            <button
              type="button"
              aria-label="Eliminar bloque"
              title="Eliminar bloque"
              onClick={onRemove}
              className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border"
            >
              <IconX size={13} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="border-arena space-y-4 border-t p-4">
          {!isCta ? (
            <Input
              label="Etiqueta superior"
              value={section.eyebrow}
              onChange={(event) => patch({ eyebrow: event.target.value })}
            />
          ) : null}
          <Input
            label="Título"
            value={section.title}
            onChange={(event) => patch({ title: event.target.value })}
          />
          <Textarea
            label={isCta ? "Texto debajo del título" : "Descripción"}
            rows={2}
            value={section.description}
            onChange={(event) => patch({ description: event.target.value })}
          />

          {supportsBody ? (
            <Textarea
              label={isTexto ? "Contenido del bloque" : "Texto adicional"}
              hint="Los saltos de línea se respetan."
              rows={5}
              value={section.body}
              onChange={(event) => patch({ body: event.target.value })}
            />
          ) : null}

          {supportsStats ? (
            <StatsEditor stats={section.stats} onChange={(stats) => patch({ stats })} />
          ) : null}

          {itemsKind ? (
            <ItemsEditor
              kind={itemsKind}
              items={section.items}
              onChange={(items) => patch({ items })}
            />
          ) : null}

          {isVideo ? (
            <Input
              label="Enlace de YouTube o Vimeo"
              hint="Ej: https://www.youtube.com/watch?v=..."
              placeholder="https://..."
              value={section.videoUrl}
              onChange={(event) => patch({ videoUrl: event.target.value })}
            />
          ) : null}

          {isMapa ? (
            <Input
              label="Dirección o coordenadas"
              hint="Ej: Av. 18 de Julio 1234, Montevideo"
              placeholder="Montevideo, Uruguay"
              value={section.mapQuery}
              onChange={(event) => patch({ mapQuery: event.target.value })}
            />
          ) : null}

          {isCtaLike ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Botón principal (texto)"
                  value={section.ctaLabel}
                  onChange={(event) => patch({ ctaLabel: event.target.value })}
                />
                <Input
                  label="Botón principal (enlace)"
                  value={section.ctaHref}
                  placeholder="/contacto"
                  onChange={(event) => patch({ ctaHref: event.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Botón secundario (texto)"
                  value={section.secondaryCtaLabel}
                  onChange={(event) => patch({ secondaryCtaLabel: event.target.value })}
                />
                <Input
                  label="Botón secundario (enlace)"
                  value={section.secondaryCtaHref}
                  placeholder="/publicar"
                  onChange={(event) => patch({ secondaryCtaHref: event.target.value })}
                />
              </div>
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Enlace a la derecha (texto)"
                hint="Opcional"
                value={section.ctaLabel}
                onChange={(event) => patch({ ctaLabel: event.target.value })}
              />
              <Input
                label="Enlace a la derecha (URL)"
                hint="Ej: /campos"
                value={section.ctaHref}
                onChange={(event) => patch({ ctaHref: event.target.value })}
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Fondo de la sección"
              value={section.tone}
              onChange={(event) => patch({ tone: event.target.value as HomeSection["tone"] })}
            >
              {HOME_SECTION_TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {TONE_LABELS[tone]}
                </option>
              ))}
            </Select>
            <Select
              label="Ancho del contenido"
              value={section.width}
              onChange={(event) => patch({ width: event.target.value as HomeSection["width"] })}
            >
              {HOME_SECTION_WIDTHS.map((width) => (
                <option key={width} value={width}>
                  {HOME_SECTION_WIDTH_LABELS[width]}
                </option>
              ))}
            </Select>
            <Select
              label="Espaciado vertical"
              value={section.spacing}
              onChange={(event) => patch({ spacing: event.target.value as HomeSection["spacing"] })}
            >
              {HOME_SECTION_SPACINGS.map((spacing) => (
                <option key={spacing} value={spacing}>
                  {HOME_SECTION_SPACING_LABELS[spacing]}
                </option>
              ))}
            </Select>
            <Select
              label="Alineación"
              value={section.alignment}
              onChange={(event) =>
                patch({ alignment: event.target.value as HomeSection["alignment"] })
              }
            >
              {HOME_SECTION_ALIGNMENTS.map((alignment) => (
                <option key={alignment} value={alignment}>
                  {HOME_SECTION_ALIGNMENT_LABELS[alignment]}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Clase CSS personalizada"
            hint={`Opcional. ID de esta sección: #seccion-${section.id}`}
            value={section.customClass}
            placeholder="mi-clase"
            onChange={(event) => patch({ customClass: event.target.value })}
          />

          {supportsImage ? (
            <ImageField
              label={isBanner ? "Imagen de fondo del banner" : "Imagen del bloque"}
              value={section.imageUrl}
              onChange={(value) => patch({ imageUrl: value })}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ── Cabecera ──────────────────────────────────────────────────────────── */

function HeaderTab({
  content,
  updateContent,
}: {
  content: SiteContent;
  updateContent: UpdateContent;
}) {
  return (
    <>
      <CollapsibleCard
        title="Cabecera del sitio"
        subtitle="Logo, menú principal, botón de acción y comportamiento"
        defaultOpen
      >
        <ImageField
          label="Logo"
          hint="Opcional. Si queda vacío se muestra el nombre del sitio."
          value={content.header.logoUrl}
          onChange={(value) =>
            updateContent((draft) => {
              draft.header.logoUrl = value;
            })
          }
        />
        <p className="text-gris-calido text-xs">
          El nombre de la marca se edita en la pestaña <strong>Ajustes y tema</strong>.
        </p>
        <LinksEditor
          title="Enlaces del menú"
          links={content.header.links}
          max={10}
          onChange={(links) =>
            updateContent((draft) => {
              draft.header.links = links;
            })
          }
        />
        <div className="border-arena grid gap-4 border-t pt-4 sm:grid-cols-2">
          <Input
            label="Botón de acción (texto)"
            hint="Dejalo vacío para ocultarlo"
            value={content.header.ctaLabel}
            onChange={(event) =>
              updateContent((draft) => {
                draft.header.ctaLabel = event.target.value;
              })
            }
          />
          <Input
            label="Botón de acción (enlace)"
            value={content.header.ctaHref}
            placeholder="/publicar"
            onChange={(event) =>
              updateContent((draft) => {
                draft.header.ctaHref = event.target.value;
              })
            }
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Estilo del botón"
            value={content.header.ctaStyle}
            onChange={(event) =>
              updateContent((draft) => {
                draft.header.ctaStyle = event.target.value as SiteContent["header"]["ctaStyle"];
              })
            }
          >
            {SITE_CTA_STYLES.map((style) => (
              <option key={style} value={style}>
                {style === "primary" ? "Relleno" : "Contorno"}
              </option>
            ))}
          </Select>
        </div>
        <div className="border-arena space-y-3 border-t pt-4">
          <Toggle
            label="Cabecera fija al hacer scroll"
            checked={content.header.sticky}
            onChange={(checked) =>
              updateContent((draft) => {
                draft.header.sticky = checked;
              })
            }
          />
          <Toggle
            label="Transparente sobre la portada"
            hint="Si lo desactivás, la cabecera mantiene el fondo crema en la portada."
            checked={content.header.transparentOnHome}
            onChange={(checked) =>
              updateContent((draft) => {
                draft.header.transparentOnHome = checked;
              })
            }
          />
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Barra de anuncios"
        subtitle="Franja superior con un mensaje o enlace destacado"
        defaultOpen={content.header.announcement.enabled}
      >
        <Toggle
          label="Mostrar barra de anuncios"
          checked={content.header.announcement.enabled}
          onChange={(checked) =>
            updateContent((draft) => {
              draft.header.announcement.enabled = checked;
            })
          }
        />
        {content.header.announcement.enabled ? (
          <>
            <Input
              label="Mensaje"
              value={content.header.announcement.text}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.header.announcement.text = event.target.value;
                })
              }
            />
            <Input
              label="Enlace (opcional)"
              placeholder="/remates o https://..."
              value={content.header.announcement.href}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.header.announcement.href = event.target.value;
                })
              }
            />
          </>
        ) : null}
      </CollapsibleCard>
    </>
  );
}

/* ── Pie de página ─────────────────────────────────────────────────────── */

function FooterTab({
  content,
  updateContent,
}: {
  content: SiteContent;
  updateContent: UpdateContent;
}) {
  return (
    <CollapsibleCard
      title="Pie de página"
      subtitle="Descripción, columnas, redes sociales y textos legales"
      defaultOpen
    >
      <Textarea
        label="Descripción de la marca"
        rows={2}
        value={content.footer.description}
        onChange={(event) =>
          updateContent((draft) => {
            draft.footer.description = event.target.value;
          })
        }
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-tinta text-sm font-medium">Columnas de enlaces</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={content.footer.columns.length >= 5}
            onClick={() =>
              updateContent((draft) => {
                draft.footer.columns.push({ title: "Nueva columna", links: [] });
              })
            }
          >
            + Agregar columna
          </Button>
        </div>

        {content.footer.columns.map((column, columnIndex) => (
          <div key={columnIndex} className="rounded-mas border-arena bg-crema space-y-3 border p-3">
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Input
                  label={`Título de la columna ${columnIndex + 1}`}
                  value={column.title}
                  onChange={(event) =>
                    updateContent((draft) => {
                      const target = draft.footer.columns[columnIndex];
                      if (target) target.title = event.target.value;
                    })
                  }
                />
              </div>
              <button
                type="button"
                aria-label="Quitar columna"
                title="Quitar columna"
                disabled={content.footer.columns.length <= 1}
                onClick={() =>
                  updateContent((draft) => {
                    draft.footer.columns.splice(columnIndex, 1);
                  })
                }
                className="border-arena text-gris-calido hover:text-tinta rounded-suave mb-1 grid size-9 shrink-0 place-items-center border disabled:opacity-30"
              >
                <IconX size={14} aria-hidden="true" />
              </button>
            </div>
            <LinksEditor
              title="Enlaces"
              links={column.links}
              max={12}
              onChange={(links) =>
                updateContent((draft) => {
                  const target = draft.footer.columns[columnIndex];
                  if (target) target.links = links;
                })
              }
            />
          </div>
        ))}
      </div>

      <div className="border-arena border-t pt-4">
        <LinksEditor
          title="Redes sociales y enlaces externos"
          links={content.footer.social}
          max={8}
          onChange={(social) =>
            updateContent((draft) => {
              draft.footer.social = social;
            })
          }
        />
      </div>

      <div className="border-arena grid gap-4 border-t pt-4">
        <Input
          label="Texto legal"
          hint="Usá {year} para el año automático"
          value={content.footer.legal}
          onChange={(event) =>
            updateContent((draft) => {
              draft.footer.legal = event.target.value;
            })
          }
        />
        <Input
          label="Nota inferior"
          value={content.footer.note}
          onChange={(event) =>
            updateContent((draft) => {
              draft.footer.note = event.target.value;
            })
          }
        />
        <Toggle
          label="Mostrar enlace a Administración"
          hint="Aparece discreto al pie, sólo como acceso del equipo."
          checked={content.footer.showAdminLink}
          onChange={(checked) =>
            updateContent((draft) => {
              draft.footer.showAdminLink = checked;
            })
          }
        />
      </div>
    </CollapsibleCard>
  );
}

/* ── Páginas estáticas ─────────────────────────────────────────────────── */

function PagesTab({
  content,
  updateContent,
}: {
  content: SiteContent;
  updateContent: UpdateContent;
}) {
  const nosotros = content.pages.nosotros;
  const publicar = content.pages.publicar;
  const contacto = content.pages.contacto;

  return (
    <>
      <CollapsibleCard title="Nosotros" subtitle="/nosotros" defaultOpen>
        <Input
          label="Etiqueta superior"
          value={nosotros.eyebrow}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.nosotros.eyebrow = event.target.value;
            })
          }
        />
        <Input
          label="Título"
          value={nosotros.title}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.nosotros.title = event.target.value;
            })
          }
        />
        <Textarea
          label="Introducción"
          rows={3}
          value={nosotros.intro}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.nosotros.intro = event.target.value;
            })
          }
        />
        <Textarea
          label="Texto de la página"
          hint="Separá párrafos con una línea vacía."
          rows={7}
          value={nosotros.body}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.nosotros.body = event.target.value;
            })
          }
        />
        <ImageField
          label="Imagen"
          value={nosotros.imageUrl}
          onChange={(value) =>
            updateContent((draft) => {
              draft.pages.nosotros.imageUrl = value;
            })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Botón (texto)"
            value={nosotros.ctaLabel}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.nosotros.ctaLabel = event.target.value;
              })
            }
          />
          <Input
            label="Botón (enlace)"
            value={nosotros.ctaHref}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.nosotros.ctaHref = event.target.value;
              })
            }
          />
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="Publicá tu campo" subtitle="/publicar">
        <Input
          label="Etiqueta superior"
          value={publicar.eyebrow}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.publicar.eyebrow = event.target.value;
            })
          }
        />
        <Input
          label="Título"
          value={publicar.title}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.publicar.title = event.target.value;
            })
          }
        />
        <Textarea
          label="Introducción"
          rows={3}
          value={publicar.intro}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.publicar.intro = event.target.value;
            })
          }
        />
        <StepsEditor
          steps={publicar.steps}
          onChange={(steps) =>
            updateContent((draft) => {
              draft.pages.publicar.steps = steps;
            })
          }
        />
        <Input
          label="Título de la lista"
          value={publicar.checklistTitle}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.publicar.checklistTitle = event.target.value;
            })
          }
        />
        <StringListField
          label="Lista de requisitos"
          value={publicar.checklist}
          onChange={(items) =>
            updateContent((draft) => {
              draft.pages.publicar.checklist = items;
            })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Botón (texto)"
            value={publicar.ctaLabel}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.publicar.ctaLabel = event.target.value;
              })
            }
          />
          <Input
            label="Botón (enlace)"
            value={publicar.ctaHref}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.publicar.ctaHref = event.target.value;
              })
            }
          />
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="Contacto" subtitle="/contacto">
        <Input
          label="Etiqueta superior"
          value={contacto.eyebrow}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.contacto.eyebrow = event.target.value;
            })
          }
        />
        <Input
          label="Título"
          value={contacto.title}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.contacto.title = event.target.value;
            })
          }
        />
        <Textarea
          label="Introducción"
          rows={3}
          value={contacto.intro}
          onChange={(event) =>
            updateContent((draft) => {
              draft.pages.contacto.intro = event.target.value;
            })
          }
        />
        <div className="border-arena grid gap-4 border-t pt-4">
          <Input
            label="Título del formulario"
            value={contacto.formTitle}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.contacto.formTitle = event.target.value;
              })
            }
          />
          <Input
            label="Texto del formulario"
            value={contacto.formIntro}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.contacto.formIntro = event.target.value;
              })
            }
          />
          <Textarea
            label="Mensaje precargado"
            rows={2}
            value={contacto.defaultMessage}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.contacto.defaultMessage = event.target.value;
              })
            }
          />
        </div>
        <div className="border-arena grid gap-4 border-t pt-4">
          <Input
            label="Barra lateral: etiqueta"
            value={contacto.sidebarEyebrow}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.contacto.sidebarEyebrow = event.target.value;
              })
            }
          />
          <Input
            label="Barra lateral: título"
            value={contacto.sidebarTitle}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.contacto.sidebarTitle = event.target.value;
              })
            }
          />
          <Textarea
            label="Barra lateral: texto"
            rows={3}
            value={contacto.sidebarText}
            onChange={(event) =>
              updateContent((draft) => {
                draft.pages.contacto.sidebarText = event.target.value;
              })
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Barra lateral: botón (texto)"
              value={contacto.sidebarCtaLabel}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.pages.contacto.sidebarCtaLabel = event.target.value;
                })
              }
            />
            <Input
              label="Barra lateral: botón (enlace)"
              value={contacto.sidebarCtaHref}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.pages.contacto.sidebarCtaHref = event.target.value;
                })
              }
            />
          </div>
        </div>
      </CollapsibleCard>
    </>
  );
}

/* ── Ajustes y tema ────────────────────────────────────────────────────── */

function SettingsTab({
  content,
  updateContent,
}: {
  content: SiteContent;
  updateContent: UpdateContent;
}) {
  return (
    <>
      <CollapsibleCard title="Identidad, SEO y contacto" defaultOpen>
        <Input
          label="Nombre del sitio"
          value={content.settings.siteName}
          onChange={(event) =>
            updateContent((draft) => {
              draft.settings.siteName = event.target.value;
            })
          }
        />
        <Input
          label="Título SEO (portada)"
          value={content.settings.seoTitle}
          onChange={(event) =>
            updateContent((draft) => {
              draft.settings.seoTitle = event.target.value;
            })
          }
        />
        <Textarea
          label="Descripción SEO"
          rows={3}
          value={content.settings.seoDescription}
          onChange={(event) =>
            updateContent((draft) => {
              draft.settings.seoDescription = event.target.value;
            })
          }
        />
        <div className="border-arena grid gap-4 border-t pt-4">
          <Input
            label="Email de contacto"
            type="email"
            value={content.settings.contactEmail}
            onChange={(event) =>
              updateContent((draft) => {
                draft.settings.contactEmail = event.target.value;
              })
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Teléfono"
              value={content.settings.contactPhone}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.settings.contactPhone = event.target.value;
                })
              }
            />
            <Input
              label="Ubicación"
              value={content.settings.contactLocation}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.settings.contactLocation = event.target.value;
                })
              }
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="WhatsApp"
              hint="Ej: 59899123456. Vacío = ocultar botón."
              placeholder="59899123456"
              value={content.settings.whatsapp}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.settings.whatsapp = event.target.value;
                })
              }
            />
            <Input
              label="Mensaje de WhatsApp"
              value={content.settings.whatsappMessage}
              onChange={(event) =>
                updateContent((draft) => {
                  draft.settings.whatsappMessage = event.target.value;
                })
              }
            />
          </div>
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Paleta de colores"
        subtitle="Elegí una paleta lista o creá tu propia combinación"
        defaultOpen
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {SITE_PALETTES.map((palette) => {
            const active = content.theme.palette === palette;
            const preview = palettePreview(content, palette);
            return (
              <button
                key={palette}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateContent((draft) => {
                    draft.theme.palette = palette;
                  })
                }
                className={`rounded-mas border p-3 text-left transition-colors ${
                  active ? "border-monte ring-monte/20 ring-2" : "border-arena hover:border-oliva"
                }`}
              >
                <span
                  className="rounded-suave flex h-14 overflow-hidden border border-black/5"
                  style={{ backgroundColor: preview.bg }}
                >
                  <span className="flex-1" style={{ backgroundColor: preview.primary }} />
                  <span className="w-1/3" style={{ backgroundColor: preview.accent }} />
                </span>
                <span className="text-tinta mt-2 block text-sm font-medium">
                  {SITE_PALETTE_LABELS[palette]}
                </span>
                <span className="text-gris-calido block text-xs">
                  {active ? "Paleta activa" : "Usar esta paleta"}
                </span>
              </button>
            );
          })}
        </div>

        {content.theme.palette === "custom" ? (
          <div className="border-arena grid gap-4 border-t pt-4 sm:grid-cols-2">
            <ColorField
              label="Color principal"
              hint="Botones, títulos y fondos oscuros."
              value={content.theme.custom.primary}
              onChange={(value) =>
                updateContent((draft) => {
                  draft.theme.custom.primary = value;
                })
              }
            />
            <ColorField
              label="Principal oscuro"
              hint="Cabecera oscura y pie de página."
              value={content.theme.custom.primaryDark}
              onChange={(value) =>
                updateContent((draft) => {
                  draft.theme.custom.primaryDark = value;
                })
              }
            />
            <ColorField
              label="Color de acento"
              hint="Etiquetas, enlaces y detalles."
              value={content.theme.custom.accent}
              onChange={(value) =>
                updateContent((draft) => {
                  draft.theme.custom.accent = value;
                })
              }
            />
            <ColorField
              label="Color suave"
              hint="Fondos de tarjetas y selección."
              value={content.theme.custom.soft}
              onChange={(value) =>
                updateContent((draft) => {
                  draft.theme.custom.soft = value;
                })
              }
            />
            <ColorField
              label="Fondo de página"
              hint="Fondo general del sitio."
              value={content.theme.custom.background}
              onChange={(value) =>
                updateContent((draft) => {
                  draft.theme.custom.background = value;
                })
              }
            />
          </div>
        ) : null}
      </CollapsibleCard>

      <CollapsibleCard
        title="Tipografía y formas"
        subtitle="Combinación de fuentes, tamaños y bordes"
        defaultOpen
      >
        <Select
          label="Combinación de fuentes"
          value={content.theme.typography.fontPair}
          onChange={(event) =>
            updateContent((draft) => {
              draft.theme.typography.fontPair = event.target
                .value as SiteContent["theme"]["typography"]["fontPair"];
            })
          }
        >
          {SITE_FONT_PAIRS.map((pair) => (
            <option key={pair} value={pair}>
              {SITE_FONT_PAIR_LABELS[pair]}
            </option>
          ))}
        </Select>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Tamaño de títulos"
            value={content.theme.typography.headingScale}
            onChange={(event) =>
              updateContent((draft) => {
                draft.theme.typography.headingScale = event.target
                  .value as SiteContent["theme"]["typography"]["headingScale"];
              })
            }
          >
            {SITE_HEADING_SCALES.map((scale) => (
              <option key={scale} value={scale}>
                {SITE_HEADING_SCALE_LABELS[scale]}
              </option>
            ))}
          </Select>
          <Select
            label="Tamaño general"
            value={content.theme.typography.bodyScale}
            onChange={(event) =>
              updateContent((draft) => {
                draft.theme.typography.bodyScale = event.target
                  .value as SiteContent["theme"]["typography"]["bodyScale"];
              })
            }
          >
            {SITE_BODY_SCALES.map((scale) => (
              <option key={scale} value={scale}>
                {SITE_BODY_SCALE_LABELS[scale]}
              </option>
            ))}
          </Select>
          <Select
            label="Bordes"
            value={content.theme.radius}
            onChange={(event) =>
              updateContent((draft) => {
                draft.theme.radius = event.target.value as SiteContent["theme"]["radius"];
              })
            }
          >
            {SITE_RADIUS_STYLES.map((radius) => (
              <option key={radius} value={radius}>
                {SITE_RADIUS_LABELS[radius]}
              </option>
            ))}
          </Select>
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Diseño avanzado (CSS)"
        subtitle="Estilos propios para ajustar lo que quieras"
      >
        <Textarea
          label="CSS personalizado"
          hint="Máx. 12.000 caracteres. Sin etiquetas HTML, @import ni url()."
          rows={9}
          spellCheck={false}
          className="font-mono text-xs"
          value={content.theme.customCss}
          placeholder={
            "#seccion-cta { background: #f3eadc; }\n.mi-clase { letter-spacing: 0.02em; }"
          }
          onChange={(event) =>
            updateContent((draft) => {
              draft.theme.customCss = event.target.value;
            })
          }
        />
        <p className="text-gris-calido text-xs leading-relaxed">
          Cada sección de la portada tiene un ID (<code>#seccion-destacados</code>,{" "}
          <code>#seccion-cta</code>, etc.) y podés sumarle una clase propia desde la pestaña{" "}
          <strong>Portada</strong>.
        </p>
      </CollapsibleCard>
    </>
  );
}
