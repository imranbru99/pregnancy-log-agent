import { NextResponse } from "next/server";
import { canReadLog, seesAllLogs, sittingWhere } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { dayKey } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!canReadLog(user)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const all = seesAllLogs(user) && can(user, "export.log");
  const rows = await prisma.sitting.findMany({
    where: all ? {} : sittingWhere(user),
    orderBy: [{ satOn: "asc" }, { createdAt: "asc" }],
    include: { user: { select: { email: true } } },
  });
  const csv = toCsv([
    ["sat_on", "week_number", "kick_count", "note", "email", "statement"],
    ...rows.map((row) => [dayKey(row.satOn), row.weekNumber, row.kickCount, row.note, row.user.email, COUNT_LINE]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="weekline-sittings.csv"',
    },
  });
}
