import { useState } from 'react';
import { Link } from 'react-router';
import { Building2, CirclePlus, CreditCard, QrCode, ScanLine, Users } from 'lucide-react';
import { adminApi as api, refresh, useData, useLoading } from '../lib/api.js';
import { parseJson, parseTs, percent, sum } from '../lib/data.js';
import { date, dateTime, day, number, pct } from '../lib/format.js';
import { label, t } from '../lib/i18n.js';
import { useSession } from '../lib/session.js';
import { Async, Card, DataTable, Form, FormModal, Grid, Head, Pill, Row, Stat, Status, toast, useModal } from '../components/ui.jsx';
import { Chart, Donut } from '../components/charts.jsx';
import { Mfa } from '../components/mfa.jsx';
import { Plans } from '../components/plans.jsx';
import { Thread } from '../components/support.jsx';

const space = () => 'Super-admin';
const statuses = () => ({ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status });
const statusColumn = () => ({ label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> });
const useOrgs = () => useData(api, '/admin/organizations', { all: true });
const orgName = (q) => (id) => (id ? q.data?.find((o) => o.id === id)?.name ?? String(id).slice(0, 8) : t('Plateforme', 'Platform'));
const save = (close, message, fn) => async (v) => { await fn(v); await refresh(api); toast(message); close(); };
const pick = (keys) => keys.map((k) => [k, label(k)]);

const funnelRows = (f) => [[t('Comptes entreprise créés', 'Company accounts created'), f.created], [t('Premier employé ajouté', 'First employee added'), f.employees], [t('QR configuré', 'QR configured'), f.qr], [t('Premier pointage', 'First scan'), f.scan]];
const funnelChart = (f) => [{ label: '', data: [t('Créées', 'Created'), t('Employés', 'Employees'), 'QR', t('Pointage', 'Scan')].map((name, i) => ({ name, value: [f.created, f.employees, f.qr, f.scan][i] })) }];

function OrgTable({ rows }) {
  const [modal, open] = useModal();
  const toggle = (o) => open((close) => {
    const off = o.status === 'ACTIVE';
    return <FormModal title={off ? t(`Suspendre ${o.name} ?`, `Suspend ${o.name}?`) : t(`Réactiver ${o.name} ?`, `Reactivate ${o.name}?`)} submit={off ? t('Suspendre', 'Suspend') : t('Réactiver', 'Reactivate')} onClose={close} fields={[]} intro={<p>{off ? t('Tous ses utilisateurs perdront l’accès immédiatement.', 'All its users will lose access immediately.') : t('Ses utilisateurs retrouveront leur accès.', 'Its users will regain access.')}</p>} onSubmit={save(close, t('Statut modifié', 'Status updated'), () => api.patch('/admin/organizations/' + o.id, { status: off ? 'SUSPENDED' : 'ACTIVE' }))} />;
  });
  return <><DataTable rows={rows} file="entreprises" empty={t('Aucune entreprise inscrite.', 'No registered companies.')} filter={statuses()} columns={[
    { label: t('Entreprise', 'Company'), value: (o) => o.name }, { label: t('Identifiant', 'ID'), value: (o) => o.code }, { label: t('Inscrite le', 'Registered'), value: (o) => date(o.created_at) }, statusColumn(),
  ]} actions={(o) => <button type="button" onClick={() => toggle(o)}>{o.status === 'ACTIVE' ? t('Suspendre', 'Suspend') : t('Réactiver', 'Reactivate')}</button>} />{modal}</>;
}

