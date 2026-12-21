import { can, companyApi as api, refresh, useData } from '../../lib/api.js';
import { localTimezone } from '../../lib/format.js';
import { t } from '../../lib/i18n.js';
import { Avatar, Modal, toast } from '../../components/ui.jsx';
import { useState } from 'react';

export const space = () => t('Entreprise', 'Company');
/** Une RH peut ne pas avoir toutes les permissions : la requête est alors simplement suspendue. */
export const useOrg = () => useData(api, can('company', 'profile.read') ? '/company/profile' : null).data ?? { timezone: localTimezone() };
const useOptional = (permission, path) => useData(api, can('company', permission) ? path : null, { all: true }).data ?? [];
export const useEmployees = () => useOptional('employees.read', '/company/employees');
export const useSites = () => useOptional('sites.read', '/company/sites');
export const useDepartments = () => useOptional('sites.read', '/company/departments');
export const options = (list) => list.filter((x) => x.status !== 'ARCHIVED').map((x) => [x.id, x.name]);
export const finder = (list) => {
  const map = new Map(list.map((x) => [x.id, x.name]));
  return (id) => map.get(id) ?? (id && list.length ? String(id).slice(0, 8) : '—');
};
export const Person = ({ name }) => <span className="person"><Avatar name={name} />{name}</span>;

/** Enregistre, relit l'espace, confirme, ferme. Les erreurs remontent au formulaire. */
export const saver = (close, message, fn) => async (v) => {
  const result = await fn(v);
  await refresh(api);
  toast(message);
  close();
  return result;
};

export function Confirm({ title, children, action, disabled, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async () => {
    setBusy(true);
    try { await onConfirm(); } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Modal title={title} onClose={onClose}>
      {children}
      {error && <div className="flow-error" role="alert">{error}</div>}
      <div className="buttonrow form-actions"><button type="button" onClick={onClose}>{t('Annuler', 'Cancel')}</button><button type="button" className="primary" disabled={busy || disabled} onClick={go}>{action}</button></div>
    </Modal>
  );
}
