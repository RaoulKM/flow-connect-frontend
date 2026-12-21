import { useState } from 'react';
import { CircleCheck, Download, Mail, Smartphone, Upload, UserPlus, Users } from 'lucide-react';
import { can, companyApi as api, download, refresh, useData, useLoading } from '../../lib/api.js';
import { isLate, sum } from '../../lib/data.js';
import { dateTime, day, hours, today } from '../../lib/format.js';
import { label, t } from '../../lib/i18n.js';
import { Async, Card, CopyCode, DataTable, Form, FormModal, Grid, Head, Modal, Row, Stat, Status, toast, useModal } from '../../components/ui.jsx';
import { Confirm, finder, options, Person, saver, space, useDepartments, useOrg, useSites } from './shared.jsx';

const categories = () => [['STAFF', label('STAFF')], ['INTERN', label('INTERN')]];
const identity = (a = {}, departments) => [
  { name: 'name', label: t('Nom et prénom', 'Full name'), required: true, maxLength: 150, value: a.name },
  { name: 'category', label: t('Catégorie', 'Category'), type: 'select', required: true, options: categories(), value: a.category ?? 'STAFF' },
  { name: 'department_id', label: t('Service', 'Department'), type: 'select', options: options(departments), value: a.department_id },
  { name: 'email', label: 'Email', type: 'email', value: a.email },
  { name: 'phone', label: t('Téléphone', 'Phone'), type: 'tel', maxLength: 30, value: a.phone, placeholder: '+237 6…' },
];

function Invite({ account: a, onClose }) {
  const [code, setCode] = useState(null);
  const channels = [a.email && 'EMAIL', a.phone && 'SMS', a.phone && 'WHATSAPP', 'MANUAL'].filter(Boolean);
  async function send({ channel }) {
    const r = await api.post(`/company/employees/${a.id}/invitations`, { channel });
    refresh(api);
    if (r.code) return setCode(r.code);
    toast(t('Invitation mise en file d’envoi', 'Invitation queued for delivery'));
    onClose();
  }
  return (
    <Modal title={t('Invitation Flow Connect', 'Flow Connect invitation')} onClose={onClose}>
      <div className="flow-company"><Person name={a.name} /><Status value={a.status} /></div>
      {code ? (
        <>
          <CopyCode label={t('Code de connexion personnel', 'Personal connection code')} value={code} />
          <p className="muted">{t('Remettez ce code à l’employé en privé. Il sert à l’activation et à chaque connexion.', 'Give this code to the employee privately. It is used for activation and every sign-in.')}</p>
          <div className="buttonrow form-actions"><button type="button" className="primary" onClick={onClose}>{t('Terminé', 'Done')}</button></div>
        </>
      ) : <Form submit={t('Inviter', 'Invite')} onCancel={onClose} onSubmit={send} fields={[{ name: 'channel', label: t('Canal d’invitation', 'Invitation channel'), type: 'select', required: true, value: channels[0], options: channels.map((c) => [c, c === 'MANUAL' ? t('Afficher le code pour le remettre moi-même', 'Show the code so I can hand it over') : label(c)]), help: t('Le code reste le même lors d’un renvoi.', 'The code stays the same when resent.') }]} />}
    </Modal>
  );
}

