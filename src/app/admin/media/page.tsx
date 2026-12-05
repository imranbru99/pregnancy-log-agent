import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Media"
        title="Path register"
        lede={`Names and paths already on this install. There is no upload. ${COUNT_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      {assets.map((asset) => (
        <form action={saveMedia} className="fields card" key={asset.id} style={{ marginBottom: "0.8rem" }}>
          <input type="hidden" name="id" value={asset.id} />
          <label>
            Name
            <input name="name" defaultValue={asset.name} />
          </label>
          <label>
            Path
            <input name="path" defaultValue={asset.path} />
          </label>
          <label>
            MIME
            <input name="mime" defaultValue={asset.mime} />
          </label>
          <label>
            Note
            <input name="note" defaultValue={asset.note} />
          </label>
          <p>
            <a href={asset.path}>Open {asset.path}</a>
          </p>
          <button className="btn" type="submit">
            Save
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form action={deleteMedia} key={`del-${asset.id}`}>
          <input type="hidden" name="id" value={asset.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Remove {asset.name} from the register</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete
          </button>
        </form>
      ))}
      <h2>Add a path</h2>
      <form action={saveMedia} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" placeholder="/media/example.svg" required />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add path
        </button>
      </form>
    </div>
  );
}
