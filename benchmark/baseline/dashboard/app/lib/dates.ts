/**
 * Mock data is anchored to a fixed "today" so that it renders identically on
 * server and client and screenshots stay stable. Swap for real `new Date()`
 * once the API is live.
 */
export const TODAY = "2026-11-26";

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  const pa = Date.parse(a + "T00:00:00Z");
  const pb = Date.parse(b + "T00:00:00Z");
  return Math.round((pa - pb) / 86_400_000);
}

const dFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dFmtLong = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const wdFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
const tFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

export function fmtDate(iso: string): string {
  return dFmt.format(new Date(iso + "T00:00:00Z"));
}

export function fmtDateLong(iso: string): string {
  return dFmtLong.format(new Date(iso + "T00:00:00Z"));
}

export function fmtDateTime(isoTs: string): string {
  return tFmt.format(new Date(isoTs));
}

/** "Today", "Tomorrow", "Yesterday" or "Mon Nov 30". */
export function fmtRelativeDay(iso: string): { label: string; sub: string | null } {
  const d = diffDays(iso, TODAY);
  if (d === 0) return { label: "Today", sub: fmtDate(iso) };
  if (d === 1) return { label: "Tomorrow", sub: fmtDate(iso) };
  if (d === -1) return { label: "Yesterday", sub: fmtDate(iso) };
  const dt = new Date(iso + "T00:00:00Z");
  return { label: fmtDate(iso), sub: wdFmt.format(dt) };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function fmtUSD(n: number): string {
  return usd.format(n);
}
