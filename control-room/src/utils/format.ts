const CLOCK_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Formats an epoch timestamp as a 24-hour `HH:MM:SS` clock, or `--:--:--` when absent. */
export function formatClockTime(timestamp: number | null): string {
  if (timestamp === null) return "--:--:--";
  return CLOCK_FORMAT.format(new Date(timestamp));
}

/** Full local date + time, used for tooltips on the "last updated" clock. */
export function formatFullTimestamp(timestamp: number | null): string {
  if (timestamp === null) return "No successful sync yet";
  return new Date(timestamp).toLocaleString();
}

/** Compact initials for a session avatar, e.g. `Suspicious_User` → `SU`, `Faculty_01` → `F0`. */
export function getUsernameInitials(username: string): string {
  const parts = username
    .trim()
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Stable render keys for append-only string feeds. Two identical strings get
 * different keys, and keys survive the backend trimming old entries from the front.
 */
export function buildStableKeys(items: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const occurrence = (seen.get(item) ?? 0) + 1;
    seen.set(item, occurrence);
    return `${occurrence}:${item}`;
  });
}
