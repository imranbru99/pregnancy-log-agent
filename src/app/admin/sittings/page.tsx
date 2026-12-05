import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { SittingTable } from "@/components/tables";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All sittings" };

export default async function AdminSittingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("log.read.all");
  const query = await searchParams;
  const rows = await prisma.sitting.findMany({
    orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageIntro kicker="Sittings" title="Every sitting on this install" lede={COUNT_LINE} />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/sittings/new">
          New sitting
        </Link>
      </p>
      <SittingTable rows={rows} base="/admin/sittings" />
    </div>
  );
}
