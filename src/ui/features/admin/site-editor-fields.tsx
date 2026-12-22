"use client";

import { useRef, useState } from "react";

import type { SectionItem, SiteLink } from "@/application/dtos/site-content";
import { Button } from "@/ui/components/button";
import { Input, Textarea } from "@/ui/components/field";
import { IconChevronDown, IconX } from "@/ui/icons";

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="text-tinta flex cursor-pointer items-start gap-2.5 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-monte mt-0.5 size-4"
      />
      <span>
        <span className="font-medium">{label}</span>
        {hint ? <span className="text-gris-calido block text-xs">{hint}</span> : null}
      </span>
    </label>
  );
}

export function CollapsibleCard({
  title,
  subtitle,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="rounded-mas border-arena bg-blanco-roto border">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
      >
        <span className="min-w-0">
          <span className="font-display text-monte-950 block text-lg">{title}</span>
          {subtitle ? <span className="text-gris-calido block text-xs">{subtitle}</span> : null}
        </span>
        <IconChevronDown
          size={16}
          className={`text-gris-calido shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? <div className="border-arena space-y-4 border-t p-4">{children}</div> : null}
    </section>
  );
}

/** Selector de color con entrada hexadecimal editable. */
export function ColorField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";

  return (
    <div>
      <p className="text-tinta-suave mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safeColor}
          aria-label={`${label}: selector de color`}
          onChange={(event) => onChange(event.target.value)}
          className="border-arena bg-blanco-roto rounded-suave h-11 w-12 shrink-0 cursor-pointer border p-1"
        />
        <input
          type="text"
          value={value}
          maxLength={7}
          spellCheck={false}
          aria-label={`${label}: código hexadecimal`}
          onChange={(event) => onChange(event.target.value)}
          className="border-arena bg-blanco-roto text-tinta focus:border-oliva focus:ring-oliva/20 rounded-suave h-11 w-full min-w-0 border px-3 font-mono text-sm focus:ring-2 focus:outline-none"
        />
      </div>
      {hint ? <p className="text-gris-calido mt-1 text-xs">{hint}</p> : null}
    </div>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <p className="text-tinta-suave text-sm font-medium">{label}</p>
        <span className="text-gris-calido tabular text-xs">{value}%</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-monte w-full"
      />
      {hint ? <p className="text-gris-calido mt-1 text-xs">{hint}</p> : null}
    </div>
  );
}

const ITEM_EDITOR_CONFIG = {
  galeria: {
    addLabel: "+ Agregar imagen",
    itemLabel: "Imagen",
    titleLabel: "Título / epígrafe",
    subtitle: false,
    textLabel: "Descripción",
    image: true,
    href: true,
  },
  testimonios: {
    addLabel: "+ Agregar testimonio",
    itemLabel: "Testimonio",
    titleLabel: "Autor/a",
    subtitle: true,
    textLabel: "Texto del testimonio",
    image: true,
    href: false,
  },
  faq: {
    addLabel: "+ Agregar pregunta",
    itemLabel: "Pregunta",
    titleLabel: "Pregunta",
    subtitle: false,
    textLabel: "Respuesta",
    image: false,
    href: false,
  },
} as const;

/** Editor de elementos repetibles de un bloque (galería, testimonios, FAQ). */
export function ItemsEditor({
  kind,
  items,
  onChange,
  max = 12,
}: {
  kind: "galeria" | "testimonios" | "faq";
  items: SectionItem[];
  onChange: (items: SectionItem[]) => void;
  max?: number;
}) {
  const config = ITEM_EDITOR_CONFIG[kind];

  function update(index: number, patch: Partial<SectionItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    if (moved) next.splice(target, 0, moved);
    onChange(next);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-tinta text-sm font-medium">
          {config.itemLabel}s <span className="text-gris-calido font-normal">(máx. {max})</span>
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={items.length >= max}
          onClick={() =>
            onChange([...items, { title: "", subtitle: "", text: "", imageUrl: null, href: "" }])
          }
        >
          {config.addLabel}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-gris-calido text-xs">Todavía no hay elementos.</p>
      ) : (
        items.map((item, index) => (
          <div key={index} className="rounded-suave border-arena bg-crema space-y-3 border p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-gris-calido text-xs font-medium">
                {config.itemLabel} {index + 1}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Mover arriba"
                  title="Mover arriba"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border disabled:opacity-30"
                >
                  <IconChevronDown size={13} className="rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Mover abajo"
                  title="Mover abajo"
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                  className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border disabled:opacity-30"
                >
                  <IconChevronDown size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Quitar ${config.itemLabel.toLowerCase()}`}
                  title="Quitar"
                  onClick={() => onChange(items.filter((_, i) => i !== index))}
                  className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border"
                >
                  <IconX size={13} aria-hidden="true" />
                </button>
              </div>
            </div>

            <Input
              label={config.titleLabel}
              value={item.title}
              onChange={(event) => update(index, { title: event.target.value })}
            />
            {config.subtitle ? (
              <Input
                label="Rol o ubicación"
                value={item.subtitle}
                onChange={(event) => update(index, { subtitle: event.target.value })}
              />
            ) : null}
            <Textarea
              label={config.textLabel}
              rows={kind === "faq" ? 2 : 3}
              value={item.text}
              onChange={(event) => update(index, { text: event.target.value })}
            />
            {config.image ? (
              <ImageField
                label={kind === "testimonios" ? "Foto (opcional)" : "Imagen"}
                value={item.imageUrl}
                onChange={(value) => update(index, { imageUrl: value })}
              />
            ) : null}
            {config.href ? (
              <Input
                label="Enlace (opcional)"
                value={item.href}
                placeholder="/campos, https://..."
                onChange={(event) => update(index, { href: event.target.value })}
              />
            ) : null}
          </div>
        ))
      )}
    </div>
  );
}

