import { useState } from 'react';
import { Link } from 'react-router';
import { CircleCheck, Clock, Download, TriangleAlert, Users } from 'lucide-react';
import { can, companyApi as api, download, useData } from '../../lib/api.js';
import { addDays, dailyRates, dayKey, isLate, lastDays, parseJson, percent, sum, weeklyRates } from '../../lib/data.js';
import { dateTime, day, hours, number, pct, time, today } from '../../lib/format.js';
import { label, t } from '../../lib/i18n.js';
import { Async, Card, DataTable, FormModal, Grid, Head, Pill, Row, Stat, Status, toast, useModal } from '../../components/ui.jsx';
import { Chart, Donut } from '../../components/charts.jsx';
import { finder, options, Person, saver, space, useEmployees, useOrg, useSites } from './shared.jsx';

const report = (params) => '/company/reports/attendance?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v));

function DaysTable({ rows, withDate, file }) {
  const name = finder(useEmployees());
  const site = finder(useSites());
  const { timezone } = useOrg();
  return (
    <DataTable rows={rows} file={file} empty={t('Aucun pointage sur cette période.', 'No attendance in this period.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status }} columns={[
      { label: t('Membre', 'Member'), value: (r) => name(r.account_id), render: (r) => <Person name={name(r.account_id)} /> },
      ...(withDate ? [{ label: 'Date', value: (r) => dayKey(r.work_date), render: (r) => day(r.work_date) }] : []),
      { label: 'Site', value: (r) => site(r.site_id) },
      { label: t('Arrivée', 'Check-in'), value: (r) => time(r.first_in, timezone) },
      { label: t('Départ', 'Check-out'), value: (r) => time(r.last_out, timezone) },
      { label: t('Durée', 'Duration'), value: (r) => hours(r.net_minutes) },
      { label: t('Retard', 'Late by'), value: (r) => (isLate(r) ? (r.late_minutes < 60 ? r.late_minutes + ' min' : hours(r.late_minutes)) : '—') },
      { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> },
    ]} />
  );
}
const trend = (rows, end, headcount) => {
  const week = lastDays(end, 7), month = lastDays(end, 28);
  return [
    { label: t('7 jours', '7 days'), data: dailyRates(rows, week, headcount).map((value, i) => ({ name: day(week[i], { weekday: 'short' }), value })) },
    { label: t('4 semaines', '4 weeks'), data: weeklyRates(rows, month, headcount).map((value, i) => ({ name: day(month[i * 7], { day: '2-digit', month: '2-digit' }), value })) },
  ];
};

export function Overview() {
  const org = useOrg();
  const q = useData(api, '/company/dashboard', { refetchInterval: 30_000 });
  const date = q.data?.date;
  const reports = can('company', 'reports.read');
  const month = useData(api, date && reports ? report({ from: addDays(date, -27), to: date }) : null, { all: true });
  const events = useData(api, can('company', 'attendance.read') ? '/company/attendance/events' : null, { refetchInterval: 30_000 });
  const name = finder(useEmployees());
  return (
    <>
      <Head space={space()} title={org.name ?? t('Tableau de bord', 'Dashboard')} text={t('Suivi de présence et activité du jour', 'Attendance and daily activity')}>{reports && <Link className="btn primary" to="/company/reports">{t('Voir les rapports', 'View reports')}</Link>}</Head>
      <Async q={q}>{(d) => {
        const onTime = d.present - d.late;
        const waiting = Math.max(0, d.employees - d.present - d.absent);
        return (
          <>
            <Grid>
              <Stat icon={Users} label={t('Effectif', 'Workforce')} value={d.employees} detail={t('Comptes activés', 'Activated accounts')} />
              <Stat icon={CircleCheck} label={t('À l’heure', 'On time')} value={onTime} detail={t('Aujourd’hui', 'Today')} />
              <Stat icon={Clock} label={t('Retards', 'Late')} value={d.late} detail={t('Aujourd’hui', 'Today')} />
              <Stat icon={TriangleAlert} label={t('Absents', 'Absent')} value={d.absent} detail={t('Après clôture du jour', 'After day closing')} />
            </Grid>
            {d.employees === 0 && <Start />}
            <div className="analytics-grid section">
              <Card title={t('Évolution des présences', 'Attendance trends')}>{reports ? <Async q={month} height={230}>{(rows) => <Chart sets={trend(rows, d.date, d.employees)} max={100} caption={t('Part de l’effectif actuel ayant pointé.', 'Share of current workforce that checked in.')} />}</Async> : <p className="muted">{t('Votre accès n’inclut pas les rapports.', 'Your access does not include reports.')}</p>}</Card>
              <Card title={t('Présence aujourd’hui', 'Attendance today')}><Donut center={pct(percent(d.present, d.employees))} caption={t('Présents', 'Present')} items={[[t('À l’heure', 'On time'), onTime], [t('En retard', 'Late'), d.late], [t('Absents', 'Absent'), d.absent], [t('Pas encore pointé', 'Not checked in yet'), waiting]]} /></Card>
            </div>
            {reports && <div className="section"><Card title={t('Registre de la journée', 'Daily attendance log')}><Async q={month}>{(rows) => <DaysTable rows={rows.filter((r) => dayKey(r.work_date) === d.date)} file={'pointages-' + d.date} />}</Async></Card></div>}
          </>
        );
      }}</Async>
      {can('company', 'attendance.read') && <div className="section"><Card title={t('Activité récente', 'Recent activity')}><Async q={events} height={120}>{(p) => p.data.length
        ? p.data.slice(0, 5).map((e) => <Row key={e.id} label={name(e.account_id)}><span className="muted">{dateTime(e.occurred_at, org.timezone)}</span> <Pill>{label(e.kind)}</Pill></Row>)
        : <div className="empty">{t('Les pointages apparaîtront ici dès le premier scan.', 'Scans will appear here after the first one.')}</div>}</Async></Card></div>}
    </>
  );
}
/** Premiers pas, affichés tant qu'aucun employé n'est actif. */
const Start = () => (
  <div className="section"><Card title={t('Mettre le pointage en service', 'Get attendance running')}><ol className="steps">
    {[['/company/sites', t('Créer un site', 'Create a location')], ['/company/qr', t('Activer le QR du site', 'Enable the location QR')], ['/company/schedule', t('Définir les horaires', 'Set schedules')], ['/company/invitations', t('Créer et inviter les employés', 'Create and invite employees')]].map(([to, text]) => <li key={to}><Link to={to}>{text}</Link></li>)}
  </ol></Card></div>
);

