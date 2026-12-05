import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro kicker="People" title="Create an account" lede={COUNT_LINE} />
      <UserForm roles={roles} canEditRole={actor.role === "ADMIN"} />
    </div>
  );
}