/** Campo de imagen: URL manual o subida al storage local del panel. */
export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  hint?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    setUploadError(null);
    if (!file) return;
    if (file.size <= 0) {
      setUploadError("Elegí una imagen.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError("La imagen supera los 8 MB.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setUploadError("Solo JPG, PNG, WEBP o AVIF.");
      return;
    }

    const body = new FormData();
    body.set("kind", "site");
    body.set("id", "site");
    body.set("image", file);

    setUploading(true);
    try {
      const response = await fetch("/api/admin/images/upload", { method: "POST", body });
      const data = (await response.json().catch(() => null)) as {
        uploaded?: { publicUrl?: string };
        error?: string;
      } | null;
      if (!response.ok || !data?.uploaded?.publicUrl) {
        setUploadError(data?.error ?? "No se pudo subir la imagen.");
        return;
      }
      onChange(data.uploaded.publicUrl);
    } catch {
      setUploadError("No se pudo conectar. Probá de nuevo.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div>
      <Input
        label={label}
        hint={hint ?? "Pegá una URL o subí una imagen"}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value.trim() === "" ? null : event.target.value)}
        placeholder="/uploads/... o https://..."
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          aria-label={`Subir ${label.toLowerCase()}`}
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? "Subiendo…" : "Subir imagen"}
        </Button>
        {value ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            Quitar
          </Button>
        ) : null}
        {uploadError ? (
          <span className="text-xs text-red-700" role="alert">
            {uploadError}
          </span>
        ) : null}
      </div>
      {value ? (
        <div className="border-arena bg-beige-200 rounded-suave mt-3 overflow-hidden border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-32 w-full object-cover" />
        </div>
      ) : null}
    </div>
  );
}