/** Le mois en cours de l'employé, en quatre cases. */
function MonthStats({ id }) {
  const now = today(useOrg().timezone), from = now.slice(0, 7) + '-01';
  const q = useData(api, can('company', 'reports.read') ? `/company/reports/attendance?from=${from}&to=${now}&account_id=${id}` : null, { all: true });
  if (!can('company', 'reports.read')) return null;
  return (
    <section className="month-stats" aria-label={t('Statistiques du mois', 'This month')}>
      <h3>{day(from, { month: 'long', year: 'numeric' })}</h3>
      <Async q={q} height={84}>{(days) => {
        const present = days.filter((d) => d.first_in);
        return <dl>{[[t('Jours présents', 'Days present'), present.length], [t('Heures', 'Hours'), hours(sum(days, (d) => d.net_minutes))], [t('Retards', 'Late'), present.filter(isLate).length], [t('Absences', 'Absences'), days.filter((d) => d.status === 'ABSENT').length]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
      }}</Async>
    </section>
  );
}

function Details({ account: a, open, onClose }) {
  const departments = useDepartments(), sites = useSites();
  const write = can('company', 'employees.write');
  const admin = can('company', 'admin');
  const edit = () => open((close) => <FormModal title={t('Modifier l’employé', 'Edit employee')} submit={t('Enregistrer', 'Save')} onClose={close} intro={<MonthStats id={a.id} />} onSubmit={saver(close, t('Employé modifié', 'Employee updated'), (v) => api.patch('/company/employees/' + a.id, v))} fields={identity(a, departments)} />);
  const changeSites = () => open((close) => <FormModal title={t('Remplacer les sites autorisés', 'Replace allowed locations')} submit={t('Remplacer', 'Replace')} onClose={close} intro={<p className="muted">{t('La sélection remplace tous les sites actuels de cet employé.', 'Your selection replaces all current locations of this employee.')}</p>} onSubmit={saver(close, t('Sites remplacés', 'Locations replaced'), (v) => api.put(`/company/employees/${a.id}/sites`, v))} fields={[{ name: 'site_ids', label: 'Sites', type: 'multi', required: true, options: options(sites) }]} />);
  const rotate = () => open((close) => <FormModal title={t('Remplacer le code personnel', 'Replace personal code')} submit={t('Remplacer le code', 'Replace code')} onClose={close} intro={<p className="notice">{t('L’ancien code cesse de fonctionner et l’employé est déconnecté. Il faudra l’inviter de nouveau.', 'The old code stops working and the employee is signed out. You will need to invite them again.')}</p>} onSubmit={saver(close, t('Code remplacé. Envoyez une nouvelle invitation.', 'Code replaced. Send a new invitation.'), (v) => api.post(`/company/employees/${a.id}/rotate-code`, v))} fields={[{ name: 'reason', label: t('Motif', 'Reason'), required: true, maxLength: 250 }]} />);
  const suspend = () => open((close) => <Confirm title={t('Suspendre ce compte ?', 'Suspend this account?')} action={t('Suspendre', 'Suspend')} onClose={close} onConfirm={saver(close, t('Compte suspendu', 'Account suspended'), () => api.post(`/company/employees/${a.id}/suspend`))}><p>{t(`${a.name} sera déconnecté et ne pourra plus pointer.`, `${a.name} will be signed out and unable to check in.`)}</p></Confirm>);
  const reactivate = async () => {
    try { await api.post(`/company/employees/${a.id}/reactivate`); refresh(api); toast(t('Compte réactivé', 'Account reactivated')); onClose(); } catch (e) { toast(e.message); }
  };
  return (
    <Modal title={t('Compte employé', 'Employee account')} onClose={onClose}>
      <div className="flow-company"><Person name={a.name} /><Status value={a.status} /></div>
      <MonthStats id={a.id} />
      <Row label={t('Matricule', 'Employee ID')}>{a.employee_no}</Row><Row label={t('Catégorie', 'Category')}>{label(a.category)}</Row><Row label={t('Service', 'Department')}>{finder(departments)(a.department_id)}</Row>
      <Row label="Email">{a.email ?? '—'}</Row><Row label={t('Téléphone', 'Phone')}>{a.phone ?? '—'}</Row><Row label={t('Créé le', 'Created')}>{dateTime(a.created_at)}</Row>
      <div className="buttonrow form-actions">
        {write && <button type="button" onClick={edit}>{t('Modifier', 'Edit')}</button>}
        {admin && <button type="button" onClick={changeSites}>{t('Sites', 'Locations')}</button>}
        {admin && <button type="button" onClick={rotate}>{t('Remplacer le code', 'Replace code')}</button>}
        {write && (a.status === 'SUSPENDED' ? <button type="button" onClick={reactivate}>{t('Réactiver', 'Reactivate')}</button> : <button type="button" onClick={suspend}>{t('Suspendre', 'Suspend')}</button>)}
        {a.status !== 'SUSPENDED' && can('company', 'invitations.write') && <button type="button" className="primary" onClick={() => open((close) => <Invite account={a} onClose={close} />)}>{a.status === 'CREATED' ? t('Inviter', 'Invite') : t('Renvoyer l’invitation', 'Resend invitation')}</button>}
      </div>
    </Modal>
  );
}

function Import({ onClose }) {
  const sites = useSites();
  const template = async () => { try { download(await api.blob('/company/imports/employees/template'), 'modele-employes.xlsx'); } catch (e) { toast(e.message); } };
  const [file, setFile] = useState(null);
  async function send() {
    if (!file) throw new Error(t('Choisissez un fichier CSV ou XLSX.', 'Choose a CSV or XLSX file.'));
    const body = new FormData();
    body.append('file', file);
    const r = await api.post('/company/imports/employees', body);
    refresh(api);
    toast(t(`${r.count} employé(s) importé(s)`, `${r.count} employee(s) imported`));
    onClose();
  }
  return (
    <Modal title={t('Importer du personnel', 'Import staff')} onClose={onClose}>
      <p className="muted">{t('500 lignes au plus. Si une ligne est invalide, rien n’est importé. Catégorie : STAFF ou INTERN.', 'Up to 500 rows. If one row is invalid, nothing is imported. Category: STAFF or INTERN.')}</p>
      <button type="button" onClick={template}><Download />{t('Télécharger le modèle XLSX', 'Download XLSX template')}</button>
      <p className="muted">{t('Identifiants à reporter dans la colonne site_id :', 'Identifiers for the site_id column:')}</p>
      {sites.map((s) => <Row key={s.id} label={s.name}><code className="flow-code small">{s.id}</code></Row>)}
      <Form submit={t('Importer', 'Import')} onCancel={onClose} onSubmit={send} fields={[]}><div className="field"><label htmlFor="staff-file">{t('Fichier', 'File')}</label><input id="staff-file" type="file" accept=".csv,.xlsx" onChange={(e) => setFile(e.target.files[0])} /></div></Form>
    </Modal>
  );
}

function Accounts({ invites }) {
  const q = useData(api, can('company', 'employees.read') ? '/company/employees' : null, { all: true });
  const history = useData(api, invites ? '/company/invitations' : null, { all: true, max: 4 });
  const departments = useDepartments(), sites = useSites();
  const dep = finder(departments), name = finder(q.data ?? []);
  const [modal, open] = useModal();
  const loading = useLoading(api);
  const create = () => open((close) => (
    <FormModal title={t('Créer un compte employé', 'Create employee account')} submit={t('Créer le compte', 'Create account')} onClose={close}
      intro={<p className="muted">{t('Le matricule et le code personnel sont générés automatiquement.', 'The employee ID and personal code are generated automatically.')}</p>}
      onSubmit={async (v) => { const a = await api.post('/company/employees', v); refresh(api); toast(t('Compte créé', 'Account created')); if (can('company', 'invitations.write')) open((c) => <Invite account={a} onClose={c} />); else close(); }}
      fields={[...identity({}, departments), { name: 'site_ids', label: t('Sites autorisés', 'Allowed locations'), type: 'multi', required: true, options: options(sites), value: options(sites).length === 1 ? [options(sites)[0][0]] : [], help: options(sites).length ? undefined : t('Créez d’abord un site dans la page Sites.', 'First create a location on the Locations page.') }]} />
  ));
  const count = (s) => (q.data ?? []).filter((a) => a.status === s).length;
  return (
    <>
      <Head space={space()} title={invites ? t('Comptes et invitations', 'Accounts & invitations') : t('Personnel', 'Staff')} text={invites ? t('Créez et transmettez les codes personnels Flow Connect.', 'Create and deliver personal Flow Connect codes.') : t('Effectif et accès des employés de votre entreprise.', 'Manage your company’s staff and access.')}>
        {can('company', 'imports.write') && <button type="button" onClick={() => open((close) => <Import onClose={close} />)}><Upload />{t('Importer', 'Import')}</button>}
        {can('company', 'employees.write') && <button type="button" className="primary" disabled={loading} onClick={create}><UserPlus />{t('Créer un compte', 'Create account')}</button>}
      </Head>
      {invites && <div className="flow-steps">{[[UserPlus, t('Créer le compte', 'Create account')], [Mail, t('Envoyer le code', 'Send code')], [Smartphone, t('Activer dans l’app', 'Activate in app')], [CircleCheck, t('Prêt à pointer', 'Ready to scan')]].map(([Icon, text]) => <div className="flow-step" key={text}><Icon /><span>{text}</span></div>)}</div>}
      {can('company', 'employees.read') && <Async q={q}>{(rows) => (
        <>
          <Grid>
            <Stat icon={Users} label={t('Comptes', 'Accounts')} value={rows.total} detail={t('Personnel enregistré', 'Registered staff')} /><Stat icon={UserPlus} label={t('À inviter', 'To invite')} value={count('CREATED')} detail={label('CREATED')} />
            <Stat icon={Mail} label={t('En attente', 'Pending')} value={count('INVITED')} detail={label('INVITED')} /><Stat icon={CircleCheck} label={t('Activés', 'Activated')} value={count('ACTIVE')} detail={t('Accès à l’application', 'App access')} />
          </Grid>
          <div className="section"><Card title={t('Registre des comptes employés', 'Employee account directory')}>
            <DataTable rows={rows} file="personnel" empty={t('Aucun employé. Créez un compte ou importez une liste.', 'No employees. Create an account or import a list.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (a) => a.status }} columns={[
              { label: t('Employé', 'Employee'), value: (a) => a.name, render: (a) => <Person name={a.name} /> },
              { label: t('Matricule', 'Employee ID'), value: (a) => a.employee_no },
              { label: t('Catégorie', 'Category'), value: (a) => label(a.category) },
              { label: t('Service', 'Department'), value: (a) => (a.department_id ? dep(a.department_id) : '—') },
              { label: t('Statut du compte', 'Account status'), value: (a) => label(a.status), render: (a) => <Status value={a.status} /> },
            ]} actions={(a) => <>{a.status === 'CREATED' && can('company', 'invitations.write') && <button type="button" className="primary" onClick={() => open((close) => <Invite account={a} onClose={close} />)}>{t('Inviter', 'Invite')}</button>}<button type="button" disabled={loading} aria-label={t(`Détails de ${a.name}`, `Details for ${a.name}`)} onClick={() => open((close) => <Details account={a} open={open} onClose={close} />)}>{t('Détails', 'Details')}</button></>} />
          </Card></div>
        </>
      )}</Async>}
      {invites && <div className="section"><Card title={t('Historique des invitations', 'Invitation history')}><Async q={history}>{(rows) => (
        <DataTable rows={rows} empty={t('Aucune invitation envoyée.', 'No invitations sent.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status }} columns={[
          { label: t('Employé', 'Employee'), value: (r) => name(r.account_id) }, { label: t('Canal', 'Channel'), value: (r) => label(r.channel) },
          { label: 'Date', value: (r) => dateTime(r.created_at) }, { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> },
        ]} />
      )}</Async></Card></div>}
      {modal}
    </>
  );
}
export const Staff = () => <Accounts />;
export const Invitations = () => <Accounts invites />;
