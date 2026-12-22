import Link from "next/link";
import { forwardRef } from "react";
import type { AnchorHTMLAttributes, ReactNode } from "react";

interface SiteLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: ReactNode;
}

/**
 * Enlace del sitio editable desde el panel: rutas internas usan `next/link`
 * y el resto (mailto, tel, anclas, https) se renderiza como `<a>` común.
 */
export const SiteLink = forwardRef<HTMLAnchorElement, SiteLinkProps>(function SiteLink(
  { href, children, ...props },
  ref,
) {
  const isInternal = href.startsWith("/") || href.startsWith("#");
  if (isInternal) {
    return (
      <Link ref={ref} href={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a ref={ref} href={href} {...props}>
      {children}
    </a>
  );
});
