import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ImageUp } from 'lucide-react';
import { can, companyApi as api, publicApi, refresh, useData } from '../../lib/api.js';
import { parseTs } from '../../lib/data.js';
import { date, dateTime, initials, money, number, timezones } from '../../lib/format.js';
import { label, t } from '../../lib/i18n.js';
import { useSession } from '../../lib/session.js';
import { Async, Card, DataTable, Form, Head, Row, Status, toast, useModal } from '../../components/ui.jsx';
import { Mfa } from '../../components/mfa.jsx';
import { basePrice, Plans } from '../../components/plans.jsx';
import { NewTicket, Thread } from '../../components/support.jsx';
import { Confirm, Person, saver, space, useOrg } from './shared.jsx';

export function LogoSettings({ onChange }) {
  const org = useOrg();
  const [busy, setBusy] = useState(false);
  const [src, setSrc] = useState(null);
  useEffect(() => {
    if (!org.logo_path) return;
    let url, live = true;
    api.blob('/company/profile/logo').then((blob) => { if (live) setSrc(url = URL.createObjectURL(blob)); }).catch(() => {}); // Sans image, l'initiale reste affichée.
    return () => { live = false; setSrc(null); URL.revokeObjectURL(url); };
  }, [org.logo_path]);
  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast(t('Fichier trop lourd : 2 Mo maximum.', 'File too large: 2 MB maximum.'));
    const body = new FormData();
    body.append('logo', file);
    setBusy(true);
    try { await api.post('/company/profile/logo', body); refresh(api); onChange?.(); toast(t('Logo mis à jour', 'Logo updated')); } catch (err) { toast(err.message); }
    setBusy(false);
  }
  return (
    <div className="section"><Card title={t('Logo au centre du QR Code', 'Logo in the QR code center')}><div className="qr-logo-settings"><span className="logo-preview" aria-hidden="true">{src ? <img src={src} alt="" /> : initials(org.name)}</span><div>
      <p className="muted">{org.logo_path ? t('Un logo est enregistré. Il apparaît au centre de vos QR Codes.', 'A logo is saved. It appears in the center of your QR codes.') : t('Ajoutez votre logo : il apparaîtra au centre de vos QR Codes.', 'Add your logo: it will appear in the center of your QR codes.')}</p>
      <label className="upload-logo"><ImageUp />{busy ? t('Envoi…', 'Uploading…') : org.logo_path ? t('Remplacer le logo', 'Replace logo') : t('Importer un logo', 'Upload a logo')}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={upload} /></label>
      <p className="muted">{t('PNG, JPG ou WebP, 2 Mo maximum.', 'PNG, JPG or WebP, 2 MB max.')}</p></div></div></Card></div>
  );
}

export function Settings() {
  const admin = can('company', 'admin');
  const q = useData(api, can('company', 'profile.read') ? '/company/profile' : null);
  return (
    <>
      <Head space={space()} title={t('Paramètres', 'Settings')} text={t('Organisation, préférences et sécurité.', 'Organization, preferences and security.')} />
      {can('company', 'profile.read') && <Card title={t('Informations entreprise', 'Company information')}><Async q={q}>{(o) => admin ? (
        <Form key={o.updated_at} submit={t('Enregistrer', 'Save')} onSubmit={saver(() => {}, t('Paramètres enregistrés', 'Settings saved'), (v) => api.patch('/company/profile', v))} fields={[
          { name: 'name', label: t('Nom de l’entreprise', 'Company name'), required: true, maxLength: 150, value: o.name },
          { name: 'timezone', label: t('Fuseau horaire', 'Time zone'), type: 'select', required: true, value: o.timezone, options: timezones(o.timezone) },
          { name: 'locale', label: t('Langue des messages envoyés', 'Language of sent messages'), type: 'select', required: true, value: o.locale, options: [['fr', 'Français'], ['en', 'English']] },
          { name: 'retention_days', label: t('Conservation des données (jours)', 'Data retention (days)'), type: 'number', required: true, min: 30, max: 3650, value: o.retention_days },
          { name: 'notifications_enabled', label: t('Notifications et rappels de pointage aux employés', 'Employee notifications and scan reminders'), type: 'checkbox', value: !!o.notifications_enabled },
        ]} />
      ) : <><Row label={t('Nom', 'Name')}>{o.name}</Row><Row label={t('Identifiant entreprise', 'Company ID')}>{o.code}</Row><Row label={t('Fuseau horaire', 'Time zone')}>{o.timezone}</Row></>}</Async></Card>}
      {admin && <LogoSettings />}
      <div className="section"><Mfa api={api} /></div>
    </>
  );
}

