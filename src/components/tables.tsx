import Link from "next/link";
import { formatDay } from "@/lib/format";

export type SittingRow = {
  id: string;
  weekNumber: number;
  kickCount: number;
  satOn: Date;
  note: string;
  user?: { name: string; email: string };
};

export function SittingTable({ rows, base }: { rows: SittingRow[]; base: string }) {
  if (!rows.length) return <p className="muted">No sittings in this view.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Week</th>
            <th>Kick count</th>
            {rows.some((row) => row.user) ? <th>Person</th> : null}
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{formatDay(row.satOn)}</Link>
              </td>
              <td>{row.weekNumber}</td>
              <td>{row.kickCount}</td>
              {row.user ? (
                <td>
                  {row.user.name}
                  <div className="muted">{row.user.email}</div>
                </td>
              ) : null}
              <td>{row.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type DayRow = {
  id: string;
  satOn: Date;
  weekNumber: number;
  kickSum: number;
  sittingCount: number;
  filedAt: Date;
  user?: { name: string; email: string };
};

export function DayTable({ rows }: { rows: DayRow[] }) {
  if (!rows.length) return <p className="muted">No filed day sum in this view. A sitting waits until the KICK_SUM job runs.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Week repeated</th>
            <th>Filed count</th>
            <th>Sittings in the filing</th>
            {rows.some((row) => row.user) ? <th>Person</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/days/${row.id}`}>{formatDay(row.satOn)}</Link>
              </td>
              <td>{row.weekNumber}</td>
              <td>{row.kickSum}</td>
              <td>{row.sittingCount}</td>
              {row.user ? (
                <td>
                  {row.user.name}
                  <div className="muted">{row.user.email}</div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
