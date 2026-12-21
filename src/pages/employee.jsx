import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router';
import { Bell, ChartColumn, History as HistoryIcon, House, LogOut, ScanLine, UserRound } from 'lucide-react';
import { employeeApi as api, publicApi, refresh, saveSession, useData } from '../lib/api.js';
import { addDays, currentDay, dayKey, isLate, lastDays, parseTs, sum, uuid } from '../lib/data.js';
import { dateTime, day, hours, initials, time, today } from '../lib/format.js';
import { getLang, label, setLang, t } from '../lib/i18n.js';
import { locate } from '../lib/position.js';
import { signIn, signOut, useSession } from '../lib/session.js';
import { Async, Card, Form, Notice, Secret, Pill, Row, Status, toast, useModal } from '../components/ui.jsx';
import { Dial, Entry, useNow } from '../components/light.jsx';
import { NewTicket, Thread } from '../components/support.jsx';

const QrScanner = lazy(() => import('../components/scanner.jsx').then((m) => ({ default: m.QrScanner })));
const Charts = lazy(() => import('./employee-charts.jsx'));
/* Prochain pointage attendu : 'IN', 'OUT', ou null quand la journée est finie. */
const useNext = () => useData(api, '/employee/attendance/next');
const useNotes = () => useData(api, '/employee/notifications', { refetchInterval: 30_000, refetchIntervalInBackground: true });
/** Annonce les nouvelles notifications sur toutes les pages, et par le navigateur quand l'onglet est caché. */
function Announce() {
  const list = useNotes().data?.data;
  const known = useRef(null);
  useEffect(() => {
    if (!list) return;
    const fresh = known.current ? list.filter((n) => !n.read_at && !known.current.has(n.id) && !['check_in', 'check_out'].includes(n.key)) : []; // Le scan confirme déjà les deux exclus.
    known.current = new Set(list.map((n) => n.id));
    for (const n of fresh) {
      toast(n.message, { id: n.id, duration: 15_000 });
      if (document.hidden && window.Notification?.permission === 'granted') {
        // Chrome sur Android interdit ce constructeur : le message reste alors dans la page.
        try { new Notification('Flow Connect', { body: n.message, tag: n.id, icon: '/favicon.svg' }).onclick = () => window.focus(); } catch { /* rien à faire */ }
      }
    }
  }, [list]);
  return null;
}
const useHistory = () => useData(api, '/employee/attendance', { all: true });

/* ---------- Connexion ---------- */
function Access() {
  const [code, setCode] = useState('');
  const [found, setFound] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const run = (fn) => async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { await fn(); } catch (err) {
      setError(err.code === 'UNAUTHENTICATED' ? t('Code inconnu, ou compte non invité ou suspendu. Vérifiez le code ou contactez votre entreprise.', 'Unknown code, or account not invited or suspended. Check the code or contact your company.') : err.message);
      setBusy(false);
    }
  };
  const identify = run(async () => { setFound(await publicApi.post('/auth/flow/identify', { code })); setBusy(false); });
  const enter = run(async () => {
    const first = found.account.status === 'INVITED';
    const data = await publicApi.post(first ? '/auth/flow/activate' : '/auth/flow/login', { code });
    signIn('mobile', { ...data, organization: found.organization });
    toast(first ? t('Compte activé', 'Account activated') : t('Connexion réussie', 'Signed in'));
  });
  const failure = error && <div className="flow-error" role="alert">{error}</div>;
  if (found) {
    const a = found.account;
    return (
      <form onSubmit={enter}>
        <h2>{t('Votre compte a été reconnu', 'Your account was recognized')}</h2>
        <p className="muted">{t('Vérifiez votre identité et votre entreprise avant de continuer.', 'Check your identity and company before continuing.')}</p>
        <Card><Row label={t('Entreprise', 'Company')}>{found.organization}</Row><Row label={t('Nom', 'Name')}>{a.name}</Row><Row label={t('Matricule', 'Employee ID')}>{a.employee_no}</Row><Row label={t('Catégorie', 'Category')}>{label(a.category)}</Row></Card>
        {failure}
        <button className="primary wide" disabled={busy}>{a.status === 'INVITED' ? t('Activer mon compte', 'Activate my account') : t('Se connecter', 'Sign in')}</button>
        <button type="button" className="wide" onClick={() => { setFound(null); setError(''); }}>{t('Modifier le code', 'Change code')}</button>
      </form>
    );
  }
  return (
    <form onSubmit={identify}>
      <div className="form">
        <label htmlFor="flowCode">{t('Code personnel Flow Connect', 'Personal Flow Connect code')}</label>
        {/* Type password : le téléphone propose d'enregistrer ce long code. */}
        <Secret id="flowCode" name="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="FC-…" autoComplete="current-password" autoCapitalize="characters" spellCheck="false" maxLength={100} required />
        {failure}
        <button className="primary wide" disabled={busy}>{busy ? t('Vérification…', 'Checking…') : t('Continuer', 'Continue')}</button>
      </div>
      <Notice>{t('Pas de mot de passe séparé. Contactez votre entreprise si vous n’avez pas reçu votre code.', 'No separate password. Contact your company if you have not received your code.')}</Notice>
    </form>
  );
}