export function Attendance() {
  const { timezone } = useOrg();
  const [date, setDate] = useState(() => today(timezone));
  const q = useData(api, report({ from: date, to: date }), { all: true, refetchInterval: 30_000 });
  return (
    <>
      <Head space={space()} title={t('Registre de pointage', 'Attendance log')} text={t('Arrivées, départs et historique centralisé.', 'Centralized check-in and check-out history.')} />
      <Card title={day(date, { dateStyle: 'full' })} action={<input type="date" value={date} max={today(timezone)} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label={t('Journée affichée', 'Displayed day')} />}>
        <Async q={q}>{(rows) => <DaysTable rows={rows} file={'pointages-' + date} />}</Async>
      </Card>
    </>
  );
}

export function Exceptions() {
  const { timezone } = useOrg();
  const now = today(timezone);
  const corrections = useData(api, '/company/corrections', { all: true });
  const days = useData(api, can('company', 'reports.read') ? report({ from: addDays(now, -29), to: now }) : null, { all: true });
  const name = finder(useEmployees());
  const [modal, open] = useModal();
  const decide = (c) => open((close) => {
    const change = parseJson(c.changes, {});
    return (
      <FormModal title={t('Traiter la demande', 'Review request')} submit={t('Enregistrer la décision', 'Save decision')} onClose={close}
        intro={<><Row label={t('Membre', 'Member')}>{name(c.account_id)}</Row><Row label={t('Arrivée demandée', 'Requested check-in')}>{dateTime(change.first_in, timezone)}</Row><Row label={t('Départ demandé', 'Requested check-out')}>{dateTime(change.last_out, timezone)}</Row><p className="notice">{c.reason}</p></>}
        onSubmit={saver(close, t('Décision enregistrée', 'Decision saved'), (v) => api.post(`/company/corrections/${c.id}/decision`, v))}
        fields={[
          { name: 'status', label: t('Décision', 'Decision'), type: 'select', required: true, options: [['APPROVED', t('Accepter la correction', 'Approve correction')], ['REJECTED', t('Refuser la correction', 'Reject correction')]] },
          { name: 'reason', label: t('Motif de la décision', 'Reason for decision'), type: 'textarea', required: true, maxLength: 500 },
        ]} />
    );
  });
  return (
    <>
      <Head space={space()} title={t('Anomalies', 'Exceptions')} text={t('Vérifiez les retards, absences et corrections.', 'Review lateness, absences and corrections.')} />
      <Card title={t('Demandes de correction', 'Correction requests')}><Async q={corrections}>{(rows) => (
        <DataTable rows={rows} empty={t('Aucune demande de correction.', 'No correction requests.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status }} columns={[
          { label: t('Membre', 'Member'), value: (r) => name(r.account_id), render: (r) => <Person name={name(r.account_id)} /> },
          { label: t('Motif', 'Reason'), value: (r) => r.reason, render: (r) => <span className="wrap">{r.reason}</span> },
          { label: t('Reçue le', 'Received'), value: (r) => dateTime(r.created_at, timezone) },
          { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> },
        ]} actions={can('company', 'corrections.write') ? (r) => r.status === 'PENDING' ? <button type="button" className="primary" onClick={() => decide(r)}>{t('Traiter', 'Review')}</button> : <span className="muted wrap">{r.decision_reason}</span> : undefined} />
      )}</Async></Card>
      {can('company', 'reports.read') && <div className="section"><Card title={t('Retards, absences et départs manquants, 30 derniers jours', 'Lateness, absences and missing check-outs, last 30 days')}>
        <Async q={days}>{(rows) => <DaysTable withDate file="anomalies" rows={rows.filter((r) => isLate(r) || ['ABSENT', 'INCOMPLETE'].includes(r.status))} />}</Async>
      </Card></div>}
      {modal}
    </>
  );
}

