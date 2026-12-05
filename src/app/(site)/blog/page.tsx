import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="wrap">
      <PageIntro
        kicker="Journal"
        title="Notes on the ledger"
        lede="These posts explain how Weekline files a count. They do not tell you what a count means."
      />
      <div className="stack">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">{formatDay(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <p className="muted">{post.authorName}</p>
          </article>
        ))}
        {!posts.length ? <p>No notes are published yet.</p> : null}
      </div>
    </div>
  );
}
