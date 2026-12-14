// Dates and times in the church's time zone (from the CHMS), falling back to the phone's.
// Gregorian dates for now; the Ethiopian calendar display follows the CHMS settings in a later step.

function fmt(iso: string, timeZone: string | undefined, opts: Intl.DateTimeFormatOptions): string {
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat('en-US', { ...opts, timeZone }).format(d);
  } catch {
    return new Intl.DateTimeFormat('en-US', opts).format(d);
  }
}

export const formatDay = (iso: string, tz?: string) =>
  fmt(iso, tz, { weekday: 'short', month: 'short', day: 'numeric' });

export const formatTime = (iso: string, tz?: string) => fmt(iso, tz, { hour: 'numeric', minute: '2-digit' });

export const formatDate = (iso: string, tz?: string) =>
  fmt(iso, tz, { month: 'short', day: 'numeric', year: 'numeric' });

export const monthShort = (iso: string, tz?: string) => fmt(iso, tz, { month: 'short' }).toUpperCase();
export const dayOfMonth = (iso: string, tz?: string) => fmt(iso, tz, { day: 'numeric' });

/** "Sun, Dec 20 · 8:00 AM" */
export const formatWhen = (iso: string, tz?: string) => `${formatDay(iso, tz)} · ${formatTime(iso, tz)}`;

/** "8:00 AM – 10:30 AM" */
export const formatTimeRange = (start: string, end: string, tz?: string) =>
  `${formatTime(start, tz)} – ${formatTime(end, tz)}`;