/** Mêmes règles que BillingService : renouveler, passer à plus cher tout de suite, à moins cher à l'échéance. */
function Checkout({ p, s, period, onClose }) {
  const year = period === 'year';
  const base = basePrice(p, period);
  const [code, setCode] = useState(p.promos?.[period]?.code ?? '');
  const [promo, setPromo] = useState(p.promos?.[period] ?? null); // Promo affichée : déjà appliquée, l'API la revérifie au paiement.
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const now = s.plan_snapshot;
  const renew = p.id === (s.next ?? s).plan_id;
  const later = !renew && s.state === 'ACTIVE' && s.end_at && (p.currency !== now.currency || p.price_minor < now.price_minor);
  const credit = renew || later ? 0 : Math.min(s.credit, base);
  const full = base - credit;
  const discount = promo ? Math.floor((full * promo.percent) / 100) : 0;
  const due = full - discount;
  const apply = async (e) => {
    e.preventDefault();
    setChecking(true);
    setError('');
    try { setPromo(await api.post('/company/billing/promo', { plan_id: p.id, code, period })); } catch (x) { setError(x.message); }
    setChecking(false);
  };
  const pay = async () => {
    const r = await api.post('/company/billing/checkout', { plan_id: p.id, promo: promo?.code, period });
    if (r.checkout_url) return location.assign(r.checkout_url);
    await refresh(api);
    onClose();
    toast(r.status === 'PAID' ? t('Offre enregistrée', 'Plan saved') : t('Mode démo : demande enregistrée, aucun paiement réel.', 'Demo mode: request saved, no real payment.'));
  };
  return (
    <Confirm title={renew ? t(`Renouveler ${p.name} ?`, `Renew ${p.name}?`) : t(`Choisir l’offre ${p.name} ?`, `Choose the ${p.name} plan?`)} action={due ? t('Continuer vers le paiement', 'Continue to payment') : t('Activer l’offre', 'Activate plan')} disabled={!!code.trim() && !promo} onClose={onClose} onConfirm={pay}>
      {base > 0 && <Row label={year ? t('Prix pour un an', 'Price for one year') : t('Prix pour un mois', 'Price for one month')}>{money(base, p.currency)}</Row>}
      {credit > 0 && <Row label={t('Jours déjà payés, déduits', 'Days already paid, deducted')}>− {money(credit, p.currency)}</Row>}
      {promo && <Row label={`Promo ${promo.code} (-${promo.percent} %)`}>− {money(discount, p.currency)}</Row>}
      {credit + discount > 0 && <Row label={t('À payer', 'To pay')}><b>{money(due, p.currency)}</b></Row>}
      {full > 0 && <form className="promo" onSubmit={apply}>
        <label htmlFor="promo">{t('Code promo', 'Promo code')} <small className="muted">{t('(facultatif)', '(optional)')}</small></label>
        <div><input id="promo" value={code} maxLength={40} autoComplete="off" autoCapitalize="characters" aria-invalid={!!error || undefined} aria-describedby={error ? 'promo-error' : undefined} onChange={(e) => { setCode(e.target.value); setPromo(null); setError(''); }} /><button disabled={checking || !code.trim() || !!promo}>{promo ? t('Appliqué', 'Applied') : t('Appliquer', 'Apply')}</button></div>
        {error && <div id="promo-error" className="flow-error" role="alert">{error}</div>}
      </form>}
      <p>{renew ? (year ? t('Un an est ajouté à votre abonnement.', 'One year is added to your subscription.') : t('Un mois est ajouté à votre abonnement.', 'One month is added to your subscription.'))
        : later ? t(`Elle commence le ${date(s.end_at)}, à la fin de la période déjà payée.`, `It starts on ${date(s.end_at)}, when the period already paid ends.`)
          : due ? t('L’offre s’active dès que le prestataire confirme le paiement.', 'The plan starts once the provider confirms payment.') : t('L’offre s’active tout de suite.', 'The plan starts immediately.')}</p>
      {!!now.dynamic && !p.dynamic && <p className="notice">{t('Cette offre n’inclut pas le QR dynamique : passez vos sites en QR statique avant le changement.', 'This plan does not include dynamic QR: switch your locations to static QR before the change.')}</p>}
    </Confirm>
  );
}