/* ---------- Écrans ---------- */
const thisDay = () => today();
/** À part : seule l'horloge se redessine chaque seconde. */
function Clock({ end }) {
  const now = useNow();
  return <Dial value={now.getSeconds() / 60}><strong>{time(now)}</strong><span>{end ? t(`Fin prévue ${time(end)}`, `Planned end ${time(end)}`) : t('Aucun horaire prévu', 'No schedule planned')}</span></Dial>;
}

function Home({ session }) {
  const q = useHistory();
  const notes = useNotes();
  const next = useNext().data;
  const schedule = useData(api, '/employee/schedule').data?.schedule;
  useNow(thisDay); // Redessine l'écran au changement de jour.
  const unread = notes.data?.data.some((n) => !n.read_at);
  return (
    <Async q={q} height={420}>{(days) => {
      const d = currentDay(days, today());
      const monday = addDays(today(), -((new Date().getDay() + 6) % 7));
      const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((key) => ({ key, day: days.find((x) => dayKey(x.work_date) === key && x.first_in) }));
      const worked = week.filter((x) => x.day);
      return (
        <>
          <section className="punch">
            <div className="punch-text">
              <span className="muted">{day(today(), { weekday: 'long', day: 'numeric', month: 'long' })}</span>
              <h1>{t('Bonjour', 'Hello')} {session.account.name.split(' ')[0]}</h1>
              <p>{d ? <Status value={d.status} /> : <Pill>{t('Non pointé', 'Not checked in')}</Pill>}</p>
              <div className="buttonrow">{next?.kind === null ? <span className="muted">{t('Journée terminée. À bientôt !', 'Day finished. See you soon!')}</span> : <Link className="btn silver" to="/mobile/scan"><ScanLine />{!next ? t('Scanner le QR Code', 'Scan QR code') : next.kind === 'OUT' ? t('Pointer mon départ', 'Check out') : t('Pointer mon arrivée', 'Check in')}</Link>}
                <Link className="btn ghost iconbtn bell" to="/mobile/alerts" aria-label={unread ? t('Notifications, nouvelles', 'Notifications, unread') : 'Notifications'}><Bell />{unread && <i />}</Link></div>
            </div>
            <Clock end={schedule?.expected_end} />
          </section>
          <div className="emp-cards">
            <Card title={t('Mon pointage', 'My attendance')}><Row label={t('Arrivée', 'Check-in')}>{time(d?.first_in)}</Row><Row label={t('Départ', 'Check-out')}>{time(d?.last_out)}</Row><Row label={t('Durée', 'Duration')}>{hours(d?.net_minutes)}</Row></Card>
            <Schedule />
            <Card title={t('Cette semaine', 'This week')}>
              <div className="week">{week.map((x) => <span key={x.key} className={(x.day ? 'on' : '') + (x.key === today() ? ' now' : '')}><i role="img" aria-label={x.day ? t('Présent', 'Present') : t('Aucun pointage', 'No scan')} />{day(x.key, { weekday: 'narrow' })}</span>)}</div>
              <Row label={t('Jours présents', 'Days present')}>{worked.length}</Row><Row label={t('Heures', 'Hours')}>{hours(sum(worked, (x) => x.day.net_minutes))}</Row></Card>
          </div>
        </>
      );
    }}</Async>
  );
}

