/* Calculs et conversions purs, sans DOM : testés par data.test.js. */

/** L'API renvoie des horodatages UTC sans fuseau ("2026-12-19 08:02:00"). */
export function parseTs(value) {
  if (!value) return null;
  const s = String(value).replace(' ', 'T');
  const d = new Date(/(Z|[+-]\d\d:?\d\d)$/.test(s) ? s : s + 'Z');
  return Number.isNaN(d.getTime()) ? null : d;
}
export const dayKey = (value) => String(value ?? '').slice(0, 10);
/** Décale une date AAAA-MM-JJ, sans effet des changements d'heure. */
export function addDays(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const lastDays = (end, n) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));
export const percent = (part, total) => (total > 0 ? Math.min(100, Math.round((part / total) * 1000) / 10) : 0);
export const isLate = (d) => !!d.first_in && d.late_minutes > d.grace_minutes;
export const sum = (list, fn) => list.reduce((acc, x) => acc + (Number(fn(x)) || 0), 0);

/** Pourcentage de l'effectif présent, jour par jour. */
export const dailyRates = (rows, days, headcount) =>
  days.map((day) => percent(rows.filter((r) => dayKey(r.work_date) === day && r.first_in).length, headcount));
/** Moyenne par bloc de 7 jours ; les jours sans aucun pointage (week-end, férié) sont ignorés. */
export function weeklyRates(rows, days, headcount) {
  const rates = dailyRates(rows, days, headcount);
  const out = [];
  for (let i = 0; i < rates.length; i += 7) {
    const worked = rates.slice(i, i + 7).filter((v) => v > 0);
    out.push(worked.length ? Math.round((sum(worked, (v) => v) / worked.length) * 10) / 10 : 0);
  }
  return out;
}
/** Journée à afficher à l'accueil : le pointage encore ouvert (même de nuit), sinon aujourd'hui. */
export const currentDay = (days, today) => days.find((d) => d.first_in && !d.last_out && d.status !== 'INCOMPLETE') ?? days.find((d) => dayKey(d.work_date) === today);

/** CSV Excel ; l'apostrophe neutralise les formules injectées dans un nom. */
export function toCsv(rows) {
  const cell = (v) => {
    const s = String(v ?? '');
    return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""') + '"';
  };
  return '\uFEFF' + rows.map((r) => r.map(cell).join(';')).join('\r\n');
}
/** {days:[1,2], start, end, break_minutes} devient un créneau API par jour. */
export const expandSlots = (slots) =>
  slots.flatMap((s) => s.days.map((weekday) => ({ weekday, start: s.start, end: s.end, break_minutes: Number(s.break_minutes) || 0 })));
export const parseJson = (v, fallback) => {
  if (v == null) return fallback;
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return fallback; }
};
/** crypto.randomUUID n'existe pas en http sur un téléphone du réseau local. */
export function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
