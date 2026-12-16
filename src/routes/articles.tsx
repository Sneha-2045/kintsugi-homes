import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock3, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageShell } from "@/components/layout/PageShell";
import { PropertyCard } from "@/components/property/PropertyCard";
import { blogPosts, type BlogPost } from "@/data/blog-posts";
import { usListings } from "@/data/us-listings";
import { apifyForeclosures } from "@/data/apify-foreclosures";
import { tranchiProperties } from "@/data/tranchi-properties";
import { canonicalLink } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import { getPublishedBlogs } from "@/lib/generated-blogs";

export const Route = createFileRoute("/articles")({
  head: () => ({
    meta: [
      { title: "Real Estate Guides & Articles | Rylestate" },
      {
        name: "description",
        content: "Practical guides for US renters, homebuyers, landlords, and property investors.",
      },
      { property: "og:title", content: "Real Estate Guides & Articles | Rylestate" },
      {
        property: "og:description",
        content: "Practical guides for US renters, homebuyers, landlords, and property investors.",
      },
    ],
    links: [canonicalLink("/articles")],
  }),
  component: ArticlesPage,
});

function ArticlesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All topics");
  const { data: generatedPosts = [] } = useQuery({
    queryKey: ["published-blogs"],
    queryFn: getPublishedBlogs,
  });
  const allPosts = useMemo(() => {
    const generatedSlugs = new Set(generatedPosts.map((post) => post.slug));
    return [...generatedPosts, ...blogPosts.filter((post) => !generatedSlugs.has(post.slug))];
  }, [generatedPosts]);
  const categories = useMemo(
    () => ["All topics", ...new Set(allPosts.map((post) => post.category))],
    [allPosts],
  );
  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allPosts.filter((post) => {
      const matchesCategory = category === "All topics" || post.category === category;
      const matchesSearch =
        !query ||
        `${post.title} ${post.excerpt} ${post.category} ${post.content}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [allPosts, category, search]);
  const featuredPost = category === "All topics" && !search.trim() ? filteredPosts[0] : undefined;
  const remainingPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;
  const featuredUsListings = [
    usListings.find((listing) => listing.sourceUrl?.includes("auction.com")),
    apifyForeclosures[0],
    tranchiProperties[0],
  ].filter((listing): listing is (typeof usListings)[number] => Boolean(listing));

  return (
    <PageShell
      title="Housing guides and articles"
      description="Practical reading for renters, homebuyers, landlords, and property investors across the United States."
    >
      {featuredPost ? <FeaturedBlogPost post={featuredPost} /> : null}
      <section className="mb-8" aria-label="Search and filter blog articles">
        <label className="block max-w-2xl text-sm font-medium" htmlFor="article-search">
          Search articles
          <span className="relative mt-2 block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="article-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search renting, mortgages, auctions, AI…"
              className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </span>
        </label>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2" aria-label="Article topics">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${category === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
        </p>
      </section>
      {remainingPosts.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {remainingPosts.map((post) => (
            <li key={post.slug}>
              <BlogPostCard post={post} />
            </li>
          ))}
        </ul>
      ) : !featuredPost ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="font-semibold">No matching articles</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a broader search or choose another topic.
          </p>
        </div>
      ) : null}

      <section className="mt-16" aria-labelledby="us-property-guides-heading">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-light">
              From the US market
            </p>
            <h2 id="us-property-guides-heading" className="mt-2 text-3xl font-bold text-foreground">
              Explore US property opportunities
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Browse auction, foreclosure, and investment listings alongside our property guides.
              Estimates are labeled where source pricing is unavailable.
            </p>
          </div>
          <Link
            to="/us-properties"
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Browse all US listings
          </Link>
        </div>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredUsListings.map((property) => (
            <li key={property.id}>
              <PropertyCard property={property} />
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}

function FeaturedBlogPost({ post }: { post: BlogPost }) {
  return (
    <article className="mb-10 grid overflow-hidden rounded-3xl border border-border bg-card lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative min-h-64 overflow-hidden bg-elevated lg:min-h-[360px]">
        <img
          src={post.image}
          alt={post.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <span className="absolute left-5 top-5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur">
          Featured guide
        </span>
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-light">
          {post.category}
        </p>
        <h2 className="mt-3 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
          {post.title}
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <PostMeta post={post} className="mt-5" />
        <Link
          to="/articles/$slug"
          params={{ slug: post.slug }}
          className="mt-7 inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Read the guide <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

function BlogPostCard({ post }: { post: BlogPost }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg">
      <Link
        to="/articles/$slug"
        params={{ slug: post.slug }}
        className="relative block aspect-[16/10] overflow-hidden bg-elevated"
        aria-label={`Read ${post.title}`}
      >
        <img
          src={post.image}
          alt={post.imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
          {post.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-serif text-xl leading-snug text-foreground sm:text-2xl">
          <Link
            to="/articles/$slug"
            params={{ slug: post.slug }}
            className="hover:text-primary-light"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
        <PostMeta post={post} className="mt-5" />
        <Link
          to="/articles/$slug"
          params={{ slug: post.slug }}
          className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-primary-light hover:text-primary"
        >
          Read article{" "}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

function PostMeta({ post, className = "" }: { post: BlogPost; className?: string }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
        {new Date(`${post.publishedAt}T12:00:00`).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
        {post.readMinutes} min read
      </span>
    </div>
  );
}
