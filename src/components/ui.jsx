import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Eye, EyeOff, Info, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { download } from '../lib/api.js';
import { toCsv } from '../lib/data.js';
import { initials } from '../lib/format.js';
import { label, t } from '../lib/i18n.js';

export { toast };
/** Marque : un anneau ouvert, et le point qui le rejoint. */
export const Mark = () => <svg className="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-3-6.2" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /><circle cx="20.2" cy="8.1" r="1.9" fill="currentColor" /></svg>;
export const Pill = ({ children, solid }) => <span className={solid ? 'pill solid' : 'pill'}>{children}</span>;
const STRONG = ['LATE', 'ABSENT', 'INCOMPLETE', 'PENDING', 'SUSPENDED', 'FAILED', 'OPEN'];
/** Noir plein = demande une action ; contour = état normal. Jamais de couleur. */
export const Status = ({ value }) => <Pill solid={STRONG.includes(value)}>{label(value)}</Pill>;
export const Avatar = ({ name }) => <span className="avatar" aria-hidden="true">{initials(name)}</span>;
export const Row = ({ label: l, children }) => <div className="row line"><span>{l}</span><span className="row-value">{children}</span></div>;
export const Notice = ({ children }) => <div className="notice"><Info aria-hidden="true" /><p>{children}</p></div>;
export const Grid = ({ cols = '', children }) => <div className={'grid ' + cols}>{children}</div>;

export function Head({ space, title, text, children }) {
  return (
    <>
      <div className="crumb">{space} / {title}</div>
      <div className="pagehead"><div><h1>{title}</h1><p>{text}</p></div>{children && <div className="buttonrow">{children}</div>}</div>
    </>
  );
}
export function Card({ title, action, className = '', children }) {
  return (
    <section className={'card ' + className}>
      {title && (action ? <div className="row card-head"><h2>{title}</h2>{action}</div> : <h2>{title}</h2>)}
      {children}
    </section>
  );
}
export const Stat = ({ label: l, value, detail, icon: Icon }) => (
  <div className="card stat"><div className="metric-icon"><Icon aria-hidden="true" /></div><label>{l}</label><strong>{value ?? '—'}</strong><span>{detail}</span></div>
);
export const Skeleton = ({ height = 160 }) => <div className="skeleton" style={{ height }} role="status" aria-label={t('Chargement', 'Loading')} />;
export function ErrorBox({ error, retry }) {
  return <div className="empty" role="alert"><p>{error.message}</p>{retry && <button type="button" onClick={() => retry()}>{t('Réessayer', 'Try again')}</button>}</div>;
}
/** Chargement, erreur ou contenu. Accepte une ou plusieurs requêtes. */
export function Async({ q, height, children }) {
  const list = [q].flat();
  const failed = list.find((x) => x.error && x.data === undefined);
  if (failed) return <ErrorBox error={failed.error} retry={failed.refetch} />;
  if (list.some((x) => x.data === undefined)) return <Skeleton height={height} />;
  return children(...list.map((x) => x.data));
}

