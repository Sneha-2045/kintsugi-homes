import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { blogPosts, getBlogPost } from "@/data/blog-posts";
import { breadcrumbSchema, canonicalLink, canonicalUrl } from "@/lib/seo";
import { getPublishedBlog, toBlogPost, type GeneratedBlog } from "@/lib/generated-blogs";

export const Route = createFileRoute("/articles_/$slug")({
  loader: ({ params }) => getPublishedBlog(params.slug),
  head: ({ params, loaderData }) => {
    const generated = loaderData;
    const post = getBlogPost(params.slug) ?? (generated ? toBlogPost(generated) : undefined);
    if (!post) return { meta: [{ title: "Article not found | Rylestate" }] };
    const faqSchema = generated?.faqs?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: generated.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          },
        ]
      : [];
    return {
      meta: [
        { title: generated?.metaTitle || `${post.title} | Rylestate` },
        { name: "description", content: generated?.metaDescription || post.excerpt },
        { property: "og:title", content: post.title },
        { property: "og:description", content: generated?.metaDescription || post.excerpt },
        { property: "og:image", content: generated?.featuredImage || post.image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: generated?.metaTitle || post.title },
        { name: "twitter:description", content: generated?.metaDescription || post.excerpt },
      ],
      links: [canonicalLink(`/articles/${post.slug}`)],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt,
            image:
              generated?.featuredImage ||
              (post.image.startsWith("https://") ? post.image : canonicalUrl(post.image)),
            datePublished: post.publishedAt,
            dateModified: post.publishedAt,
            author: { "@type": "Organization", name: "Rylestate" },
            publisher: { "@type": "Organization", name: "Rylestate" },
            mainEntityOfPage: canonicalUrl(`/articles/${post.slug}`),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(
            breadcrumbSchema([
              { name: "Home", pathname: "/" },
              { name: "Articles & guides", pathname: "/articles" },
              { name: post.title, pathname: `/articles/${post.slug}` },
            ]),
          ),
        },
        ...faqSchema.map((schema) => ({
          type: "application/ld+json",
          children: JSON.stringify(schema),
        })),
      ],
    };
  },
  component: BlogArticlePage,
});

