import { locale, t } from './i18n.js';
import { dayKey, parseTs } from './data.js';

const dt = (value, options) => {
  const d = value instanceof Date ? value : parseTs(value);
  return d ? new Intl.DateTimeFormat(locale(), options).format(d) : '—';
};
export const time = (v, timeZone) => dt(v, { hour: '2-digit', minute: '2-digit', timeZone });
export const dateTime = (v, timeZone) => dt(v, { dateStyle: 'short', timeStyle: 'short', timeZone });
export const date = (v) => dt(v, { dateStyle: 'medium' });
export const day = (v, options = { weekday: 'short', day: '2-digit', month: 'short' }) => (v ? dt(new Date(dayKey(v) + 'T00:00:00Z'), { ...options, timeZone: 'UTC' }) : '—');
export const number = (v, digits = 0) => new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(v ?? 0);
export const pct = (v) => number(v, 1) + ' %';
export const hours = (minutes) => (minutes == null ? '—' : `${Math.floor(minutes / 60)} h ${String(Math.round(minutes % 60)).padStart(2, '0')}`);
export function money(minor, currency) {
  try {
    const f = new Intl.NumberFormat(locale(), { style: 'currency', currency });
    const d = f.resolvedOptions().maximumFractionDigits;
    return f.format(minor / 10 ** d);
  } catch { return `${number(minor)} ${currency}`; }
}
export const price = (p) => (p.price_minor > 0 ? money(p.price_minor, p.currency) : t('Gratuit', 'Free'));
export const today = (timeZone) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());
export const initials = (name) => String(name ?? '').split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
export const localTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const offsets = new Map();
/** Décalage actuel, heure d'été comprise : "UTC+1", "UTC+5:30". */
function utcOffset(zone) {
  if (!offsets.has(zone)) offsets.set(zone, new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts().find((p) => p.type === 'timeZoneName').value.replace('GMT', 'UTC'));
  return offsets.get(zone);
}
/** Options de fuseau ; la valeur enregistrée reste proposée même si le navigateur ne la liste pas. */
export const timezones = (current) => [...new Set([...(current ? [current] : []), 'Africa/Douala', 'UTC', ...Intl.supportedValuesOf('timeZone')])].sort().map((z) => [z, z === 'UTC' ? z : `${z.replaceAll('_', ' ')} (${utcOffset(z)})`]);
