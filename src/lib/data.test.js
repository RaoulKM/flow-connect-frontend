import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, currentDay, dailyRates, expandSlots, lastDays, parseTs, percent, toCsv, uuid, weeklyRates } from './data.js';

test('horodatages API lus en UTC', () => {
  assert.equal(parseTs('2026-12-19 08:02:00').toISOString(), '2026-12-19T08:02:00.000Z');
  assert.equal(parseTs('2026-12-19T08:02:00+01:00').toISOString(), '2026-12-19T07:02:00.000Z');
  assert.equal(parseTs(null), null);
});
test('dates', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.deepEqual(lastDays('2026-03-01', 3), ['2026-02-27', '2026-02-28', '2026-03-01']);
});
test('taux de présence', () => {
  const rows = [{ work_date: '2026-12-18', first_in: 'x' }, { work_date: '2026-12-19 00:00:00', first_in: 'x' }, { work_date: '2026-12-19', first_in: null }];
  assert.deepEqual(dailyRates(rows, ['2026-12-18', '2026-12-19'], 2), [50, 50]);
  assert.deepEqual(weeklyRates(rows, lastDays('2026-12-19', 14), 2), [0, 50]);
  assert.equal(percent(1, 0), 0);
});
test('un pointage de nuit ouvert passe avant aujourd’hui', () => {
  const night = { work_date: '2026-12-18', first_in: 'x', last_out: null };
  assert.equal(currentDay([{ work_date: '2026-12-19', first_in: 'x', last_out: 'y' }, night], '2026-12-19'), night);
});
test('CSV : guillemets et formules neutralisés', () => {
  assert.equal(toCsv([['a"b', '=1+1']]), '\uFEFF"a""b";"\'=1+1"');
});
test('créneaux et uuid', () => {
  assert.deepEqual(expandSlots([{ days: [1, 2], start: '08:00', end: '17:00', break_minutes: '60' }]).map((s) => [s.weekday, s.break_minutes]), [[1, 60], [2, 60]]);
  assert.match(uuid(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
