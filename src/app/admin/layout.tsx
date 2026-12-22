import { cookies } from "next/headers";
import Link from "next/link";

import { adminSessionCookieName, verifyAdminSessionToken } from "@/infrastructure/admin/session";
import { AdminLogoutButton } from "@/ui/features/admin/logout-button";
import { AdminNav } from "@/ui/features/admin/admin-nav";

export const metadata = {
  title: "Administración · Campos del Uruguay",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const authed = await verifyAdminSessionToken(cookieStore.get(adminSessionCookieName())?.value);

  // El login se renderiza a pantalla completa, sin el chrome del dashboard.
  if (!authed) return <>{children}</>;

  return (
    <div className="bg-crema min-h-dvh lg:flex">
      <aside className="border-arena bg-blanco-roto border-b lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex h-16 items-center px-5 lg:h-20">
          <Link href="/admin" className="font-display text-monte-950 text-lg">
            Administración
          </Link>
        </div>
        <AdminNav />
        <p className="text-gris-calido border-arena mx-3 mt-4 hidden border-t px-3 pt-4 text-xs leading-relaxed lg:block">
          Los cambios de diseño se publican al instante en todo el sitio.
        </p>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-arena bg-blanco-roto flex h-16 items-center justify-between gap-4 border-b px-4 md:px-8">
          <p className="text-gris-calido-600 hidden text-sm sm:block">Panel de gestión</p>
          <div className="flex items-center gap-4">
            <Link href="/" target="_blank" className="text-tinta-suave text-sm hover:underline">
              Ver sitio ↗
            </Link>
            <AdminLogoutButton />
          </div>
        </header>
        <main className="px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
