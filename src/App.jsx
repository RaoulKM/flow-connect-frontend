import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useParams } from 'react-router';
import { LogOut, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import { Toaster } from 'sonner';
import { getLang, setLang, t } from './lib/i18n.js';
import { initials } from './lib/format.js';
import { GROUPS, menuFor, MENUS, pathOf, SPACES } from './lib/menus.js';
import { signOut, useSession } from './lib/session.js';
import { Mark, Skeleton } from './components/ui.jsx';
import { Login } from './pages/auth.jsx';

/** Liens du site ; une pastille glisse sous la page active. */
function PublicTabs() {
  const nav = useRef();
  const { pathname } = useLocation();
  const lang = getLang();
  useLayoutEffect(() => {
    const place = () => {
      const el = nav.current, a = el?.querySelector('.tab.active');
      if (!el) return;
      el.style.setProperty('--x', (a?.offsetLeft ?? 0) + 'px');
      el.style.setProperty('--w', (a?.offsetWidth ?? 0) + 'px');
      el.classList.toggle('has-active', !!a);
    };
    place();
    document.fonts?.ready.then(place); // La largeur change quand la police arrive.
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [pathname, lang]);
  return (
    <nav ref={nav} className="tabs" aria-label={t('Pages du site', 'Site pages')}>
      {MENUS.public.slice(0, 4).map(([k, f, e]) => <NavLink key={k} to={pathOf('public', k)} end className={({ isActive }) => 'tab' + (isActive ? ' active' : '')}>{t(f, e)}</NavLink>)}
      <i className="tab-pill" aria-hidden="true" />
    </nav>
  );
}

/** Même écran que celui d'index.html, qui porte son style. */
const Loader = () => <div className="loader" role="status" aria-label={t('Chargement', 'Loading')}><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M20 12a8 8 0 1 1-3-6.2" /><circle cx="20.2" cy="8.1" r="1.9" /></svg><b>Flow Connect</b></div>;
const pages = {
  mobile: lazy(() => import('./pages/employee.jsx')),
  company: lazy(() => import('./pages/company/index.jsx')),
  admin: lazy(() => import('./pages/admin.jsx')),
};
const Public = lazy(() => import('./pages/public.jsx'));
const Terminal = lazy(() => import('./pages/terminal.jsx'));
const spaceOf = (pathname) => SPACES.map(([k]) => k).find((k) => k !== 'public' && pathname.split('/')[1] === k) ?? 'public';

function Sidebar({ space, open, close, collapsed, toggle }) {
  const session = useSession(space);
  const isPrivate = space in pages;
  const items = isPrivate && !session ? [] : menuFor(space);
  const [, fr, en] = SPACES.find(([k]) => k === space);
  const groups = GROUPS[space]?.map(([f, e, keys]) => [t(f, e), items.filter(([k]) => keys.includes(k))]).filter(([, list]) => list.length) ?? [[null, items]];
  return (
    <>
      <aside className={open ? 'open' : ''} id="menu" data-lenis-prevent aria-label={t('Menu', 'Menu')}>
        <div className="aside-top">
          <Link to={pathOf(space, MENUS[space][0][0])} className="logo" aria-label={t('Flow Connect, accueil', 'Flow Connect, home')}><Mark /><span className="nav-text">Flow Connect</span></Link>
          <button type="button" className="collapse-btn" onClick={toggle} aria-label={t('Réduire ou ouvrir le menu', 'Collapse or expand navigation')} aria-expanded={!collapsed}>{collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}</button>
        </div>
        <nav aria-label={t(fr, en)}>
          {groups.map(([name, list]) => <div key={name} className="nav-group">{name && <small>{name}</small>}{list.map(([k, f, e, Icon], i) => <NavLink style={{ '--i': i }} key={k} to={pathOf(space, k)} end onClick={close} title={t(f, e)} className={({ isActive }) => 'navitem' + (isActive ? ' active' : '')}><Icon /><span className="nav-text">{t(f, e)}</span></NavLink>)}</div>)}
        </nav>
        {isPrivate && session && (
          <div className="sidebar-end">
            <span className="avatar" aria-hidden="true">{initials(session.account.name)}</span>
            <span className="who"><b>{session.account.name}</b>{session.organization ?? session.account.email}</span>
            <button type="button" className="iconbtn" onClick={() => signOut(space)} aria-label={t('Se déconnecter', 'Sign out')} title={t('Se déconnecter', 'Sign out')}><LogOut /></button>
          </div>
        )}
      </aside>
    </>
  );
}

function Guarded({ space }) {
  const { page } = useParams();
  const session = useSession(space);
  const Page = pages[space];
  const menu = menuFor(space);
  // L'espace employé affiche sa propre connexion, par code personnel.
  if (!session) return space === 'mobile' ? <Page /> : <Login space={space} />;
  if (!menu.some(([k]) => k === page)) return <Navigate to={pathOf(space, menu[0][0])} replace />;
  return <Page key={page} page={page} />;
}

export default function App() {
  const { pathname } = useLocation();
  const space = spaceOf(pathname);
  const [, redraw] = useState(0);
  const [theme, setTheme] = useState(() => localStorage.getItem('fc.theme') ?? 'light');
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const session = useSession(space);
  // Connexion et terminal : plein écran, sans menu.
  const bare = space === 'terminal' || (space in pages && !session) || ['/login', '/signup'].includes(pathname);
  const page = space === 'public' ? pathname.slice(1) || 'home' : pathname.split('/')[2];
  const entry = MENUS[space].find(([k]) => k === page);

  // Le site public est toujours noir ; le choix clair ou sombre concerne les espaces de travail.
  const shown = space === 'public' || space === 'terminal' ? 'dark' : theme;
  useEffect(() => { document.body.dataset.theme = shown; localStorage.setItem('fc.theme', theme); }, [shown, theme]);
  useEffect(() => { document.body.classList.toggle('collapsed', collapsed); }, [collapsed]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { document.title = (entry ? t(entry[1], entry[2]) + ' · ' : '') + 'Flow Connect'; });
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  // Menu mobile plein écran : la page derrière ne défile plus.
  useEffect(() => { document.documentElement.classList.toggle('menu-open', open); }, [open]);
  // Repasser en grand écran referme le menu.
  useEffect(() => {
    const wide = matchMedia('(min-width:901px)');
    const shut = () => setOpen(false);
    wide.addEventListener('change', shut);
    return () => wide.removeEventListener('change', shut);
  }, []);

  // Site public : l'en-tête reste transparent sur le haut de page, puis se couvre d'un fond flou.
  const header = useRef();
  useEffect(() => {
    if (space !== 'public') return header.current.classList.remove('scrolled');
    const mark = () => header.current.classList.toggle('scrolled', scrollY > 8);
    mark();
    addEventListener('scroll', mark, { passive: true });
    return () => removeEventListener('scroll', mark);
  }, [space]);

  const switchLang = () => { setLang(getLang() === 'fr' ? 'en' : 'fr'); redraw((n) => n + 1); };
  return (
    <div id="app" className={`space-${space}${bare ? ' bare' : space in pages ? ' work' : ''}`}>
      <a className="skip" href="#content">{t('Aller au contenu', 'Skip to content')}</a>
      <header ref={header}>
        <button type="button" className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={t('Menu', 'Menu')}><i /><i /></button>
        {/* Déconnecté, l'accueil de l'espace n'est que la page de connexion : le logo ramène au site. */}
        <Link to={space in pages && !session ? '/' : pathOf(space, MENUS[space][0][0])} className="logo" aria-label={t('Flow Connect, accueil', 'Flow Connect, home')}><Mark />Flow Connect</Link>
        {!bare && space in pages && <p className="where"><span>{session.organization ?? session.account.name}</span> / <b>{entry && t(entry[1], entry[2])}</b></p>}
        {space === 'public' && <PublicTabs />}
        <div className="headright">
          {space === 'public' && <><Link className="btn wide-only" to="/login">{t('Connexion', 'Sign in')}</Link><Link className="btn primary wide-only" to="/signup">{t('Créer un compte', 'Create account')}</Link></>}
          <button type="button" onClick={switchLang} className={'lang ' + getLang()} aria-label={t('FR EN, switch to English', 'FR EN, passer en français')}><span>FR</span> <span>EN</span></button>
          {space in pages && <button type="button" className="round" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={t('Changer le thème', 'Change theme')} title={t('Changer le thème', 'Change theme')}>{theme === 'light' ? <Moon /> : <Sun />}</button>}
        </div>
      </header>
      <div className="layout">
        <Sidebar space={space} open={open} close={() => setOpen(false)} collapsed={collapsed} toggle={() => setCollapsed(!collapsed)} />
        <main id="content" tabIndex={-1} inert={open}>
          <Suspense fallback={space in pages && !bare ? <Skeleton height={320} /> : <Loader />}>
            <Routes>
              <Route path="/terminal/*" element={<Terminal />} />
              {Object.keys(pages).map((s) => <Route key={s} path={`/${s}/:page?`} element={<Guarded space={s} />} />)}
              <Route path="/:page?" element={<Public />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
      <Toaster position="bottom-right" theme={shown} />
    </div>
  );
}
