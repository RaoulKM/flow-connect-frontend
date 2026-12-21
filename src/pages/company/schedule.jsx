import { useState } from 'react';
import { CirclePlus, Trash2 } from 'lucide-react';
import { can, companyApi as api, useData, useLoading } from '../../lib/api.js';
import { addDays, dayKey, expandSlots, parseJson } from '../../lib/data.js';
import { day, timezones, today } from '../../lib/format.js';
import { label, t } from '../../lib/i18n.js';
import { Async, Card, DataTable, Form, FormModal, Head, Modal, Pill, useModal } from '../../components/ui.jsx';
import { finder, options, Person, saver, space, useDepartments, useEmployees, useOrg } from './shared.jsx';

const weekday = (n, weekdayStyle = 'short') => day(addDays('2024-01-01', n - 1), { weekday: weekdayStyle }); // Le 1er janvier 2024 est un lundi.
const WEEK = [1, 2, 3, 4, 5, 6, 7];

function TemplateForm({ onClose }) {
  const { timezone } = useOrg();
  const [slots, setSlots] = useState([{ days: [1, 2, 3, 4, 5], start: '08:00', end: '17:00', break_minutes: 60 }]);
  const set = (i, patch) => setSlots(slots.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <Modal title={t('Nouvel horaire', 'New schedule')} onClose={onClose}>
      <Form submit={t('Créer l’horaire', 'Create schedule')} onCancel={onClose} onSubmit={saver(onClose, t('Horaire créé', 'Schedule created'), (v) => {
        if (slots.some((s) => !s.days.length)) throw new Error(t('Chaque plage doit couvrir au moins un jour.', 'Each time range must cover at least one day.'));
        return api.post('/company/schedule/templates', { ...v, slots: expandSlots(slots) });
      })} fields={[
        { name: 'name', label: t('Nom', 'Name'), required: true, maxLength: 100, placeholder: 'Staff', help: t('Reprendre un nom existant crée une nouvelle version.', 'Reusing a name creates a new version.') },
        { name: 'timezone', label: t('Fuseau horaire', 'Time zone'), type: 'select', required: true, value: timezone, options: timezones(timezone) },
        { name: 'grace_minutes', label: t('Tolérance de retard (minutes)', 'Grace period (minutes)'), type: 'number', required: true, min: 0, max: 120, value: 10 },
      ]}>
        {slots.map((s, i) => (
          <fieldset key={i} className="slot"><legend>{t('Plage', 'Time range')} {i + 1}</legend>
            <div className="days">{WEEK.map((n) => <button key={n} type="button" aria-pressed={s.days.includes(n)} aria-label={weekday(n, 'long')} className={s.days.includes(n) ? 'primary' : ''} onClick={() => set(i, { days: s.days.includes(n) ? s.days.filter((x) => x !== n) : [...s.days, n].sort() })}>{weekday(n)}</button>)}</div>
            <div className="slot-times">
              <label>{t('Début', 'Start')}<input type="time" required value={s.start} onChange={(e) => set(i, { start: e.target.value })} /></label>
              <label>{t('Fin', 'End')}<input type="time" required value={s.end} onChange={(e) => set(i, { end: e.target.value })} /></label>
              <label>{t('Pause (min)', 'Break (min)')}<input type="number" required min="0" max="720" value={s.break_minutes} onChange={(e) => set(i, { break_minutes: e.target.value })} /></label>
              {slots.length > 1 && <button type="button" className="iconbtn" aria-label={t('Retirer cette plage', 'Remove this time range')} onClick={() => setSlots(slots.filter((_, j) => j !== i))}><Trash2 /></button>}
            </div>
          </fieldset>
        ))}
        <button type="button" onClick={() => setSlots([...slots, { days: [], start: '08:00', end: '12:00', break_minutes: 0 }])}><CirclePlus />{t('Ajouter une plage', 'Add time range')}</button>
      </Form>
    </Modal>
  );
}
const groupSlots = (raw) => {
  const groups = new Map();
  for (const s of parseJson(raw, [])) { const k = `${s.start} – ${s.end}`; groups.set(k, [...(groups.get(k) ?? []), Number(s.weekday)]); }
  return [...groups].map(([hoursText, days]) => `${days.sort().map((n) => weekday(n)).join(', ')} ${hoursText}`);
};

