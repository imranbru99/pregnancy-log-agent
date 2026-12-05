import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal admin" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Journal" title="Notes" lede={COUNT_LINE} />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/blog/new">
          New note
        </Link>
      </p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>{post.title}</Link> · {post.published ? "Published" : "Draft"} · /blog/{post.slug}
          </li>
        ))}
      </ul>
    </div>
  );
}
