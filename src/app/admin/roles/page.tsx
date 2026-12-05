import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireOffice();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { users: true, permissions: true } } } });
  return (
    <div>
      <PageIntro
        kicker="Roles"
        title="ADMIN, STAFF, and USER"
        lede={actor.role === "STAFF" ? `Staff cannot edit roles. ${COUNT_LINE}` : COUNT_LINE}
      />
      <ul>
        {roles.map((role) => (
          <li key={role.id}>
            <Link href={`/admin/roles/${role.id}`}>{role.name}</Link> · {role._count.users} people · {role._count.permissions} permissions
            <div className="muted">{role.description}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
