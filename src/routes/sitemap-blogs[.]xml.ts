import { createFileRoute } from "@tanstack/react-router";

type BlogResponse = { blogs?: Array<{ slug: string; updatedAt?: string; publishedAt?: string }> };

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const Route = createFileRoute("/sitemap-blogs.xml")({
  server: {
    handlers: {
      GET: async () => {
        const apiBase = (
          process.env["VITE_API_BASE_URL"] ??
          process.env["API_BASE_URL"] ??
          ""
        ).replace(/\/$/, "");
        if (!apiBase) return new Response("Blog API is not configured.", { status: 503 });
        try {
          const response = await fetch(`${apiBase}/api/blogs?limit=100`, {
            signal: AbortSignal.timeout(10_000),
          });
          if (!response.ok) throw new Error(`Blog API returned ${response.status}.`);
          const { blogs = [] } = (await response.json()) as BlogResponse;
          const entries = blogs
            .filter(
              (blog) =>
                typeof blog.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(blog.slug),
            )
            .map((blog) => {
              const lastModified = blog.updatedAt ?? blog.publishedAt;
              const lastmod =
                lastModified && Number.isFinite(Date.parse(lastModified))
                  ? `\n    <lastmod>${escapeXml(new Date(lastModified).toISOString().slice(0, 10))}</lastmod>`
                  : "";
              return `  <url>\n    <loc>https://www.rylestate.com/articles/${encodeURIComponent(blog.slug)}</loc>${lastmod}\n  </url>`;
            })
            .join("\n");
          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
          return new Response(xml, {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=300, s-maxage=300",
            },
          });
        } catch (error) {
          console.error(
            "[sitemap-blogs] Could not load published articles",
            error instanceof Error ? error.message : "Unknown error",
          );
          return new Response("Blog sitemap is temporarily unavailable.", { status: 503 });
        }
      },
    },
  },
});
