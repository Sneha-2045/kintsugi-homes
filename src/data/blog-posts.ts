export type BlogPost = {
  order: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  publishedAt: string;
  readMinutes: number;
  content: string;
};

const files = import.meta.glob("../content/blogs/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function parsePost(source: string): BlogPost {
  const [, frontmatter = "", content = ""] =
    source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/) ?? [];
  const fields = new Map<string, string>();
  for (const line of frontmatter.split("\n")) {
    const match = line.match(/^([a-zA-Z]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    const value = rawValue.replace(/^"|"$/g, "");
    fields.set(key, value);
  }

  const required = (key: string) => {
    const value = fields.get(key);
    if (!value) throw new Error(`Blog post is missing required '${key}' metadata.`);
    return value;
  };

  return {
    order: Number(required("order")),
    slug: required("slug"),
    title: required("title"),
    category: required("category"),
    excerpt: required("excerpt"),
    image: required("image"),
    imageAlt: required("imageAlt"),
    publishedAt: required("publishedAt"),
    readMinutes: Number(required("readMinutes")),
    content: content.trim(),
  };
}

export const blogPosts = Object.values(files)
  .map(parsePost)
  .sort((a, b) => a.order - b.order);

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}