export function Modal({ title, onClose, children }) {
  const ref = useRef();
  const id = useId();
  useEffect(() => { ref.current.showModal(); }, []);
  return createPortal(
    // onClose : Chrome peut fermer seul (Échap répété). detail < 2 : le second clic d’un double-clic ne referme pas.
    <dialog ref={ref} className="modal" aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} onClose={onClose} onMouseDown={(e) => e.target === e.currentTarget && e.detail < 2 && onClose()}>
      <div className="modal-body">
        <div className="row modal-head"><h2 id={id}>{title}</h2><button type="button" className="iconbtn" onClick={onClose} aria-label={t('Fermer', 'Close')}><X /></button></div>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

/** Saisie masquée, avec l'œil pour la relire. */
export function Secret(props) {
  const [show, setShow] = useState(false);
  return <div className="secret"><input {...props} type={show ? 'text' : 'password'} /><button type="button" onClick={() => setShow(!show)} aria-label={show ? t('Masquer la saisie', 'Hide text') : t('Afficher la saisie', 'Show text')}>{show ? <EyeOff /> : <Eye />}</button></div>;
}
/**
 * Formulaire déclaratif. Champ : { name, label, type, value, options, required, help, when, ...attributs HTML }.
 * Types : ceux de <input>, plus select, textarea, checkbox et multi (cases multiples).
 * children peut être une fonction : elle reçoit set(nom, valeur) et les valeurs, et affiche elle-même les champs hidden.
 */
export function Form({ fields, submit, onSubmit, onCancel, children }) {
  const id = useId();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, f.value ?? (f.type === 'checkbox' ? false : f.type === 'multi' ? [] : '')])));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (name, v) => setValues((old) => ({ ...old, [name]: v }));
  const shown = fields.filter((f) => !f.when || f.when(values));
  const missing = shown.find((f) => f.type === 'multi' && f.required && !values[f.name].length);

  async function send(e) {
    e.preventDefault();
    if (busy) return;
    if (missing) return setError({ message: t(`Choisissez au moins un élément : ${missing.label}.`, `Choose at least one item: ${missing.label}.`), fields: [missing.name] });
    setBusy(true);
    setError(null);
    try {
      await onSubmit(Object.fromEntries(shown.map((f) => [f.name, values[f.name] === '' ? null : f.type === 'number' ? Number(values[f.name]) : values[f.name]])));
    } catch (err) { setError(err); }
    setBusy(false);
  }
  return (
    <form className="form" onSubmit={send}>
      {shown.map(({ name, label: l, type = 'text', value: _v, options, help, when: _w, ...attrs }) => {
        if (type === 'hidden') return null;
        const fid = id + name;
        const bad = error?.fields?.some((x) => x === name || x.startsWith(name + '.'));
        const common = { id: fid, name, 'aria-invalid': bad || undefined, 'aria-describedby': help ? fid + 'h' : undefined, ...attrs };
        const opts = typeof options === 'function' ? options(values) : options;
        const hint = help && <small id={fid + 'h'} className="muted">{help}</small>;
        if (type === 'checkbox') return <div key={name}><label className="switchrow"><span>{l}</span><input {...common} type="checkbox" checked={values[name]} onChange={(e) => set(name, e.target.checked)} /></label>{hint}</div>;
        if (type === 'multi') return (
          <fieldset key={name} aria-invalid={bad || undefined}><legend>{l}</legend>
            {opts.map(([v, text]) => <label key={v} className="check"><input type="checkbox" checked={values[name].includes(v)} onChange={(e) => set(name, e.target.checked ? [...values[name], v] : values[name].filter((x) => x !== v))} />{text}</label>)}
            {!opts.length && <span className="muted">{t('Aucun élément disponible.', 'Nothing available.')}</span>}{hint}
          </fieldset>
        );
        return (
          <div className="field" key={name}><label htmlFor={fid}>{l}{!attrs.required && <small className="muted"> {t('(facultatif)', '(optional)')}</small>}</label>
            {type === 'select' ? <select {...common} value={values[name]} onChange={(e) => set(name, e.target.value)}><option value="">{attrs.required ? t('Choisir…', 'Choose…') : '—'}</option>{opts.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>
              : type === 'textarea' ? <textarea {...common} value={values[name]} onChange={(e) => set(name, e.target.value)} />
                : type === 'password' ? <Secret {...common} value={values[name]} onChange={(e) => set(name, e.target.value)} />
                  : <input {...common} type={type} value={values[name]} onChange={(e) => set(name, e.target.value)} />}
            {hint}
          </div>
        );
      })}
      {typeof children === 'function' ? children(set, values) : children}
      {error && <div className="flow-error" role="alert">{error.message}{error.fields?.length > 0 && error.code === 'VALIDATION' && ' ' + t('Vérifiez : ', 'Check: ') + shown.filter((f) => error.fields.some((x) => x === f.name || x.startsWith(f.name + '.'))).map((f) => f.label).join(', ')}</div>}
      <div className="buttonrow form-actions">
        {onCancel && <button type="button" onClick={onCancel}>{t('Annuler', 'Cancel')}</button>}
        <button className="primary" disabled={busy} aria-busy={busy}>{busy ? t('Un instant…', 'One moment…') : submit}</button>
      </div>
    </form>
  );
}
export const FormModal = ({ title, onClose, intro, ...form }) => <Modal title={title} onClose={onClose}>{intro}<Form {...form} onCancel={onClose} /></Modal>;