function BlogArticlePage() {
  const { slug } = Route.useParams();
  const generated = Route.useLoaderData() as GeneratedBlog | undefined;
  const post = getBlogPost(slug) ?? (generated ? toBlogPost(generated) : undefined);
  if (!post) {
    return (
      <PageShell
        title="Article not found"
        description="This guide may have moved or the link may be incorrect."
      >
        <Link
          to="/articles"
          className="inline-flex items-center gap-2 text-primary-light hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Browse all articles
        </Link>
      </PageShell>
    );
  }

  const related = blogPosts
    .filter((item) => item.slug !== post.slug && item.category === post.category)
    .slice(0, 3);
  const isRentalGuide = /rental|renting|affordable/i.test(`${post.category} ${post.title}`);

  return (
    <PageShell title={post.title} showHeading={false}>
      <article className="mx-auto max-w-4xl">
        <Link
          to="/articles"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> All articles
        </Link>
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-light">
            {post.category}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-foreground sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span>By Koushik A. · Rylestate</span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {new Date(`${post.publishedAt}T12:00:00`).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" aria-hidden="true" />
              {post.readMinutes} min read
            </span>
          </div>
        </header>

        {!generated ? (
          <figure className="mt-8 overflow-hidden rounded-3xl border border-border bg-elevated">
            <img
              src={post.image}
              alt={post.imageAlt}
              className="aspect-[16/9] w-full object-cover"
              fetchPriority="high"
            />
            {generated?.featuredImageAttribution ? (
              <figcaption className="px-3 py-2 text-xs text-muted-foreground">
                Photo by{" "}
                <a
                  href={generated.featuredImageAttribution.photographerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {generated.featuredImageAttribution.photographer}
                </a>{" "}
                on{" "}
                <a
                  href={generated.featuredImageAttribution.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {generated.featuredImageAttribution.provider}
                </a>
                {" · "}
                <a
                  href={generated.featuredImageAttribution.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {generated.featuredImageAttribution.license}
                </a>
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        <div className="article-reading mt-9">
          <MarkdownArticle content={post.content} />
        </div>

        {generated?.faqs?.length ? (
          <section className="mt-10 space-y-4" aria-labelledby="generated-article-faqs">
            <h2 id="generated-article-faqs" className="font-serif text-2xl font-bold">
              Frequently asked questions
            </h2>
            {generated.faqs.map((faq, index) => (
              <details
                key={`${generated.id}-faq-${index}`}
                className="rounded-xl border border-border bg-card p-4"
              >
                <summary className="cursor-pointer font-semibold">{faq.question}</summary>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </section>
        ) : null}
        {generated?.sources?.length ? (
          <aside className="mt-8 rounded-xl border border-border bg-card p-5">
            <h2 className="font-semibold">Sources</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {generated.sources.map((source) => (
                <li key={source}>
                  <a
                    href={source}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="break-all text-primary-light underline"
                  >
                    {source}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}

        <aside className="mt-10 rounded-2xl border border-primary/25 bg-primary/5 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-foreground">Keep exploring your housing options</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Compare listings and use the original provider’s details to confirm availability,
            pricing, and terms.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {isRentalGuide ? (
              <Link
                to="/properties"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Explore properties and rentals <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link
              to="/us-properties"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary/50"
            >
              Browse US opportunities <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            Educational information only. Examples are illustrative, terms vary by location, and
            this article is not legal, tax, mortgage, or investment advice.
          </p>
        </aside>
      </article>

      {related.length ? (
        <section className="mx-auto mt-16 max-w-6xl" aria-labelledby="related-articles-heading">
          <h2 id="related-articles-heading" className="text-2xl font-bold text-foreground">
            More in {post.category}
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  to="/articles/$slug"
                  params={{ slug: item.slug }}
                  className="group flex h-full overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/50"
                >
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    className="w-28 shrink-0 object-cover sm:w-36"
                  />
                  <span className="p-4">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-primary-light">
                      {item.readMinutes} min read
                    </span>
                    <span className="mt-2 block font-semibold leading-snug text-foreground group-hover:text-primary-light">
                      {item.title}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageShell>
  );
}

type ArticleBlock =
  | { type: "heading"; text: string; level: 2 | 3 }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; rows: string[][] };

function MarkdownArticle({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ArticleBlock[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index]?.trim() ?? "";
    if (!line) {
      index += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "heading", text: line.slice(4), level: 3 });
      index += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", text: line.slice(3), level: 2 });
      index += 1;
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (lines[index]?.trim().startsWith("|")) {
        const cells = lines[index]!.trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((cell) => cell.trim());
        if (!cells.every((cell) => /^:?-{2,}:?$/.test(cell))) rows.push(cells);
        index += 1;
      }
      blocks.push({ type: "table", rows });
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (lines[index]?.trim().startsWith("- ")) {
        items.push(lines[index]!.trim().slice(2));
        index += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }
    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index]?.trim() ?? "";
      if (
        !current ||
        current.startsWith("### ") ||
        current.startsWith("## ") ||
        current.startsWith("- ") ||
        current.startsWith("|")
      )
        break;
      paragraph.push(current);
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return (
    <div className="space-y-6 text-base leading-8 text-foreground sm:text-lg">
      {blocks.map((block, blockIndex) => {
        if (block.type === "heading" && block.level === 2)
          return (
            <h2
              key={blockIndex}
              className="pt-3 font-serif text-2xl font-bold leading-tight sm:text-3xl"
            >
              {block.text}
            </h2>
          );
        if (block.type === "heading")
          return (
            <h3 key={blockIndex} className="pt-2 text-xl font-bold leading-snug">
              {block.text}
            </h3>
          );
        if (block.type === "list")
          return (
            <ul key={blockIndex} className="list-disc space-y-2 pl-6 marker:text-primary">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="pl-1">
                  {renderLinks(item)}
                </li>
              ))}
            </ul>
          );
        if (block.type === "table")
          return (
            <div key={blockIndex} className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                <thead className="bg-elevated">
                  {block.rows.slice(0, 1).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <th key={cellIndex} className="px-4 py-3 font-semibold">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {block.rows.slice(1).map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-t border-border">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-3">
                          {cell.replaceAll("**", "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        return <p key={blockIndex}>{renderLinks(block.text)}</p>;
      })}
    </div>
  );
}

function renderLinks(text: string) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)]+\)|https?:\/\/[^\s)]+)/g);
  return parts.map((part, index) => {
    const internal = part.match(
      /^\[([^\]]+)\]\((\/(?:properties|us-properties|tools\/[a-z-]+|rent-rewards|articles|mortgage-rates))\)$/,
    );
    if (internal) {
      const [, label, href] = internal;
      return (
        <a
          key={`${index}-${href}`}
          href={href}
          className="text-primary-light underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          {label}
        </a>
      );
    }
    if (!/^https?:\/\//.test(part)) return part;
    const trimmed = part.replace(/[.,;!?]+$/, "");
    const suffix = part.slice(trimmed.length);
    return (
      <span key={`${index}-${trimmed}`}>
        <a
          href={trimmed}
          target="_blank"
          rel="noreferrer noopener"
          className="break-all text-primary-light underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          {trimmed.replace(/^https?:\/\//, "")}
        </a>
        {suffix}
      </span>
    );
  });
}
