/**
 * Display formatters shared by every app. Dates are stored UTC and shown in Africa/Accra
 * (GMT, no DST) as "14 Nov 2026, 07:42" (AGENTS.md §4). Phone numbers are always masked.
 */
const TZ = 'Africa/Accra';

function parts(d: Date | string) {
  const date = typeof d === 'string' ? new Date(d) : d;
  const f = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });
  const out: Record<string, string> = {};
  for (const p of f.formatToParts(date)) out[p.type] = p.value;
  return out as { day: string; month: string; year: string; hour: string; minute: string; second: string };
}

/** "14 Nov 2026, 07:42" */
export function formatDateTime(d: Date | string): string {
  const p = parts(d);
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute}`;
}

/** "14 Nov 2026" */
export function formatDate(d: Date | string): string {
  const p = parts(d);
  return `${p.day} ${p.month} ${p.year}`;
}

/** "07:42" or with seconds "07:42:10" */
export function formatTime(d: Date | string, opts: { seconds?: boolean } = {}): string {
  const p = parts(d);
  return opts.seconds ? `${p.hour}:${p.minute}:${p.second}` : `${p.hour}:${p.minute}`;
}

/** "+233 24 ••• 4521" from any Ghana number ("0241234521", "+233241234521", "24 123 4521"). */
export function maskPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  const local = digits.startsWith('233') ? digits.slice(3) : digits.replace(/^0/, '');
  if (local.length !== 9) return '•••';
  return `+233 ${local.slice(0, 2)} ••• ${local.slice(5)}`;
}

/** "24 123 4521" while typing a local Ghana number (max 9 digits after +233). */
export function formatLocalPhone(input: string): string {
  const d = input.replace(/\D/g, '').replace(/^0/, '').slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5)].filter(Boolean).join(' ');
}
