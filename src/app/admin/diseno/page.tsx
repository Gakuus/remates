import { container } from "@/platform/container";
import { SiteEditor } from "@/ui/features/admin/site-editor";

export const dynamic = "force-dynamic";

export const metadata = { title: "Personalizar sitio · Administración" };

export default async function AdminSitePage() {
  const content = await container.useCases.getSiteContent();
  return <SiteEditor initialContent={content} />;
}
