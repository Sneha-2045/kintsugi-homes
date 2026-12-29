import { api } from "@/lib/api";
import type { BlogPost } from "@/data/blog-posts";

export type GeneratedBlog = {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  featuredImage: string;
  featuredImageDescription?: string;
  imageAlt: string;
  featuredImageAttribution?: {
    provider: string;
    photographer: string;
    photographerUrl: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
  } | null;
  faqs: Array<{ question: string; answer: string }>;
  schema: Record<string, unknown>;
  sources: string[];
  publishedAt: string;
  updatedAt: string;
};

export async function getPublishedBlogs() {
  try {
    const response = await api<{ blogs: GeneratedBlog[] }>("/api/blogs?limit=100");
    return response.blogs.map(toBlogPost);
  } catch {
    return [] as BlogPost[];
  }
}

export async function getPublishedBlog(slug: string) {
  try {
    const response = await api<{ blog: GeneratedBlog }>(`/api/blogs/${encodeURIComponent(slug)}`);
    return response.blog;
  } catch {
    return undefined;
  }
}

export function toBlogPost(blog: GeneratedBlog): BlogPost {
  return {
    order: 0,
    slug: blog.slug,
    title: blog.title,
    category: blog.category,
    excerpt: blog.excerpt,
    image: blog.featuredImage || "/images/house-placeholder.svg",
    imageAlt: blog.imageAlt || blog.title,
    publishedAt: blog.publishedAt.slice(0, 10),
    readMinutes: Math.max(1, Math.ceil(blog.content.split(/\s+/).length / 220)),
    content: blog.content,
  };
}
