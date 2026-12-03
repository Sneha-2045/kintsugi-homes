import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { SectionHeader } from "@/components/common/SectionHeader";
import { blogPosts } from "@/data/blog-posts";

export function AudioArticles() {
  const featuredPosts = blogPosts.slice(0, 6);

  return (
    <section className="bg-background py-16 md:py-24" aria-labelledby="home-articles-title">
      <div className="container-page">
        <SectionHeader
          eyebrow={
            <Badge variant="blue" size="md">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Guides & insights
            </Badge>
          }
          serif
          title="Latest Housing Guides"
          subtitle="Practical reads for renters, homebuyers, landlords, and property investors."
          action={
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-light hover:text-primary"
            >
              All articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
          className="mb-10"
        />
        <h2 id="home-articles-title" className="sr-only">
          Latest housing guides and articles
        </h2>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {featuredPosts.map((post) => (
            <li key={post.slug} className="min-w-0">
              <article className="group flex h-full min-h-72 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40">
                <Link
                  to="/articles/$slug"
                  params={{ slug: post.slug }}
                  className="relative block h-48 shrink-0 overflow-hidden bg-elevated"
                  aria-label={`Read ${post.title}`}
                >
                  <img
                    src={post.image}
                    alt={post.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-light">
                    {post.category}
                    <span className="text-subtle">·</span>
                    <span className="inline-flex items-center gap-1 font-normal normal-case tracking-normal text-muted-foreground">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {post.readMinutes} min read
                    </span>
                  </p>
                  <h3 className="mt-3 text-xl font-semibold leading-snug text-foreground">
                    <Link
                      to="/articles/$slug"
                      params={{ slug: post.slug }}
                      className="hover:text-primary-light"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
                  <Link
                    to="/articles/$slug"
                    params={{ slug: post.slug }}
                    className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-primary-light hover:text-primary"
                  >
                    Read article
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
