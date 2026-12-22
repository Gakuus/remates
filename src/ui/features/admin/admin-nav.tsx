"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { IconArea, IconGavel, IconHouse, IconMail, IconSliders, IconWrench } from "@/ui/icons";

const NAV = [
  { href: "/admin", label: "Resumen", icon: IconArea, exact: true },
  { href: "/admin/diseno", label: "Personalizar sitio", icon: IconSliders, exact: false },
  { href: "/admin/campos", label: "Campos", icon: IconHouse, exact: false },
  { href: "/admin/remates", label: "Remates", icon: IconGavel, exact: false },
  { href: "/admin/maquinaria", label: "Maquinaria", icon: IconWrench, exact: false },
  { href: "/admin/consultas", label: "Consultas", icon: IconMail, exact: false },
];

/** Navegación lateral del panel (estilo dashboard). */
export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Secciones del panel"
      className="border-arena flex gap-1 overflow-x-auto border-t px-3 py-3 lg:flex-col lg:overflow-visible lg:border-t-0 lg:px-3 lg:py-2"
    >
      {NAV.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-suave inline-flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-monte text-crema-50"
                : "text-tinta-suave hover:bg-salvia-100 hover:text-monte"
            }`}
          >
            <Icon size={17} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