/** Editor de listas de enlaces (cabecera, pie). */
export function LinksEditor({
  title,
  links,
  onChange,
  max = 10,
}: {
  title: string;
  links: SiteLink[];
  onChange: (links: SiteLink[]) => void;
  max?: number;
}) {
  function updateLink(index: number, patch: Partial<SiteLink>) {
    onChange(links.map((link, i) => (i === index ? { ...link, ...patch } : link)));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-tinta text-sm font-medium">{title}</p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={links.length >= max}
          onClick={() => onChange([...links, { label: "", href: "" }])}
        >
          + Agregar
        </Button>
      </div>
      {links.length === 0 ? (
        <p className="text-gris-calido text-xs">Sin enlaces.</p>
      ) : (
        <div className="space-y-2">
          {links.map((link, index) => (
            <div key={index} className="flex items-start gap-2">
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                <Input
                  label="Texto"
                  value={link.label}
                  onChange={(event) => updateLink(index, { label: event.target.value })}
                />
                <Input
                  label="Enlace"
                  value={link.href}
                  placeholder="/campos, mailto:..., https://..."
                  onChange={(event) => updateLink(index, { href: event.target.value })}
                />
              </div>
              <button
                type="button"
                aria-label="Quitar enlace"
                title="Quitar enlace"
                onClick={() => onChange(links.filter((_, i) => i !== index))}
                className="border-arena text-gris-calido hover:text-tinta rounded-suave mt-7 grid size-8 shrink-0 place-items-center border"
              >
                <IconX size={14} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Lista de textos simples editada como una línea por ítem. */
export function StringListField({
  label,
  value,
  onChange,
  hint,
  rows = 4,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  hint?: string;
  rows?: number;
}) {
  return (
    <Textarea
      label={label}
      hint={hint ?? "Una por línea"}
      rows={rows}
      value={value.join("\n")}
      onChange={(event) => onChange(event.target.value.split("\n"))}
    />
  );
}

export function StatsEditor({
  stats,
  onChange,
}: {
  stats: Array<{ value: string; label: string }>;
  onChange: (stats: Array<{ value: string; label: string }>) => void;
}) {
  function update(index: number, patch: Partial<{ value: string; label: string }>) {
    onChange(stats.map((stat, i) => (i === index ? { ...stat, ...patch } : stat)));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-tinta text-sm font-medium">
          Estadísticas <span className="text-gris-calido font-normal">(máx. 8)</span>
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={stats.length >= 8}
          onClick={() => onChange([...stats, { value: "", label: "" }])}
        >
          + Agregar
        </Button>
      </div>
      <p className="text-gris-calido text-xs">
        Podés usar <code className="font-mono">{"{campos}"}</code> y{" "}
        <code className="font-mono">{"{departamentos}"}</code> para mostrar datos reales.
      </p>
      {stats.map((stat, index) => (
        <div key={index} className="flex items-start gap-2">
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[8rem_1fr]">
            <Input
              label="Valor"
              value={stat.value}
              onChange={(event) => update(index, { value: event.target.value })}
            />
            <Input
              label="Etiqueta"
              value={stat.label}
              onChange={(event) => update(index, { label: event.target.value })}
            />
          </div>
          <button
            type="button"
            aria-label="Quitar estadística"
            title="Quitar estadística"
            onClick={() => onChange(stats.filter((_, i) => i !== index))}
            className="border-arena text-gris-calido hover:text-tinta rounded-suave mt-7 grid size-8 shrink-0 place-items-center border"
          >
            <IconX size={14} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function StepsEditor({
  steps,
  onChange,
}: {
  steps: Array<{ title: string; text: string }>;
  onChange: (steps: Array<{ title: string; text: string }>) => void;
}) {
  function update(index: number, patch: Partial<{ title: string; text: string }>) {
    onChange(steps.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-tinta text-sm font-medium">Pasos del proceso</p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={steps.length >= 8}
          onClick={() => onChange([...steps, { title: "", text: "" }])}
        >
          + Agregar paso
        </Button>
      </div>
      {steps.map((step, index) => (
        <div key={index} className="rounded-suave border-arena bg-crema space-y-3 border p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-gris-calido text-xs font-medium">Paso {index + 1}</p>
            <button
              type="button"
              aria-label="Quitar paso"
              title="Quitar paso"
              onClick={() => onChange(steps.filter((_, i) => i !== index))}
              className="border-arena text-gris-calido hover:text-tinta rounded-suave grid size-7 place-items-center border"
            >
              <IconX size={13} aria-hidden="true" />
            </button>
          </div>
          <Input
            label="Título"
            value={step.title}
            onChange={(event) => update(index, { title: event.target.value })}
          />
          <Textarea
            label="Texto"
            rows={2}
            value={step.text}
            onChange={(event) => update(index, { text: event.target.value })}
          />
        </div>
      ))}
    </div>
  );
}