function Overview() {
  const q = useData(api, '/admin/overview'), orgs = useOrgs(), audit = useData(api, '/admin/audit'), intel = useData(api, '/admin/intelligence?days=365');
  const name = orgName(orgs);
  return (
    <>
      <Head space={space()} title={t('Vue globale', 'Overview')} text={t('Pilotage de la plateforme', 'Platform monitoring')}><Link className="btn primary" to="/admin/intelligence">{t('Voir les rapports', 'View reports')}</Link></Head>
      <Async q={q}>{(o) => (
        <>
          <Grid><Stat icon={Building2} label={t('Entreprises', 'Companies')} value={number(o.organizations)} detail={t(`${o.active_organizations} actives`, `${o.active_organizations} active`)} /><Stat icon={Users} label={t('Employés', 'Employees')} value={number(o.employees)} detail={t('Toutes entreprises', 'All companies')} /><Stat icon={ScanLine} label={t('Pointages', 'Scans')} value={number(o.scans)} detail={t('Depuis le lancement', 'Since launch')} /><Stat icon={CreditCard} label={t('Abonnements actifs', 'Active subscriptions')} value={number(o.active_subscriptions)} detail={t('En cours', 'Current')} /></Grid>
          <div className="analytics-grid section">
            <Card title={t('Adoption de la plateforme', 'Platform adoption')}><Async q={intel} height={230}>{(i) => <Chart initial="bar" unit="" sets={funnelChart(i.funnel)} headline={pct(percent(i.funnel.scan, i.funnel.created))} summary={t('Entreprises allées jusqu’au premier pointage, sur 12 mois', 'Companies that reached their first scan, over 12 months')} />}</Async></Card>
            <Card title={t('Répartition des abonnements', 'Subscription breakdown')}><Donut center={pct(percent(o.active_subscriptions, o.organizations))} caption={t('Abonnées', 'Subscribed')} items={[[t('Avec abonnement', 'With subscription'), o.active_subscriptions], [t('Sans abonnement', 'Without subscription'), Math.max(0, o.organizations - o.active_subscriptions)]]} /></Card>
          </div>
        </>
      )}</Async>
      <div className="section"><Card title={t('Activité récente', 'Recent activity')} action={<Link className="btn" to="/admin/audit">{t('Voir tout', 'View all')}</Link>}><Async q={audit} height={120}>{(p) => p.data.length ? p.data.slice(0, 5).map((a) => <Row key={a.id} label={<>{label(a.action)}<small className="muted block">{name(a.org_id)}</small></>}><span className="muted">{dateTime(a.created_at)}</span></Row>) : <div className="empty">{t('Aucune activité.', 'No activity.')}</div>}</Async></Card></div>
      <div className="section"><Card title={t('Entreprises récentes', 'Recent companies')}><Async q={orgs}>{(rows) => <OrgTable rows={rows.slice(0, 5)} />}</Async></Card></div>
    </>
  );
}
function Companies() {
  const q = useOrgs();
  return <><Head space={space()} title={t('Entreprises', 'Companies')} text={t('Gestion des organisations clientes.', 'Manage client organizations.')} /><Card title={t('Liste des entreprises', 'Company list')}><Async q={q}>{(rows) => <OrgTable rows={rows} />}</Async></Card></>;
}
function UsersPage() {
  const q = useData(api, '/admin/users', { all: true }), name = orgName(useOrgs());
  return <><Head space={space()} title={t('Utilisateurs', 'Users')} text={t('Comptes de la plateforme, sans donnée personnelle.', 'Platform accounts, without personal data.')} /><Card title={t('Liste des comptes', 'Account list')}><Async q={q}>{(rows) => <DataTable rows={rows} file="utilisateurs" filter={{ label: t('Tous les rôles', 'All roles'), value: (r) => r.role }} columns={[
    { label: t('Identifiant', 'ID'), value: (r) => r.id.slice(0, 8) }, { label: 'Organisation', value: (r) => name(r.org_id) }, { label: t('Rôle', 'Role'), value: (r) => label(r.role) }, { label: t('Créé le', 'Created'), value: (r) => date(r.created_at) }, statusColumn()]} />}</Async></Card></>;
}