function Scan() {
  const q = useNext();
  const navigate = useNavigate();
  const [state, setState] = useState(null); // { busy } | { error, retry }
  const lock = useRef(false);
  const needed = q.data?.position;
  const [ready, setReady] = useState(false);
  // Position cherchée avant la caméra : un QR dynamique expirerait pendant l'attente du GPS.
  useEffect(() => { if (needed && !state) locate().catch(() => {}).finally(() => setReady(true)); }, [needed, state]);
  async function send(body) {
    setState({ busy: true });
    try {
      const { kind } = await api.post('/employee/attendance/scans', body);
      await refresh(api);
      toast(kind === 'IN' ? t('Arrivée enregistrée', 'Check-in recorded') : t('Départ enregistré', 'Check-out recorded'));
      navigate('/mobile/home');
    } catch (error) {
      // Même idempotency_key au nouvel essai : un pointage déjà reçu n'est jamais doublé.
      setState({ error, retry: error.status === 0 || error.status >= 500 ? () => send(body) : null });
    }
  }
  const read = async (payload) => {
    if (lock.current) return;
    lock.current = true;
    // Sans position, le serveur dit si ce site l'exige.
    send({ payload, idempotency_key: uuid(), position: needed ? await locate().catch(() => null) : null });
  };
  return (
    <>
      <h1>{t('Scanner le QR Code', 'Scan QR code')}</h1>
      <Async q={q}>{({ kind }) => (kind || state ? (
        <>
          <p className="muted">{t('Positionnez le QR dans le cadre.', 'Position the QR inside the frame.')} {kind === 'OUT' ? t('Ce scan enregistrera votre départ.', 'This scan will record your check-out.') : t('Ce scan enregistrera votre arrivée.', 'This scan will record your check-in.')}</p>
          {state?.busy && <p className="notice" role="status">{t('Enregistrement du pointage…', 'Recording your scan…')}</p>}
          {state?.error && (
            <div className="card" role="alert"><h3>{t('Pointage non enregistré', 'Scan not recorded')}</h3><p className="muted">{state.error.message}</p>
              {state.retry && <button type="button" className="primary wide" onClick={state.retry}>{t('Renvoyer ce pointage', 'Resend this scan')}</button>}
              <button type="button" className="wide" onClick={() => { lock.current = false; setState(null); }}>{t('Scanner de nouveau', 'Scan again')}</button></div>
          )}
          {needed && !state && <p className="notice">{ready ? t('Votre position est vérifiée au moment du scan, sans être enregistrée.', 'Your position is checked when you scan and is not stored.') : t('Recherche de votre position…', 'Finding your position…')}</p>}
          {!state && (ready || !needed) && <Suspense fallback={<p className="notice">{t('Ouverture de la caméra…', 'Opening camera…')}</p>}><QrScanner onRead={read} /></Suspense>}
        </>
      ) : <div className="empty">{t('Votre journée est terminée : arrivée et départ sont enregistrés.', 'Your day is finished: check-in and check-out are recorded.')}</div>)}</Async>
    </>
  );
}

function History() {
  const q = useHistory();
  const [limit, setLimit] = useState(15);
  return (
    <>
      <h1>{t('Historique', 'History')}</h1>
      <Async q={q}>{(days) => days.length ? (
        <>
          <Card>{days.slice(0, limit).map((d) => (
            <Row key={d.id} label={<><b>{day(d.work_date)}</b><small className="muted block">{label(d.status)}{d.net_minutes != null && `, ${hours(d.net_minutes)}`}</small></>}>
              <span className="pill">{time(d.first_in)} – {time(d.last_out)}</span>
              <Link to={'/mobile/correction?day=' + d.id}>{t('Corriger', 'Correct')}</Link>
            </Row>
          ))}</Card>
          {days.length > limit && <button type="button" className="wide" onClick={() => setLimit(limit + 15)}>{t('Afficher plus', 'Show more')}</button>}
        </>
      ) : <div className="empty">{t('Votre premier pointage apparaîtra ici.', 'Your first scan will appear here.')}</div>}</Async>
    </>
  );
}

