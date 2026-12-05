import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit note" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div>
      <PageIntro kicker="Journal" title={post.title} lede={COUNT_LINE} />
      <Flash saved={query.saved} error={query.error} />
      <PostForm
        id={post.id}
        title={post.title}
        slug={post.slug}
        excerpt={post.excerpt}
        content={post.content}
        authorName={post.authorName}
        published={post.published}
      />
      <form action={deletePost} className="fields" style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={post.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this note from the journal.</span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete note
        </button>
      </form>
    </div>
  );
}
