import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireOffice();
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <div>
      <PageIntro
        kicker="Permissions"
        title="What each key allows"
        lede={`Admin actions also check the role name. Staff cannot delete users or edit roles even if a key were added. ${COUNT_LINE}`}
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Meaning</th>
              <th>Roles</th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>
                  {permission.name}
                  <div className="muted">{permission.description}</div>
                </td>
                <td>{permission.roles.map((row) => row.role.name).join(", ") || "None"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
