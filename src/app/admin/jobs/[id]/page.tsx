import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <div className="prose">
      <PageIntro kicker={job.status} title={job.type} lede={COUNT_LINE} />
      <p>Created {formatWhen(job.createdAt)} UTC by {job.createdBy?.email || "unknown"}.</p>
      <p>Attempts: {job.attempts}. Run at {formatWhen(job.runAt)} UTC.</p>
      <h2>Payload</h2>
      <pre>{job.payload}</pre>
      <h2>Result</h2>
      <p>{job.result || "No result yet."}</p>
      {job.lastError ? (
        <>
          <h2>Error</h2>
          <p>{job.lastError}</p>
        </>
      ) : null}
    </div>
  );
}
