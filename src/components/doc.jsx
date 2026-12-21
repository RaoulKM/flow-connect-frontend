import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, NavLink } from 'react-router';
import { Moon, Search, Sun } from 'lucide-react';
import { t } from '../lib/i18n.js';
import { Notice } from './ui.jsx';

/* Texte court : **gras** et [lien](/chemin). */
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const bold = part.match(/^\*\*(.+)\*\*$/), link = part.match(/^\[(.+)\]\((.+)\)$/);
    if (bold) return <b key={i}>{bold[1]}</b>;
    if (link) return link[2].startsWith('/') ? <Link key={i} to={link[2]}>{link[1]}</Link> : <a key={i} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    return part;
  });
}
const tr = (pair) => <Rich text={t(...pair)} />;

function Block({ b }) {
  if (Array.isArray(b)) return <p>{tr(b)}</p>;
  if (b.list) return <ul>{b.list.map((x, i) => <li key={i}>{tr(x)}</li>)}</ul>;
  if (b.steps) return <ol className="doc-steps">{b.steps.map((x, i) => <li key={i}>{tr(x)}</li>)}</ol>;
  if (b.note) return <Notice>{tr(b.note)}</Notice>;
  if (b.h) return <h3>{tr(b.h)}</h3>;
  if (b.dl) return <dl className="doc-dl">{b.dl.map(([k, v], i) => <div key={i}><dt>{tr(k)}</dt><dd>{tr(v)}</dd></div>)}</dl>;
  const [head, ...rows] = b.table;
  return <div className="doc-table"><table><thead><tr>{head.map((h, i) => <th key={i} scope="col">{tr(h)}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{tr(c)}</td>)}</tr>)}</tbody></table></div>;
}

/* Recherche : sans accents ni majuscules, sur le texte de la langue affichée. */
const plain = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const textOf = (x) => (Array.isArray(x) ? (x.length === 2 && typeof x[0] === 'string' ? t(...x) : x.map(textOf).join(' ')) : x && typeof x === 'object' ? Object.values(x).map(textOf).join(' ') : '');

/** Page de documentation : sommaire collant, sections, et sur le site public un choix clair / sombre. */
export function Doc({ doc, tabs, toned, searchable }) {
  const [q, setQ] = useState('');
  const field = useRef();
  useEffect(() => {
    // « / » place le curseur dans la recherche, sauf pendant une saisie.
    if (!searchable) return;
    const key = (e) => { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) { e.preventDefault(); field.current?.focus(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [searchable]);
  const words = plain(q).split(/\s+/).filter(Boolean);
  const sections = words.length ? doc.sections.filter((x) => { const txt = plain(t(...x.title) + ' ' + textOf(x.blocks)); return words.every((w) => txt.includes(w)); }) : doc.sections;
  const [tone, setTone] = useState(() => localStorage.getItem('fc.docTone') ?? 'dark');
  const [wide] = useState(() => matchMedia('(min-width: 901px)').matches); // Sur mobile, le sommaire démarre replié.
  // Défilement doux vers la section, sauf si l’utilisateur réduit les animations.
  const goTo = (e, id) => {
    e.preventDefault();
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    history.replaceState(history.state, '', '#' + id);
  };
  const [active, setActive] = useState(doc.sections[0].id);
  // Fondu enchaîné entre les deux thèmes quand le navigateur sait le faire ; sinon, bascule directe.
  const switchTone = () => {
    const next = () => flushSync(() => setTone(tone === 'dark' ? 'light' : 'dark'));
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(next);
    else next();
  };
  useEffect(() => { if (toned) localStorage.setItem('fc.docTone', tone); }, [toned, tone]);
  useEffect(() => {
    // La section active est la dernière dont le titre a passé le haut de l'écran.
    const heads = [...document.querySelectorAll('.doc-body h2[id]')];
    const pick = () => setActive((heads.filter((h) => h.getBoundingClientRect().top < 180).pop() ?? heads[0])?.id);
    pick();
    addEventListener('scroll', pick, { passive: true });
    return () => removeEventListener('scroll', pick);
  }, [doc, q]);
  useEffect(() => {
    // Surligne les mots cherchés (navigateurs récents ; ailleurs, le filtrage suffit).
    if (!window.CSS?.highlights) return;
    CSS.highlights.delete('doc-hit');
    if (!words.length) return;
    const ranges = [], walk = document.createTreeWalker(document.querySelector('.doc-body'), NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const txt = plain(n.data); // Même longueur que le texte d’origine pour les lettres accentuées précomposées.
      if (txt.length !== n.data.length) continue;
      for (const w of words) for (let i = txt.indexOf(w); i >= 0; i = txt.indexOf(w, i + w.length)) { const r = new Range(); r.setStart(n, i); r.setEnd(n, i + w.length); ranges.push(r); }
    }
    CSS.highlights.set('doc-hit', new Highlight(...ranges));
    return () => CSS.highlights.delete('doc-hit');
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="doc" data-tone={toned ? tone : undefined}>
      <div className="doc-top">
        {tabs && <nav className="doc-tabs" aria-label={t('Documents', 'Documents')}>{tabs.map(([to, label, Icon]) => <NavLink key={to} to={to} end>{Icon && <Icon aria-hidden="true" />}{t(...label)}</NavLink>)}</nav>}
        {toned && <button type="button" className="doc-tone" onClick={switchTone} aria-label={tone === 'dark' ? t('Passer en thème clair', 'Switch to light theme') : t('Passer en thème sombre', 'Switch to dark theme')} title={tone === 'dark' ? t('Thème clair', 'Light theme') : t('Thème sombre', 'Dark theme')}>{tone === 'dark' ? <Sun /> : <Moon />}</button>}
      </div>
      <div className="doc-head">
        <h1>{t(...doc.title)}</h1>
        <p className="doc-lead">{tr(doc.intro)}</p>
        <p className="doc-date">{t('Mise à jour le ', 'Updated ')}{t(...doc.updated)}</p>
      </div>
      <div className="doc-grid">
        <div className="doc-toc">
          {searchable && <div className="doc-search" role="search"><Search className="search-icon" aria-hidden="true" /><input ref={field} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Rechercher', 'Search')} aria-label={t('Rechercher dans le guide', 'Search the guide')} />{!q && <kbd aria-hidden="true">/</kbd>}{words.length > 0 && <span className="doc-count" aria-live="polite">{sections.length} {t(sections.length > 1 ? 'sections' : 'section', sections.length > 1 ? 'sections' : 'section')}</span>}</div>}
          <nav aria-label={t('Sommaire', 'Contents')}>
          <details open={wide}>
            <summary>{t('Sommaire', 'Contents')}</summary>
            <ol>{sections.map(({ id, title, icon: Icon }) => <li key={id}><a href={'#' + id} onClick={(e) => goTo(e, id)} aria-current={active === id ? 'location' : undefined}>{Icon && <Icon aria-hidden="true" />}{t(...title)}</a></li>)}</ol>
          </details>
          </nav>
        </div>
        <article className="doc-body">
          {!sections.length && <div className="empty">{t('Aucune section ne contient « ' + q.trim() + ' ».', 'No section contains “' + q.trim() + '”.')}</div>}
          {sections.map(({ id, title, icon: Icon, blocks }) => (
            <section key={id} aria-labelledby={id}>
              <h2 id={id}>{Icon && <span className="doc-icon"><Icon aria-hidden="true" /></span>}{t(...title)}</h2>
              {blocks.map((b, i) => <Block key={i} b={b} />)}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
