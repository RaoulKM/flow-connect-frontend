import { lazy, Suspense } from 'react';
import { CirclePlus } from 'lucide-react';
import { can, companyApi as api, useData, useLoading } from '../../lib/api.js';
import { parseJson } from '../../lib/data.js';
import { timezones } from '../../lib/format.js';
import { label, t } from '../../lib/i18n.js';
import { Async, Card, DataTable, FormModal, Head, Row, Skeleton, Status, useModal } from '../../components/ui.jsx';
import { Person, saver, space, useEmployees, useOrg } from './shared.jsx';

const SitePosition = lazy(() => import('../../components/site-position.jsx'));
const archive = (x) => ({ name: 'status', label: t('Statut', 'Status'), type: 'select', required: true, value: x.status, options: [['ACTIVE', label('ACTIVE')], ['ARCHIVED', label('ARCHIVED')]] });
const editButton = (x, go) => <button type="button" aria-label={t(`Modifier ${x.name}`, `Edit ${x.name}`)} onClick={go}>{t('Modifier', 'Edit')}</button>;

export function Departments() {
  const q = useData(api, '/company/departments', { all: true });
  const staff = useEmployees();
  const [modal, open] = useModal();
  const write = can('company', 'sites.write');
  const edit = (x) => open((close) => (
    <FormModal title={x ? t('Modifier le service', 'Edit department') : t('Nouveau service', 'New department')} submit={x ? t('Enregistrer', 'Save') : t('Créer le service', 'Create department')} onClose={close}
      onSubmit={saver(close, x ? t('Service modifié', 'Department updated') : t('Service créé', 'Department created'), (v) => (x ? api.patch('/company/departments/' + x.id, v) : api.post('/company/departments', v)))}
      fields={[{ name: 'name', label: t('Nom', 'Name'), required: true, maxLength: 150, value: x?.name }, ...(x ? [archive(x)] : [])]} />
  ));
  return (
    <>
      <Head space={space()} title={t('Services', 'Departments')} text={t('Organisez les équipes.', 'Organize teams.')}>{write && <button type="button" className="primary" onClick={() => edit()}><CirclePlus />{t('Ajouter un service', 'Add department')}</button>}</Head>
      <Card title={t('Liste des services', 'Department list')}><Async q={q}>{(rows) => <DataTable rows={rows} file="services" empty={t('Aucun service. Ajoutez le premier pour classer vos équipes.', 'No departments. Add one to organize your teams.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status }} columns={[
        { label: t('Service', 'Department'), value: (r) => r.name }, { label: t('Membres', 'Members'), value: (r) => staff.filter((a) => a.department_id === r.id).length },
        { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> },
      ]} actions={write ? (r) => editButton(r, () => edit(r)) : undefined} />}</Async></Card>{modal}
    </>
  );
}

export function Sites() {
  const org = useOrg();
  const q = useData(api, '/company/sites', { all: true });
  const stations = useData(api, can('company', 'admin') ? '/company/qr/stations' : null, { all: true }).data ?? [];
  const [modal, open] = useModal();
  const write = can('company', 'sites.write');
  const loading = useLoading(api);
  // Un nouveau site est souvent dans la même ville que les autres.
  const other = q.data?.find((s) => s.latitude != null && s.longitude != null);
  const near = other && [Number(other.latitude), Number(other.longitude)];
  const mode = (id) => stations.find((s) => s.site_id === id)?.mode;
  const edit = (x) => open((close) => (
    <FormModal title={x ? t('Modifier le site', 'Edit location') : t('Nouveau site', 'New location')} submit={x ? t('Enregistrer', 'Save') : t('Créer le site', 'Create location')} onClose={close}
      onSubmit={saver(close, x ? t('Site modifié', 'Location updated') : t('Site créé', 'Location created'), (v) => (x ? api.patch('/company/sites/' + x.id, v) : api.post('/company/sites', v)))}
      fields={[{ name: 'name', label: t('Nom', 'Name'), required: true, maxLength: 150, value: x?.name }, { name: 'address', label: t('Adresse', 'Address'), maxLength: 250, value: x?.address },
        { name: 'timezone', label: t('Fuseau horaire', 'Time zone'), type: 'select', required: true, value: x?.timezone ?? org.timezone, options: timezones(x?.timezone ?? org.timezone) }, ...(x ? [archive(x)] : []),
        { name: 'latitude', type: 'hidden', value: x?.latitude }, { name: 'longitude', type: 'hidden', value: x?.longitude }, { name: 'radius_m', type: 'hidden', value: x?.radius_m ?? 100 }]}>
      {(set, values) => <Suspense fallback={<Skeleton height={300} />}><SitePosition set={set} values={values} around={near} /></Suspense>}
    </FormModal>
  ));
  return (
    <>
      <Head space={space()} title="Sites" text={t('Configurez les lieux de pointage.', 'Configure attendance locations.')}>{write && <button type="button" className="primary" disabled={loading} onClick={() => edit()}><CirclePlus />{t('Ajouter un site', 'Add location')}</button>}</Head>
      <Card title={t('Liste des sites', 'Location list')}><Async q={q}>{(rows) => <DataTable rows={rows} file="sites" empty={t('Aucun site. Ajoutez le lieu où vos équipes pointent.', 'No locations. Add the place where your teams check in.')} filter={{ label: t('Tous les statuts', 'All statuses'), value: (r) => r.status }} columns={[
        { label: 'Site', value: (r) => r.name }, { label: t('Adresse', 'Address'), value: (r) => r.address ?? '—', render: (r) => <span className="wrap">{r.address ?? '—'}</span> }, { label: t('Fuseau horaire', 'Time zone'), value: (r) => r.timezone }, { label: t('Zone de pointage', 'Scan area'), value: (r) => (r.latitude != null && r.longitude != null ? `${r.radius_m} m` : t('Non vérifiée', 'Not checked')) },
        ...(can('company', 'admin') ? [{ label: t('Mode QR', 'QR mode'), value: (r) => (mode(r.id) ? label(mode(r.id)) : t('Non configuré', 'Not set up')) }] : []),
        { label: t('Statut', 'Status'), value: (r) => label(r.status), render: (r) => <Status value={r.status} /> },
      ]} actions={write ? (r) => editButton(r, () => edit(r)) : undefined} />}</Async></Card>{modal}
    </>
  );
}

