import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { saveRole } from "@/server/admin-actions";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Role" };

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireOffice();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <div>
      <PageIntro kicker="Role" title={role.name} lede={COUNT_LINE} />
      <Flash saved={query.saved} error={query.error} />
      {actor.role === "STAFF" ? (
        <>
          <p>Staff cannot edit roles. The server action refuses a save from this role.</p>
          <ul>
            {permissions.map((permission) => (
              <li key={permission.id}>
                {selected.has(permission.id) ? "Held" : "Not held"} · {permission.name} · {permission.description}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <form action={saveRole} className="fields">
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required minLength={8} />
          </label>
          <fieldset>
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label className="check" key={permission.id}>
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} />
                <span>
                  {permission.name}
                  <span className="muted"> — {permission.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      )}
    </div>
  );
}