export function Reports() {
  const { timezone } = useOrg();
  const now = today(timezone);
  const [f, setF] = useState({ from: addDays(now, -29), to: now, site_id: '', account_id: '' });
  const [busy, setBusy] = useState('');
  const sites = useSites(), employees = useEmployees();
  const valid = f.from && f.to && f.from <= f.to;
  const q = useData(api, valid ? report(f) : null, { all: true, max: 40 });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function exportAs(format) {
    setBusy(format);
    try {
      const { id } = await api.post('/company/exports', { format, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) });
      download(await api.blob('/company/exports/' + id), `pointages-${f.from}-${f.to}.${format}`);
    } catch (e) { toast(e.message); }
    setBusy('');
  }
  return (
    <>
      <Head space={space()} title={t('Rapports', 'Reports')} text={t('Analyse par période, site et employé.', 'Analyze by period, location and employee.')}>
        {can('company', 'exports.write') && ['xlsx', 'pdf', 'csv'].map((x) => <button key={x} type="button" disabled={!!busy || !valid} onClick={() => exportAs(x)}><Download />{busy === x ? t('Préparation…', 'Preparing…') : x.toUpperCase()}</button>)}
      </Head>
      <div className="filters card">
        <label>{t('Du', 'From')}<input type="date" value={f.from} max={f.to} onChange={set('from')} /></label>
        <label>{t('Au', 'To')}<input type="date" value={f.to} min={f.from} onChange={set('to')} /></label>
        <label>Site<select value={f.site_id} onChange={set('site_id')}><option value="">{t('Tous les sites', 'All locations')}</option>{options(sites).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
        <label>{t('Employé', 'Employee')}<select value={f.account_id} onChange={set('account_id')}><option value="">{t('Tous les employés', 'All employees')}</option>{options(employees).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
      </div>
      {!valid ? <div className="empty" role="alert">{t('Choisissez une date de début antérieure à la date de fin.', 'Choose a start date before the end date.')}</div> : <Async q={q}>{(rows) => {
        const present = rows.filter((r) => r.first_in), late = present.filter(isLate).length, absent = rows.filter((r) => r.status === 'ABSENT').length;
        const weeks = new Map();
        for (const r of [...rows].sort((a, b) => dayKey(a.work_date).localeCompare(dayKey(b.work_date)))) {
          const d = dayKey(r.work_date), monday = addDays(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));
          weeks.set(monday, [...(weeks.get(monday) ?? []), r]);
        }
        const data = [...weeks].map(([m, list]) => ({ name: day(m, { day: '2-digit', month: '2-digit' }), value: Math.round(sum(list, (r) => r.net_minutes) / 6) / 10 }));
        return (
          <>
            <div className="section"><Grid>
              <Stat icon={CircleCheck} label={t('Taux de présence', 'Attendance rate')} value={rows.length ? pct(percent(present.length, rows.length)) : '—'} detail={t('Présences / journées suivies', 'Present / tracked days')} />
              <Stat icon={Clock} label={t('Heures cumulées', 'Total hours')} value={hours(sum(rows, (r) => r.net_minutes))} detail={t('Pauses déduites', 'Breaks deducted')} />
              <Stat icon={TriangleAlert} label={t('Retards', 'Late arrivals')} value={number(late)} detail={t('Au-delà de la tolérance', 'Beyond grace period')} />
              <Stat icon={Users} label={t('Absences', 'Absences')} value={number(absent)} detail={t('Journées clôturées', 'Closed days')} />
            </Grid></div>
            {rows.length > 0 && <div className="analytics-grid section">
              <Card title={t('Heures par semaine', 'Hours per week')}><Chart sets={[{ label: t('Semaines', 'Weeks'), data }]} unit=" h" initial="bar" summary={t('Moyenne par semaine', 'Weekly average')} /></Card>
              <Card title={t('Répartition de la période', 'Period breakdown')}><Donut center={pct(percent(present.length, rows.length))} caption={t('Présence', 'Attendance')} items={[[t('À l’heure', 'On time'), present.length - late], [t('En retard', 'Late'), late], [t('Absents', 'Absent'), absent]]} /></Card>
            </div>}
            <div className="section"><Card title={t('Détail des pointages', 'Attendance details')}><DaysTable withDate rows={rows} /></Card></div>
          </>
        );
      }}</Async>}
    </>
  );
}
