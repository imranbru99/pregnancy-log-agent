import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  const paragraphs = post.content.split(/\n\n+/).map((part) => part.trim()).filter(Boolean);
  return (
    <article className="wrap prose">
      <PageIntro kicker={formatDay(post.publishedAt)} title={post.title} lede={post.excerpt} />
      <p className="muted">{post.authorName}</p>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
    </article>
  );
}