export function Schedule() {
  const { timezone } = useOrg();
  const now = today(timezone);
  const templates = useData(api, '/company/schedule/templates', { all: true });
  const assignments = useData(api, '/company/schedule/assignments', { all: true });
  const overrides = useData(api, '/company/schedule/overrides', { all: true });
  const staff = useEmployees(), departments = useDepartments();
  const name = finder(staff), dep = finder(departments);
  const [modal, open] = useModal();
  const write = can('company', 'schedules.write');
  const loading = useLoading(api);
  const tpl = (id) => { const x = templates.data?.find((y) => y.id === id); return x ? `${x.name} (v${x.version})` : '—'; };
  const target = (a) => ({ ORG: label('ORG'), CATEGORY: label(a.target), DEPARTMENT: dep(a.target), MEMBER: name(a.target) })[a.scope];
  const people = options(staff);

  const assign = () => open((close) => <FormModal title={t('Affecter un horaire', 'Assign a schedule')} submit={t('Affecter', 'Assign')} onClose={close} intro={<p className="muted">{t('La règle la plus précise l’emporte : employé, puis service, catégorie, entreprise.', 'The most specific rule wins: employee, then department, category, company.')}</p>} onSubmit={saver(close, t('Horaire affecté', 'Schedule assigned'), (v) => api.post('/company/schedule/assignments', v))} fields={[
    { name: 'template_id', label: t('Horaire', 'Schedule'), type: 'select', required: true, options: (templates.data ?? []).map((x) => [x.id, tpl(x.id)]) },
    { name: 'scope', label: t('Appliquer à', 'Apply to'), type: 'select', required: true, value: 'ORG', options: ['ORG', 'CATEGORY', 'DEPARTMENT', 'MEMBER'].map((s) => [s, label(s)]) },
    { name: 'target', label: t('Cible', 'Target'), type: 'select', required: true, when: (v) => v.scope && v.scope !== 'ORG', options: (v) => ({ CATEGORY: [['STAFF', label('STAFF')], ['INTERN', label('INTERN')]], DEPARTMENT: options(departments), MEMBER: people })[v.scope] ?? [] },
    { name: 'valid_from', label: t('À partir du', 'From'), type: 'date', required: true, value: now }, { name: 'valid_to', label: t('Jusqu’au', 'Until'), type: 'date' }]} />);
  const end = (a) => open((close) => <FormModal title={t('Terminer l’affectation', 'End assignment')} submit={t('Terminer', 'End')} onClose={close} onSubmit={saver(close, t('Affectation terminée', 'Assignment ended'), (v) => api.patch('/company/schedule/assignments/' + a.id, v))} fields={[{ name: 'valid_to', label: t('Dernier jour appliqué', 'Last day applied'), type: 'date', required: true, min: dayKey(a.valid_from), max: a.valid_to ? dayKey(a.valid_to) : undefined, value: dayKey(a.valid_from) > now ? dayKey(a.valid_from) : now }]} />);
  const except = () => open((close) => <FormModal title={t('Ajouter une exception', 'Add an exception')} submit={t('Ajouter', 'Add')} onClose={close} onSubmit={saver(close, t('Exception ajoutée', 'Exception added'), (v) => api.post('/company/schedule/overrides', { break_minutes: 0, ...v }))} fields={[
    { name: 'account_id', label: t('Employé', 'Employee'), type: 'select', required: true, options: people }, { name: 'work_date', label: 'Date', type: 'date', required: true, value: now },
    { name: 'type', label: 'Type', type: 'select', required: true, value: 'OFF', options: [['OFF', label('OFF')], ['WORK', t('Horaire particulier', 'Special hours')]] },
    ...[['start', t('Début', 'Start')], ['end', t('Fin', 'End')]].map(([n, l]) => ({ name: n, label: l, type: 'time', required: true, when: (v) => v.type === 'WORK' })),
    { name: 'break_minutes', label: t('Pause (minutes)', 'Break (minutes)'), type: 'number', required: true, min: 0, max: 720, value: 0, when: (v) => v.type === 'WORK' },
    { name: 'reason', label: t('Motif', 'Reason'), required: true, maxLength: 250 }]} />);
  const add = (text, fn) => write && <button type="button" disabled={loading} onClick={fn}><CirclePlus />{text}</button>;
  return (
    <>
      <Head space={space()} title={t('Horaires', 'Schedules')} text={t('Définissez les plages, affectez-les, gérez les exceptions.', 'Define time ranges, assign them, manage exceptions.')}>{write && <button type="button" className="primary" disabled={loading} onClick={() => open((close) => <TemplateForm onClose={close} />)}><CirclePlus />{t('Nouvel horaire', 'New schedule')}</button>}</Head>
      <Card title={t('Modèles d’horaires', 'Schedule templates')}><Async q={templates}>{(rows) => <DataTable rows={rows} empty={t('Aucun horaire. Sans horaire, aucun retard n’est calculé.', 'No schedules. Without one, lateness is not calculated.')} columns={[
        { label: t('Horaire', 'Schedule'), value: (r) => `${r.name} (v${r.version})` }, { label: t('Plages', 'Time ranges'), value: (r) => groupSlots(r.slots).join(' ; '), render: (r) => <span className="buttonrow">{groupSlots(r.slots).map((x) => <Pill key={x}>{x}</Pill>)}</span> },
        { label: t('Tolérance', 'Grace'), value: (r) => r.grace_minutes + ' min' }, { label: t('Fuseau horaire', 'Time zone'), value: (r) => r.timezone }]} />}</Async></Card>
      <div className="section"><Card title={t('Affectations', 'Assignments')} action={templates.data?.length > 0 && add(t('Affecter un horaire', 'Assign a schedule'), assign)}><Async q={assignments}>{(rows) => <DataTable rows={rows} empty={t('Aucun horaire n’est encore affecté.', 'No schedule is assigned yet.')} columns={[
        { label: t('Équipe', 'Team'), value: target }, { label: t('Horaire', 'Schedule'), value: (r) => tpl(r.template_id) }, { label: t('Début', 'Start'), value: (r) => day(r.valid_from, { dateStyle: 'medium' }) }, { label: t('Fin', 'End'), value: (r) => (r.valid_to ? day(r.valid_to, { dateStyle: 'medium' }) : t('Sans fin', 'Open-ended')) },
      ]} actions={write ? (r) => (!r.valid_to || dayKey(r.valid_to) >= now) && <button type="button" onClick={() => end(r)}>{t('Terminer', 'End')}</button> : undefined} />}</Async></Card></div>
      <div className="section"><Card title={t('Exceptions datées', 'Dated exceptions')} action={add(t('Ajouter une exception', 'Add exception'), except)}><Async q={overrides}>{(rows) => <DataTable rows={rows} empty={t('Aucune exception : congé, repos ou horaire particulier.', 'No exceptions: leave, day off or special hours.')} columns={[
        { label: t('Employé', 'Employee'), value: (r) => name(r.account_id), render: (r) => <Person name={name(r.account_id)} /> }, { label: 'Date', value: (r) => day(r.work_date, { dateStyle: 'medium' }) },
        { label: 'Type', value: (r) => (r.type === 'OFF' ? label('OFF') : `${r.start} – ${r.end}`) }, { label: t('Motif', 'Reason'), value: (r) => r.reason, render: (r) => <span className="wrap">{r.reason}</span> }]} />}</Async></Card></div>
      {modal}
    </>
  );
}