function PlansPage() {
  const q = useData(api, '/admin/plans', { all: true });
  const [modal, open] = useModal();
  const edit = (p) => open((close) => {
    const f = parseJson(p?.features, {}) ?? {};
    return <FormModal title={p ? t('Modifier l’offre', 'Edit plan') : t('Nouvelle offre', 'New plan')} submit={p ? t('Enregistrer', 'Save') : t('Créer l’offre', 'Create plan')} onClose={close} intro={p && <p className="muted">{t(`Version ${p.version}. Les abonnements en cours gardent leurs conditions.`, `Version ${p.version}. Current subscriptions keep their terms.`)}</p>}
      onSubmit={save(close, p ? t('Offre modifiée', 'Plan updated') : t('Offre créée', 'Plan created'), ({ exports, imports, ...v }) => (p ? api.patch('/admin/plans/' + p.id, { ...v, features: { exports, imports } }) : api.post('/admin/plans', v)))}
      fields={[
        ...(p ? [] : [{ name: 'code', label: 'Code', required: true, maxLength: 40, placeholder: 'PRO' }]),
        { name: 'name', label: t('Nom', 'Name'), required: true, maxLength: 100, value: p?.name },
        { name: 'price_minor', label: t('Prix mensuel, en unité la plus petite', 'Monthly price, in the smallest unit'), type: 'number', required: true, min: 0, value: p?.price_minor, help: t('XAF : 15000 pour 15 000 FCFA. EUR : 1500 pour 15 €.', 'XAF: 15000 for 15,000 FCFA. EUR: 1500 for €15.') },
        { name: 'price_year_minor', label: t('Prix annuel, en unité la plus petite', 'Yearly price, in the smallest unit'), type: 'number', min: 1, value: p?.price_year_minor, help: t('Vide : 12 fois le prix mensuel. Un prix plus bas s’affiche comme une économie.', 'Empty: 12 times the monthly price. A lower price shows as a saving.') },
        { name: 'currency', label: t('Devise', 'Currency'), required: true, minLength: 3, maxLength: 3, pattern: '[A-Z]{3}', value: p?.currency ?? 'XAF' },
        { name: 'max_members', label: t('Membres maximum', 'Maximum members'), type: 'number', required: true, min: 1, value: p?.max_members }, { name: 'max_sites', label: t('Sites maximum', 'Maximum locations'), type: 'number', required: true, min: 1, value: p?.max_sites },
        { name: 'dynamic', label: t('QR dynamique', 'Dynamic QR'), type: 'checkbox', value: !!p?.dynamic },
        ...(p ? [{ name: 'exports', label: t('Export des rapports', 'Report exports'), type: 'checkbox', value: f.exports !== false }, { name: 'imports', label: t('Import du personnel', 'Staff import'), type: 'checkbox', value: f.imports !== false }, { name: 'active', label: t('Visible sur le site', 'Visible on the website'), type: 'checkbox', value: !!p.active }] : []),
      ]} />;
  });
  return <><Head space={space()} title={t('Offres SaaS', 'SaaS plans')} text={t('Catalogue des offres et limites.', 'Plan catalogue and limits.')}><button type="button" className="primary" onClick={() => edit()}><CirclePlus />{t('Nouvelle offre', 'New plan')}</button></Head><Async q={q}>{(rows) => <Plans plans={rows}>{(p) => <button type="button" onClick={() => edit(p)}>{t('Modifier', 'Edit')}</button>}</Plans>}</Async>{modal}</>;
}
const promoState = (p) => (!p.active ? 'DISABLED' : p.ends_at && parseTs(p.ends_at) < Date.now() ? 'EXPIRED' : p.max_uses && p.uses >= p.max_uses ? 'EXHAUSTED' : 'ACTIVE');
function Promos() {
  const q = useData(api, '/admin/promos', { all: true }), plans = useData(api, '/admin/plans', { all: true });
  const [modal, open] = useModal();
  const limits = (p) => [
    { name: 'ends_at', label: t('Dernier jour', 'Last day'), type: 'date', value: p?.ends_at?.slice(0, 10), help: t('Vide : sans date de fin.', 'Empty: no end date.') },
    { name: 'max_uses', label: t('Nombre maximum d’utilisations', 'Maximum number of uses'), type: 'number', min: 1, value: p?.max_uses, help: t('Vide : illimité. Chaque entreprise ne peut l’utiliser qu’une fois.', 'Empty: unlimited. Each company can use it only once.') },
    { name: 'visible', label: t('Afficher sur les offres', 'Show on plans'), type: 'checkbox', value: !p || !!p.visible, help: t('Prix barré sur le site et remise appliquée d’office. Décochez pour un code réservé à certains clients.', 'Crossed-out price on the site and discount applied automatically. Uncheck for a code reserved for some customers.') },
  ];
  const create = () => open((close) => <FormModal title={t('Nouvelle promotion', 'New promotion')} submit={t('Créer la promotion', 'Create promotion')} onClose={close} onSubmit={save(close, t('Promotion créée', 'Promotion created'), (v) => api.post('/admin/promos', v))} fields={[
    { name: 'code', label: t('Code à donner aux clients', 'Code to give customers'), required: true, minLength: 3, maxLength: 30, pattern: '[A-Za-z0-9_\\-]+', placeholder: 'NOEL20', autoComplete: 'off', help: t('Lettres, chiffres, tirets. Sans espace.', 'Letters, digits, hyphens. No spaces.') },
    { name: 'percent', label: t('Remise en %', 'Discount in %'), type: 'number', required: true, min: 1, max: 100, help: t('S’applique à un seul paiement. 100 offre toute la période payée.', 'Applies to one payment. 100 makes the whole paid period free.') },
    { name: 'plan_id', label: t('Offre concernée', 'Plan'), type: 'select', options: (plans.data ?? []).filter((p) => p.active && p.price_minor > 0).map((p) => [p.id, p.name]), help: t('Vide : toutes les offres.', 'Empty: all plans.') },
    { name: 'period', label: t('Formule concernée', 'Billing period'), type: 'select', value: 'month', options: pick(['month', 'year']), help: t('Vide : mensuel et annuel.', 'Empty: monthly and yearly.') },
    ...limits()]} />);
  const edit = (p) => open((close) => <FormModal title={t(`Modifier ${p.code}`, `Edit ${p.code}`)} submit={t('Enregistrer', 'Save')} onClose={close} intro={<p className="muted">{t('Le code et la remise ne changent plus. Pour une autre remise, créez un nouveau code.', 'The code and discount are fixed. For another discount, create a new code.')}</p>} onSubmit={save(close, t('Promotion modifiée', 'Promotion updated'), (v) => api.patch('/admin/promos/' + p.id, v))} fields={[...limits(p), { name: 'active', label: t('Utilisable', 'Usable'), type: 'checkbox', value: !!p.active }]} />);
  return <><Head space={space()} title="Promotions" text={t('Remises sur les offres, affichées sur le site ou données par code.', 'Discounts on plans, shown on the website or given as a code.')}><button type="button" className="primary" disabled={!plans.data} onClick={create}><CirclePlus />{t('Nouvelle promotion', 'New promotion')}</button></Head><Card title={t('Codes promo', 'Promo codes')}><Async q={q}>{(rows) => <DataTable rows={rows} file="promotions" empty={t('Aucune promotion. Créez un code pour le donner à vos clients.', 'No promotions. Create a code to give your customers.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: promoState }} columns={[
    { label: 'Code', value: (r) => r.code }, { label: t('Remise', 'Discount'), value: (r) => `-${r.percent} %` }, { label: t('Offre', 'Plan'), value: (r) => (r.plan_id ? plans.data?.find((p) => p.id === r.plan_id)?.name ?? '—' : t('Toutes', 'All')) }, { label: t('Formule', 'Billing'), value: (r) => (r.period ? label(r.period) : t('Toutes', 'All')) }, { label: t('Dernier jour', 'Last day'), value: (r) => (r.ends_at ? day(r.ends_at, { dateStyle: 'medium' }) : '—') }, { label: t('Utilisations', 'Uses'), value: (r) => number(r.uses) + (r.max_uses ? ' / ' + number(r.max_uses) : '') },
    { label: t('Statut', 'Status'), value: (r) => label(promoState(r)), render: (r) => <Status value={promoState(r)} /> }]} actions={(r) => <button type="button" onClick={() => edit(r)}>{t('Modifier', 'Edit')}</button>} />}</Async></Card>{modal}</>;
}
function Subscriptions() {
  const q = useData(api, '/admin/subscriptions', { all: true }), orgs = useOrgs(), plans = useData(api, '/admin/plans', { all: true });
  const name = orgName(orgs);
  const [modal, open] = useModal();
  const loading = useLoading(api);
  const create = () => open((close) => <FormModal title={t('Attribuer un abonnement', 'Assign a subscription')} submit={t('Attribuer', 'Assign')} onClose={close} intro={<p className="muted">{t('L’abonnement actif de l’entreprise est remplacé.', 'The company’s active subscription is replaced.')}</p>} onSubmit={save(close, t('Abonnement attribué', 'Subscription assigned'), (v) => api.post('/admin/subscriptions', v))} fields={[
    { name: 'org_id', label: t('Entreprise', 'Company'), type: 'select', required: true, options: (orgs.data ?? []).map((o) => [o.id, o.name]) }, { name: 'plan_id', label: t('Offre', 'Plan'), type: 'select', required: true, options: (plans.data ?? []).filter((p) => p.active).map((p) => [p.id, p.name]) }, { name: 'end_at', label: t('Échéance', 'End date'), type: 'date' }]} />);
  return <><Head space={space()} title={t('Abonnements', 'Subscriptions')} text={t('Suivi commercial des clients.', 'Customer subscription tracking.')}><button type="button" className="primary" disabled={loading} onClick={create}><CirclePlus />{t('Attribuer un abonnement', 'Assign subscription')}</button></Head><Card title={t('Liste des abonnements', 'Subscription list')}><Async q={q}>{(rows) => <DataTable rows={rows} file="abonnements" empty={t('Aucun abonnement.', 'No subscriptions.')} filter={statuses()} columns={[
    { label: 'Client', value: (r) => name(r.org_id) }, { label: t('Offre', 'Plan'), value: (r) => parseJson(r.plan_snapshot, {}).name }, { label: t('Début', 'Start'), value: (r) => date(r.start_at) }, { label: t('Échéance', 'Renewal'), value: (r) => (r.end_at ? date(r.end_at) : '—') }, statusColumn()]} />}</Async></Card>{modal}</>;
}
function Intelligence() {
  const [days, setDays] = useState(30);
  const q = useData(api, '/admin/intelligence?days=' + days);
  return (
    <>
      <Head space={space()} title="Product Intelligence" text={t('Comprendre l’utilisation, repérer les frictions et prioriser.', 'Understand usage, identify friction and prioritize.')}><select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label={t('Période', 'Period')}>{[7, 30, 90, 365].map((n) => <option key={n} value={n}>{t(`${n} derniers jours`, `Last ${n} days`)}</option>)}</select></Head>
      <Async q={q}>{(i) => {
        const total = sum(i.events, (e) => e.total);
        const count = (k) => Number(i.events.find((e) => e.event_name === k)?.total ?? 0);
        return (
          <>
            <Grid><Stat icon={Users} label={t('Employés actifs', 'Active employees')} value={number(i.active_employees)} detail={t('Sur la période', 'In the period')} /><Stat icon={Building2} label={t('Entreprises actives', 'Active companies')} value={pct(percent(i.active_organizations, i.organizations_total))} detail={`${i.active_organizations} / ${i.organizations_total}`} /><Stat icon={ScanLine} label={t('Pointages acceptés', 'Accepted scans')} value={number(count('scan_accepted'))} detail={t('Sur la période', 'In the period')} /><Stat icon={QrCode} label={t('QR dynamiques actifs', 'Active dynamic QRs')} value={number(i.dynamic_sites)} detail={t('Sites équipés', 'Equipped locations')} /></Grid>
            <div className="section"><Grid cols="two">
              <Card title={t('Utilisation des fonctionnalités', 'Feature adoption')}>{i.events.length ? <Donut center={number(total)} caption={t('Événements', 'Events')} items={[...i.events].sort((a, b) => b.total - a.total).slice(0, 4).map((e) => [label(e.event_name), Number(e.total)])} /> : <div className="empty">{t('Aucun événement sur la période.', 'No events in this period.')}</div>}</Card>
              <Card title={t('Parcours d’activation', 'Activation funnel')}><Chart sets={funnelChart(i.funnel)} unit="" initial="bar" headline={pct(percent(i.funnel.scan, i.funnel.created))} summary={t('Du compte créé au premier pointage', 'From account created to first scan')} />{funnelRows(i.funnel).map(([l, v]) => <Row key={l} label={l}>{number(v)}</Row>)}</Card>
            </Grid></div>
            <div className="section"><Card title={t('Détail des événements', 'Event details')}><DataTable rows={i.events} file="product-intelligence" empty={t('Aucun événement sur la période.', 'No events in this period.')} columns={[{ label: t('Événement', 'Event'), value: (e) => label(e.event_name) }, { label: 'Total', value: (e) => e.total }, { label: t('Part', 'Share'), value: (e) => pct(percent(e.total, total)) }]} /></Card></div>
          </>
        );
      }}</Async>
    </>
  );
}
function Audit() {
  const q = useData(api, '/admin/audit', { all: true, max: 10 }), name = orgName(useOrgs());
  return <><Head space={space()} title={t('Journal d’activité', 'Activity log')} text={t('Traçabilité des actions sensibles.', 'Traceability of sensitive actions.')} /><Card title={t('Événements', 'Events')}><Async q={q}>{(rows) => <DataTable rows={rows} file="journal" empty={t('Aucune action enregistrée.', 'No recorded actions.')} filter={{ label: t('Toutes les actions', 'All actions'), value: (r) => r.action }} columns={[
    { label: t('Événement', 'Event'), value: (r) => label(r.action) }, { label: t('Entreprise', 'Company'), value: (r) => name(r.org_id) }, { label: t('Acteur', 'Actor'), value: (r) => r.actor_id?.slice(0, 8) ?? '—' }, { label: 'Date', value: (r) => dateTime(r.created_at) }]} />}</Async></Card></>;
}
function Support() {
  const session = useSession('admin');
  const q = useData(api, '/admin/tickets', { all: true }), name = orgName(useOrgs());
  const [modal, open] = useModal();
  const change = async (r, status) => { try { await api.patch('/admin/tickets/' + r.id, { status }); refresh(api); toast(t('Statut modifié', 'Status updated')); } catch (e) { toast(e.message); } };
  return <><Head space={space()} title="Support" text={t('Tickets et demandes clients.', 'Customer tickets and requests.')} /><Card title={t('Demandes', 'Requests')}><Async q={q}>{(rows) => <DataTable rows={rows} empty={t('Aucune demande client.', 'No customer requests.')} filter={statuses()} columns={[
    { label: t('Demande', 'Request'), value: (r) => r.subject, render: (r) => <span className="wrap">{r.subject}</span> }, { label: t('Entreprise', 'Company'), value: (r) => name(r.org_id) }, { label: 'Date', value: (r) => dateTime(r.created_at) },
    { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <select value={r.status} aria-label={t(`Statut de ${r.subject}`, `Status of ${r.subject}`)} onChange={(e) => change(r, e.target.value)}>{pick(['OPEN', 'IN_PROGRESS', 'CLOSED']).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select> },
  ]} actions={(r) => <button type="button" onClick={() => open((close) => <Thread api={api} ticket={r} me={session.account.id} onClose={close} />)}>{t('Répondre', 'Reply')}</button>} />}</Async></Card>{modal}</>;
}
function Roadmap() {
  const q = useData(api, '/admin/roadmap', { all: true });
  const [modal, open] = useModal();
  const edit = (x) => open((close) => <FormModal title={x ? t('Modifier l’étape', 'Edit item') : t('Nouvelle étape', 'New item')} submit={x ? t('Enregistrer', 'Save') : t('Ajouter', 'Add')} onClose={close} onSubmit={save(close, t('Roadmap mise à jour', 'Roadmap updated'), (v) => (x ? api.patch('/admin/roadmap/' + x.id, v) : api.post('/admin/roadmap', v)))} fields={[
    { name: 'title', label: t('Titre', 'Title'), required: true, maxLength: 150, value: x?.title }, { name: 'description', label: 'Description', type: 'textarea', required: true, maxLength: 2000, value: x?.description },
    { name: 'status', label: t('Statut', 'Status'), type: 'select', required: true, value: x?.status ?? 'PLANNED', options: pick(['PLANNED', 'IN_PROGRESS', 'RELEASED']) }, { name: 'priority', label: t('Priorité', 'Priority'), type: 'select', required: true, value: x?.priority ?? 'MEDIUM', options: pick(['LOW', 'MEDIUM', 'HIGH']) }, { name: 'target_date', label: t('Date visée', 'Target date'), type: 'date', value: x?.target_date?.slice(0, 10) }]} />);
  return (
    <>
      <Head space={space()} title={t('Roadmap produit', 'Product roadmap')} text={t('Étapes prévues, en cours et livrées.', 'Planned, current and released items.')}><button type="button" className="primary" onClick={() => edit()}><CirclePlus />{t('Nouvelle étape', 'New item')}</button></Head>
      <Async q={q}>{(rows) => rows.length ? <Grid cols="three">{['PLANNED', 'IN_PROGRESS', 'RELEASED'].map((s) => <section key={s}><h2 className="section-title">{label(s)}</h2><div className="stack">{rows.filter((x) => x.status === s).map((x) => <Card key={x.id} title={x.title} action={<Pill>{label(x.priority)}</Pill>}><p className="muted pre">{x.description}</p>{x.target_date && <Row label={t('Date visée', 'Target date')}>{day(x.target_date, { dateStyle: 'medium' })}</Row>}<button type="button" onClick={() => edit(x)}>{t('Modifier', 'Edit')}</button></Card>)}</div></section>)}</Grid> : <div className="card empty">{t('La roadmap est vide. Ajoutez une première étape.', 'The roadmap is empty. Add a first item.')}</div>}</Async>{modal}
    </>
  );
}
function Settings() {
  const q = useData(api, '/admin/settings');
  return (
    <>
      <Head space={space()} title={t('Paramètres plateforme', 'Platform settings')} text={t('Configuration du SaaS et préférences.', 'SaaS configuration and preferences.')} />
      <Card title={t('Paramètres généraux', 'General settings')}><Async q={q}>{(data) => {
        const s = { platform_name: 'Flow Connect', support_email: '', default_locale: 'fr', currency: 'XAF', registration_open: true, maintenance_message: '', ...data };
        return <Form key={JSON.stringify(data)} submit={t('Enregistrer', 'Save')} onSubmit={async (v) => {
          // L'API enregistre une clé à la fois : seules les valeurs changées sont envoyées.
          const changed = Object.entries(v).filter(([k, x]) => x !== null && x !== data[k]);
          for (const [key, value] of changed) await api.put('/admin/settings', { key, value });
          await refresh(api);
          toast(t('Paramètres enregistrés', 'Settings saved'));
        }} fields={[
          { name: 'platform_name', label: t('Nom de plateforme', 'Platform name'), required: true, value: s.platform_name }, { name: 'support_email', label: t('Email support', 'Support email'), type: 'email', value: s.support_email },
          { name: 'default_locale', label: t('Langue par défaut', 'Default language'), type: 'select', required: true, value: s.default_locale, options: [['fr', 'Français'], ['en', 'English']] }, { name: 'currency', label: t('Devise par défaut', 'Default currency'), required: true, pattern: '[A-Z]{3}', minLength: 3, maxLength: 3, value: s.currency },
          { name: 'maintenance_message', label: t('Message de maintenance', 'Maintenance message'), type: 'textarea', maxLength: 500, value: s.maintenance_message }, { name: 'registration_open', label: t('Inscription ouverte', 'Open registration'), type: 'checkbox', value: s.registration_open },
        ]} />;
      }}</Async></Card>
      <div className="section"><Mfa api={api} /></div>
    </>
  );
}

const PAGES = { overview: Overview, companies: Companies, users: UsersPage, plans: PlansPage, promos: Promos, billing: Subscriptions, intelligence: Intelligence, audit: Audit, support: Support, roadmap: Roadmap, settings: Settings };
export default function Admin({ page }) {
  const Page = PAGES[page];
  return <><Page /><footer className="footer">Flow Connect · {t('Administration de la plateforme', 'Platform administration')}</footer></>;
}