export function Billing() {
  const sub = useData(api, '/company/subscription');
  const plans = useData(publicApi, '/plans');
  const payments = useData(api, '/company/billing/payments', { all: true });
  const [modal, open] = useModal();
  const choose = (p, s, period) => open((close) => <Checkout p={p} s={s} period={period} onClose={close} />);
  return (
    <>
      <Head space={space()} title={t('Abonnement', 'Subscription')} text={t('Offre en cours, renouvellement et paiements.', 'Current plan, renewal and payments.')} />
      <Async q={sub}>{(s) => {
        const p = s.plan_snapshot;
        const kept = (s.next ?? s).plan_id;
        const action = (x, period) => {
          if (x.id === kept) return (s.next ?? s).end_at && <button type="button" className="primary" onClick={() => choose(x, s, period)}>{period === 'year' ? t('Renouveler un an', 'Renew one year') : t('Renouveler un mois', 'Renew one month')}</button>;
          if (s.next) return null;
          if (s.usage.members > x.max_members || s.usage.sites > x.max_sites) return <p className="muted">{t('Trop petite pour votre effectif ou vos sites.', 'Too small for your team or locations.')}</p>;
          return <button type="button" className="primary" onClick={() => choose(x, s, period)}>{t('Choisir', 'Choose')} {x.name}</button>;
        };
        return (
          <>
            <Card title={t('Offre actuelle', 'Current plan')} action={<Status value={s.state} />}>
              <div className="price">{s.plan_id ? p.name : t('Essai gratuit', 'Free trial')}</div>
              <Row label={t('Employés', 'Employees')}>{number(s.usage.members)} / {number(p.max_members)}</Row><Row label="Sites">{number(s.usage.sites)} / {number(p.max_sites)}</Row>
              <Row label={t('Échéance', 'End')}>{s.end_at ? date(s.end_at) : t('Sans échéance', 'No end date')}</Row>
              {s.next && <Row label={t('Offre suivante', 'Next plan')}>{t(`${s.next.name}, le ${date(s.next.start_at)}`, `${s.next.name}, on ${date(s.next.start_at)}`)}</Row>}
              {s.end_at && <p className="muted">{t('Aucun prélèvement automatique : sans renouvellement, l’offre s’arrête à l’échéance.', 'No automatic charge: without renewal, the plan ends on its end date.')}</p>}
            </Card>
            <div className="section"><h2 className="section-title">{t('Offres disponibles', 'Available plans')}</h2><Async q={plans}>{(list) => <Plans plans={list.map((x) => ({ ...x, promos: Object.fromEntries(Object.entries(x.promos).filter(([, promo]) => !s.used_promos.includes(promo?.code))) }))} current={s.plan_id}>{action}</Plans>}</Async></div>
          </>
        );
      }}</Async>
      <div className="section"><Card title={t('Paiements', 'Payments')}><Async q={payments}>{(rows) => <DataTable rows={rows} file="paiements" empty={t('Aucun paiement.', 'No payments.')} columns={[
        { label: 'Date', value: (r) => dateTime(r.created_at) }, { label: t('Offre', 'Plan'), value: (r) => plans.data?.find((x) => x.id === r.plan_id)?.name ?? '—' }, { label: t('Formule', 'Billing'), value: (r) => label(r.period) }, { label: t('Montant', 'Amount'), value: (r) => money(r.amount, r.currency) }, { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> }]} />}</Async></Card></div>
      {modal}
    </>
  );
}

/** Rappel affiché sur toutes les pages : 7 jours avant l'échéance, puis jusqu'au renouvellement. */
export function BillingBanner() {
  const s = useData(api, can('company', 'profile.read') ? '/company/subscription' : null).data;
  if (!s?.end_at || s.next || !['TRIAL', 'ACTIVE', 'GRACE', 'EXPIRED'].includes(s.state)) return null;
  const left = Math.ceil((parseTs(s.end_at) - Date.now()) / 864e5);
  if (left > 7) return null;
  const text = s.state === 'EXPIRED' ? t('Abonnement expiré : ajouts, exports et QR dynamique sont bloqués. Le pointage par QR statique et l’historique restent ouverts.', 'Subscription expired: additions, exports and dynamic QR are blocked. Static QR scans and history stay open.')
    : s.state === 'GRACE' ? t(`Votre période est terminée. Vos accès seront limités le ${date(s.blocked_at)}.`, `Your period has ended. Access will be limited on ${date(s.blocked_at)}.`)
      : s.plan_id ? t(`Votre abonnement se termine le ${date(s.end_at)}.`, `Your subscription ends on ${date(s.end_at)}.`) : t(`Votre essai gratuit se termine le ${date(s.end_at)}.`, `Your free trial ends on ${date(s.end_at)}.`);
  return <div className="notice billing-banner" role="status"><span>{text}</span>{can('company', '*') && <Link className="btn primary" to="/company/billing">{s.plan_id ? t('Renouveler', 'Renew') : t('Choisir une offre', 'Choose a plan')}</Link>}</div>;
}

export function Support() {
  const session = useSession('company');
  const q = useData(api, '/support/tickets', { all: true });
  const [modal, open] = useModal();
  return (
    <>
      <Head space={space()} title="Support" text={t('Posez une question et suivez la réponse.', 'Ask a question and follow the reply.')}><NewTicket api={api} open={open} /></Head>
      <Card title={t('Vos demandes', 'Your requests')}><Async q={q}>{(rows) => <DataTable rows={rows} empty={t('Aucune demande. Décrivez votre problème, nous répondons ici.', 'No requests. Describe your problem and we will reply here.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status }} columns={[
        { label: t('Sujet', 'Subject'), value: (r) => r.subject, render: (r) => <span className="wrap">{r.subject}</span> }, { label: t('Auteur', 'Author'), value: (r) => r.author_name, render: (r) => <Person name={r.author_name} /> },
        { label: 'Date', value: (r) => dateTime(r.created_at) }, { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> },
      ]} actions={(r) => <button type="button" onClick={() => open((close) => <Thread api={api} ticket={r} me={session.account.id} onClose={close} />)}>{t('Ouvrir', 'Open')}</button>} />}</Async></Card>{modal}
    </>
  );
}