function Stats() {
  const q = useHistory();
  const month = today().slice(0, 7);
  return (
    <>
      <h1>{t('Mes statistiques', 'My statistics')}</h1>
      <Async q={q}>{(days) => {
        const list = days.filter((d) => dayKey(d.work_date).startsWith(month));
        const present = list.filter((d) => d.first_in);
        const late = present.filter(isLate).length;
        const span = lastDays(today(), 28);
        const weeks = [0, 1, 2, 3].map((i) => {
          const part = span.slice(i * 7, i * 7 + 7);
          return { name: day(part[0], { day: '2-digit', month: '2-digit' }), value: Math.round(sum(days.filter((d) => part.includes(dayKey(d.work_date))), (d) => d.net_minutes) / 6) / 10 };
        });
        return (
          <>
            <Card title={day(month + '-01', { month: 'long', year: 'numeric' })}>
              <Row label={t('Jours présents', 'Days present')}>{present.length}</Row><Row label={t('Retards', 'Late arrivals')}>{late}</Row>
              <Row label={t('Absences', 'Absences')}>{list.filter((d) => d.status === 'ABSENT').length}</Row><Row label={t('Heures travaillées', 'Hours worked')}>{hours(sum(list, (d) => d.net_minutes))}</Row>
            </Card>
            <Suspense fallback={null}><Charts weeks={weeks} onTime={present.length - late} late={late} /></Suspense>
          </>
        );
      }}</Async>
    </>
  );
}

function Alerts() {
  const q = useData(api, '/employee/notifications', { all: true, max: 4, refetchInterval: 30_000 });
  const [permission, setPermission] = useState(() => window.Notification?.permission);
  const read = async (n) => { await api.patch('/employee/notifications/' + n.id).catch((e) => toast(e.message)); refresh(api); };
  return (
    <>
      <h1>Notifications</h1>
      {permission === 'default' && <button type="button" onClick={async () => setPermission(await Notification.requestPermission())}><Bell />{t('M’avertir même quand cet onglet est caché', 'Alert me even when this tab is hidden')}</button>}
      <Async q={q}>{(list) => list.length ? <Card>{list.map((n) => (
        <Row key={n.id} label={<><span className={n.read_at ? '' : 'strong'}>{n.message}</span><small className="muted block">{dateTime(n.created_at)}</small></>}>{!n.read_at && <button type="button" onClick={() => read(n)}>{t('Marquer comme lu', 'Mark as read')}</button>}</Row>
      ))}</Card> : <div className="empty">{t('Aucune notification.', 'No notifications.')}</div>}</Async>
    </>
  );
}

/** datetime-local attend l'heure locale : "2026-12-19T08:02". */
const toLocal = (v, fallback) => { const d = parseTs(v); return d ? new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : fallback; };
function Correction() {
  const q = useHistory();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  return (
    <>
      <h1>{t('Demande de correction', 'Correction request')}</h1>
      <p className="muted">{t('Indiquez les heures exactes. Votre entreprise valide la demande.', 'Enter the exact times. Your company reviews the request.')}</p>
      <Async q={q}>{(days) => {
        if (!days.length) return <div className="empty">{t('Aucune journée à corriger.', 'No day to correct.')}</div>;
        const d = days.find((x) => x.id === params.get('day')) ?? days[0];
        const key = dayKey(d.work_date);
        return (
          <>
            <div className="form"><label htmlFor="cday">{t('Journée', 'Day')}</label><select id="cday" value={d.id} onChange={(e) => setParams({ day: e.target.value }, { replace: true })}>{days.slice(0, 60).map((x) => <option key={x.id} value={x.id}>{day(x.work_date)}</option>)}</select></div>
            <Form key={d.id} submit={t('Envoyer la demande', 'Send request')} onSubmit={async (v) => {
              await api.post('/employee/corrections', { day_id: d.id, reason: v.reason, first_in: new Date(v.first_in).toISOString(), last_out: new Date(v.last_out).toISOString() });
              toast(t('Demande envoyée', 'Request sent'));
              navigate('/mobile/history');
            }} fields={[
              { name: 'first_in', label: t('Arrivée', 'Check-in'), type: 'datetime-local', required: true, value: toLocal(d.first_in, key + 'T08:00') },
              { name: 'last_out', label: t('Départ', 'Check-out'), type: 'datetime-local', required: true, value: toLocal(d.last_out, key + 'T17:00') },
              { name: 'reason', label: t('Motif', 'Reason'), type: 'textarea', required: true, maxLength: 500 },
            ]} />
          </>
        );
      }}</Async>
    </>
  );
}