const PERMISSIONS = {
  'dashboard.read': ['Voir le tableau de bord', 'View dashboard'], 'profile.read': ['Voir le profil entreprise', 'View company profile'],
  'employees.read': ['Voir le personnel', 'View staff'], 'employees.write': ['Gérer le personnel', 'Manage staff'], 'invitations.write': ['Inviter des employés', 'Invite employees'],
  'sites.read': ['Voir sites et services', 'View locations and departments'], 'sites.write': ['Gérer sites et services', 'Manage locations and departments'],
  'schedules.read': ['Voir les horaires', 'View schedules'], 'schedules.write': ['Gérer les horaires', 'Manage schedules'],
  'attendance.read': ['Voir les pointages et corrections', 'View scans and corrections'], 'corrections.write': ['Traiter les corrections', 'Review corrections'],
  'reports.read': ['Voir les rapports', 'View reports'], 'exports.write': ['Exporter les rapports', 'Export reports'], 'imports.write': ['Importer du personnel', 'Import staff'], 'support.write': ['Contacter le support', 'Contact support'],
};
export function Roles() {
  const q = useData(api, '/company/roles');
  const [modal, open] = useModal();
  const create = () => open((close) => <FormModal title={t('Ajouter un accès RH', 'Add HR access')} submit={t('Créer l’accès', 'Create access')} onClose={close} onSubmit={saver(close, t('Accès RH créé', 'HR access created'), (v) => api.post('/company/hr', v))} fields={[
    { name: 'name', label: t('Nom', 'Name'), required: true, maxLength: 120 }, { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'password', label: t('Mot de passe initial', 'Initial password'), type: 'password', required: true, minLength: 12, maxLength: 128, autoComplete: 'new-password', help: t('12 caractères minimum, à transmettre en privé.', 'At least 12 characters, to be shared privately.') }]} />);
  return (
    <>
      <Head space={space()} title={t('Rôles et accès', 'Roles and access')} text={t('Choisissez ce que chaque responsable RH peut faire.', 'Choose what each HR manager can do.')}><button type="button" className="primary" onClick={create}><CirclePlus />{t('Ajouter un accès RH', 'Add HR access')}</button></Head>
      <Card title={t('Rôles', 'Roles')}><Row label={label('COMPANY_ADMIN')}>{t('Gestion complète de l’entreprise', 'Full company management')}</Row><Row label={label('HR')}>{t('Selon les permissions ci-dessous', 'According to the permissions below')}</Row><Row label={label('EMPLOYEE')}>{t('Son propre pointage', 'Own attendance only')}</Row></Card>
      <div className="section"><Card title={t('Responsables RH', 'HR managers')}><Async q={q}>{({ hr, available, assignments }) => {
        const granted = (id) => parseJson(assignments.find((x) => x.account_id === id)?.permissions, available);
        const edit = (a) => open((close) => <FormModal title={t(`Permissions de ${a.name}`, `Permissions for ${a.name}`)} submit={t('Enregistrer', 'Save')} onClose={close} intro={<p className="muted">{t('Le menu de cette personne s’adapte à sa prochaine connexion.', 'This person’s menu adapts at their next sign-in.')}</p>} onSubmit={saver(close, t('Permissions modifiées', 'Permissions updated'), (v) => api.put('/company/roles/' + a.id, v))} fields={[{ name: 'permissions', label: 'Permissions', type: 'multi', value: granted(a.id), options: available.map((p) => [p, PERMISSIONS[p] ? t(...PERMISSIONS[p]) : p]) }]} />);
        return <DataTable rows={hr} empty={t('Aucun responsable RH. Ajoutez un accès pour déléguer la gestion.', 'No HR managers. Add access to delegate management.')} columns={[
          { label: t('Nom', 'Name'), value: (a) => a.name, render: (a) => <Person name={a.name} /> }, { label: 'Email', value: (a) => a.email },
          { label: 'Permissions', value: (a) => `${granted(a.id).length} / ${available.length}` }, { label: t('Statut', 'Status'), value: (a) => label(a.status), render: (a) => <Status value={a.status} /> },
        ]} actions={(a) => <button type="button" onClick={() => edit(a)}>{t('Modifier les permissions', 'Edit permissions')}</button>} />;
      }}</Async></Card></div>{modal}
    </>
  );
}
