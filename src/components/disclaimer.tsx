import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export function CountLine() {
  return (
    <p className="count-line" role="note">
      {COUNT_LINE}
    </p>
  );
}

export function Disclaimer() {
  return (
    <p className="muted" style={{ marginTop: "1rem" }}>
      {COUNT_LINE} {BOUNDARY}
    </p>
  );
}
