export const SITE_ORIGIN = "https://www.rylestate.com";

export function canonicalUrl(pathname: string): string {
  const path = pathname === "/" ? "/" : `/${pathname.replace(/^\/+|\/+$/g, "")}`;
  return new URL(path, SITE_ORIGIN).toString();
}

export function canonicalLink(pathname: string) {
  return { rel: "canonical", href: canonicalUrl(pathname) };
}

export function breadcrumbSchema(items: Array<{ name: string; pathname: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.pathname),
    })),
  };
}
