// Events happen in Kenya, wherever the visitor's device thinks it is
const zone = { timeZone: 'Africa/Nairobi' };
const format = (options) => new Intl.DateTimeFormat('en-US', { ...options, ...zone });
const parts = {
  month: format({ month: 'short' }),
  day: format({ day: 'numeric' }),
  weekday: format({ weekday: 'short' }),
  year: format({ year: 'numeric' }),
  time: format({ hour: 'numeric', minute: '2-digit' }),
  long: new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', ...zone }),
};

const plain = (text) => text.replace(/\u202f/g, ' ');

export const monthOf = (iso) => parts.month.format(new Date(iso));
export const dayOf = (iso) => parts.day.format(new Date(iso));
export const yearOf = (iso) => parts.year.format(new Date(iso));
export const shortDate = (iso) => `${parts.weekday.format(new Date(iso))} ${dayOf(iso)} ${monthOf(iso)}`;
export const longDate = (iso) => parts.long.format(new Date(iso));
export const dateTime = (iso) => `${shortDate(iso)}, ${timeOf(iso)}`;
export const timeOf = (iso) => plain(parts.time.format(new Date(iso)));

/** "2:00 – 4:00 PM", "10:00 AM – 1:00 PM" or, for events ending another day, "8:00 AM – Sun 15 Mar". */
export function timeRange(start, end) {
  if (!end) return timeOf(start);
  if (longDate(start) !== longDate(end)) return `${timeOf(start)} – ${shortDate(end)}`;
  const [from, to] = [timeOf(start), timeOf(end)];
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)} – ${to}` : `${from} – ${to}`;
}

const endOf = (event) => new Date(event.end_date || event.date).getTime();

/** Split into upcoming (soonest first) and past (latest first). */
export function splitEvents(events, now) {
  const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
  return { upcoming: sorted.filter((e) => endOf(e) >= now), past: sorted.filter((e) => endOf(e) < now).reverse() };
}
