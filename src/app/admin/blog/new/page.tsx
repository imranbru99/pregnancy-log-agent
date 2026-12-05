import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { COUNT_LINE } from "@/lib/constants";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New note" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <div>
      <PageIntro kicker="Journal" title="Write a note" lede={COUNT_LINE} />
      <PostForm authorName={actor.name} />
    </div>
  );
}