function Support({ session }) {
  const q = useData(api, '/support/tickets', { all: true, max: 4 });
  const [modal, open] = useModal();
  return (
    <>
      <h1>Support</h1>
      <Async q={q}>{(list) => list.length ? <Card>{list.map((x) => <Row key={x.id} label={<>{x.subject}<small className="muted block">{label(x.status)}</small></>}><button type="button" onClick={() => open((close) => <Thread api={api} ticket={x} me={session.account.id} onClose={close} />)}>{t('Ouvrir', 'Open')}</button></Row>)}</Card> : <div className="empty">{t('Un problème ? Décrivez-le au support.', 'A problem? Describe it to support.')}</div>}</Async>
      <NewTicket api={api} open={open} />{modal}
    </>
  );
}

function Profile({ session }) {
  const a = session.account;
  const change = async (next) => {
    try { await api.patch('/me/locale', { locale: next }); } catch (e) { return toast(e.message); }
    setLang(next);
    saveSession('mobile', { ...session, account: { ...a, locale: next } }); // Redessine toute l'application.
  };
  return (
    <>
      <h1>{t('Mon profil', 'My profile')}</h1>
      <div className="flow-company"><span className="avatar">{initials(a.name)}</span><div><b>{a.name}</b><small>{session.organization}</small></div></div>
      <Card><Row label={t('Matricule', 'Employee ID')}>{a.employee_no}</Row><Row label={t('Catégorie', 'Category')}>{label(a.category)}</Row><Row label="Email">{a.email ?? '—'}</Row><Row label={t('Téléphone', 'Phone')}>{a.phone ?? '—'}</Row><Row label={t('Langue', 'Language')}>{getLang().toUpperCase()}</Row></Card>
      <button type="button" className="wide" onClick={() => change(getLang() === 'fr' ? 'en' : 'fr')}>{t('Passer en anglais', 'Switch to French')}</button>
      <Link className="btn wide" to="/mobile/support">{t('Contacter le support', 'Contact support')}</Link>
      <button type="button" className="wide" onClick={() => signOut('mobile')}><LogOut />{t('Se déconnecter', 'Sign out')}</button>
    </>
  );
}

/* ---------- Cadre ---------- */
function Schedule() {
  const q = useData(api, '/employee/schedule');
  return <Card title={t('Mon horaire du jour', 'My schedule today')}><Async q={q} height={90}>{({ schedule: s }) => s
    ? <><Row label={t('Début', 'Start')}>{time(s.expected_start)}</Row><Row label={t('Fin', 'End')}>{time(s.expected_end)}</Row><Row label="Pause">{s.break_minutes} min</Row><Row label={t('Tolérance de retard', 'Grace period')}>{s.grace_minutes} min</Row></>
    : <p className="muted">{t('Aucun horaire prévu aujourd’hui.', 'No schedule planned today.')}</p>}</Async></Card>;
}
const NAV = [['home', House, 'Accueil', 'Home'], ['history', HistoryIcon, 'Historique', 'History'], ['scan', ScanLine, 'Scanner', 'Scan'], ['stats', ChartColumn, 'Stats', 'Stats'], ['profile', UserRound, 'Profil', 'Profile']];
const SCREENS = { home: Home, scan: Scan, history: History, stats: Stats, alerts: Alerts, correction: Correction, support: Support, profile: Profile };

export default function Employee({ page }) {
  const session = useSession('mobile');
  if (!session) return (
    <Entry headline={t('Un code, un scan, c’est pointé.', 'One code, one scan, you’re in.')} steps={[t('Recevoir son code', 'Receive your code'), t('Activer le compte', 'Activate the account'), t('Scanner le QR du site', 'Scan the location QR'), t('Présence enregistrée', 'Attendance recorded')]}
      title={t('Espace employé', 'Employee space')} text={t('Saisissez le code personnel transmis par votre entreprise. Le même code sert à chaque connexion.', 'Enter the personal code from your company. Use the same code every time you sign in.')}><Access /></Entry>
  );
  const Screen = SCREENS[page];
  return (
    <div className={'emp emp-' + page}>
      <Announce />
      <Screen session={session} />
      <nav className="phoneNav" aria-label={t('Navigation principale', 'Main navigation')}>{NAV.map(([k, Icon, f, e]) => <NavLink key={k} to={'/mobile/' + k} className={({ isActive }) => 'phonetab' + (k === 'scan' ? ' scan' : isActive ? ' active' : '')}><Icon />{t(f, e)}</NavLink>)}</nav>
    </div>
  );
}