/** Case de confirmation ou dialogue ouvert : const [modal, open] = useModal(); open((close) => <Modal…/>) */
export function useModal() {
  const [render, setRender] = useState(null);
  return [render && render(() => setRender(null)), (fn) => setRender(() => fn)];
}

export function CopyCode({ value, label: l }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flow-invite"><label>{l}</label><code className="flow-code">{value}</code>
      {/* Presse-papiers absent en http : le code reste sélectionnable d'un clic. */}
      {navigator.clipboard && <button type="button" onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(true))}>{copied ? <Check /> : <Copy />}{copied ? t('Copié', 'Copied') : t('Copier', 'Copy')}</button>}
    </div>
  );
}

const PAGE = 25;
/** columns: { label, value(row) => texte, render?(row) => JSX }. Devient une liste de fiches sous 700 px. */
export function DataTable({ columns, rows, actions, filter, file, empty }) {
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const [page, setPage] = useState(0);
  const states = useMemo(() => (filter ? [...new Set(rows.map(filter.value))].filter(Boolean) : []), [rows]);
  const needle = q.trim().toLowerCase();
  const found = rows.filter((r) => (!state || filter.value(r) === state) && (!needle || columns.some((c) => String(c.value(r) ?? '').toLowerCase().includes(needle))));
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  const at = Math.min(page, pages - 1);
  if (!rows.length) return <div className="empty">{empty ?? t('Aucune donnée pour le moment.', 'Nothing here yet.')}</div>;
  return (
    <>
      <div className="search">
        <Search className="search-icon" aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={t('Rechercher…', 'Search…')} aria-label={t('Rechercher dans la liste', 'Search the list')} />
        {states.length > 1 && <select value={state} onChange={(e) => { setState(e.target.value); setPage(0); }} aria-label={filter.label}><option value="">{filter.label}</option>{states.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>}
        {file && <button type="button" onClick={() => download(new Blob([toCsv([columns.map((c) => c.label), ...found.map((r) => columns.map((c) => c.value(r)))])], { type: 'text/csv' }), file + '.csv')}><Download />{t('Exporter CSV', 'Export CSV')}</button>}
      </div>
      {found.length ? (
        <div className="tablewrap"><table>
          <thead><tr>{columns.map((c) => <th key={c.label} scope="col">{c.label}</th>)}{actions && <th scope="col">{t('Actions', 'Actions')}</th>}</tr></thead>
          <tbody>{found.slice(at * PAGE, (at + 1) * PAGE).map((r, i) => (
            <tr key={r.id ?? i}>{columns.map((c) => <td key={c.label} data-label={c.label}><span>{c.render ? c.render(r) : c.value(r) ?? '—'}</span></td>)}{actions && <td className="cell-actions"><div className="buttonrow">{actions(r)}</div></td>}</tr>
          ))}</tbody>
        </table></div>
      ) : <div className="empty">{t('Aucun résultat. Modifiez la recherche ou le filtre.', 'No results. Change the search or filter.')}</div>}
      <div className="row pager"><span className="muted" aria-live="polite">{t(`${found.length} ligne(s)`, `${found.length} row(s)`)}{rows.total > rows.length && t(` · les ${rows.length} plus récentes sur ${rows.total}`, ` · latest ${rows.length} of ${rows.total}`)}</span>
        {pages > 1 && <div className="buttonrow"><button type="button" disabled={at === 0} onClick={() => setPage(at - 1)}>{t('Précédent', 'Previous')}</button><span className="pill">{at + 1} / {pages}</span><button type="button" disabled={at + 1 >= pages} onClick={() => setPage(at + 1)}>{t('Suivant', 'Next')}</button></div>}
      </div>
    </>
  );
}
