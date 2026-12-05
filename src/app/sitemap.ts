import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const paths = [
    "",
    "/about",
    "/features",
    "/how-it-works",
    "/ledger",
    "/sitting",
    "/count",
    "/pricing",
    "/blog",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/accessibility",
    "/login",
    "/register",
    "/server-error",
  ];
  const entries: MetadataRoute.Sitemap = paths.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority: path === "" ? 1 : 0.6 }));
  try {
    const posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    for (const post of posts) {
      entries.push({ url: `${base}/blog/${post.slug}`, lastModified: post.updatedAt, changeFrequency: "monthly", priority: 0.5 });
    }
  } catch {
    return entries;
  }
  return entries;
}
