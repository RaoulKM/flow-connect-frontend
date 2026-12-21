import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { CalendarDays, ChartNoAxesCombined, Pencil, QrCode, ScanLine, ShieldCheck, Smartphone, TriangleAlert, Users } from 'lucide-react';
import '../styles/public.css';
import { QRCodeSVG } from 'qrcode.react';
import { publicApi, useData } from '../lib/api.js';
import { localTimezone } from '../lib/format.js';
import { getLang, t } from '../lib/i18n.js';
import { MENUS, pathOf } from '../lib/menus.js';
import { signIn, useSession } from '../lib/session.js';
import { Async, Card, Form, Mark, Notice, toast } from '../components/ui.jsx';
import { Doc } from '../components/doc.jsx';
import { LEGAL, LEGAL_TABS } from './legal-content.js';
import { FlowField, gsap, Headline, MotionPreference, Reveal, useGSAP, useMotionOn } from '../components/public-motion.jsx';
import { RotatingQr, ScanDemo } from '../components/scan-demo.jsx';
import { DashboardScene, PhoneScene } from '../components/product-scene.jsx';
import { Entry, Ring } from '../components/light.jsx';
import { Plans } from '../components/plans.jsx';
import { GoogleButton } from '../components/google.jsx';
import { Login } from './auth.jsx';

function Home() {
  const hero = useRef();
  const on = useMotionOn();
  const facts = [t('QR renouvelé toutes les 30 secondes', 'QR renewed every 30 seconds'), t('Double authentification', 'Two-factor authentication'), t('Rapports XLSX, PDF et CSV', 'XLSX, PDF and CSV reports'), t('Permissions RH à la carte', 'Granular HR permissions'), t('Français et anglais', 'French and English'), t('Journal des actions sensibles', 'Sensitive-action log')];
  const roles = [
    [t('Employé', 'Employee'), t('Scanne, suit ses heures, demande une correction.', 'Scans, follows hours, requests corrections.')],
    [t('Entreprise et RH', 'Company and HR'), t('Pilote le personnel, les horaires, les anomalies et les rapports.', 'Manages staff, schedules, exceptions and reports.')],
    [t('Terminal', 'Terminal'), t('Affiche le code à l’entrée, sur n’importe quel écran.', 'Shows the code at the entrance, on any screen.')],
  ];
  useGSAP(() => {
    if (!on) return;
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.flow-field', { opacity: 0 }, { opacity: 1, duration: 2.4 }, 0.1)
      .fromTo('.ring-in', { opacity: 0, scale: 0.55, filter: 'blur(30px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.8 }, 0.1)
      .fromTo('.horizon', { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 1.6 }, 0.5)
      .fromTo('.hero-more', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0.9);
    gsap.timeline({ scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true } })
      .to('.ring', { yPercent: 34, scale: 1.25, opacity: 0, ease: 'none' }, 0)
      .to('.hero-text', { yPercent: -22, opacity: 0, ease: 'none' }, 0);
  }, { scope: hero, dependencies: [on], revertOnUpdate: true });
  return (
    <>
      <section className="hero-light glow" ref={hero}>
        <FlowField />
        <Ring />
        <div className="hero-text">
          <Headline lines={[t('Le registre de présence', 'Attendance records'), t('devient intelligent.', 'made smarter.')]} />
          <div className="hero-more"><p>{t('Un scan pour enregistrer les arrivées et départs. Une plateforme pour centraliser et comprendre la présence.', 'One scan to record arrivals and departures. One platform to centralize and understand attendance.')}</p>
            <div className="buttonrow center"><Link className="btn silver" to="/signup">{t('Créer un compte entreprise', 'Create a company account')}</Link><Link className="btn ghost" to="/features">{t('Voir les fonctionnalités', 'See features')}</Link></div></div>
        </div>
      </section>

      <PhoneScene />

      <section className="band lit-top">
        <Reveal className="band-head center"><h2>{t('Toute la présence, sur un écran.', 'All attendance, on one screen.')}</h2><p>{t('Effectif, retards, absences et tendances se mettent à jour à chaque scan.', 'Workforce, lateness, absences and trends update with every scan.')}</p></Reveal>
        <DashboardScene />
      </section>

      <div className="marquee"><ul>{facts.map((f) => <li key={f}>{f}</li>)}</ul><ul aria-hidden="true">{facts.map((f) => <li key={f}>{f}</li>)}</ul></div>

      <section className="band">
        <Reveal className="band-head"><h2>{t('Essayez un pointage.', 'Try a scan.')}</h2><p>{t('L’employé vise le code, son arrivée s’inscrit aussitôt dans le registre.', 'The employee points at the code, and the check-in appears in the register at once.')}</p></Reveal>
        <ScanDemo />
      </section>

      <section className="band">
        <Reveal className="band-head"><h2>{t('Une affiche ou un écran, site par site.', 'A poster or a screen, location by location.')}</h2></Reveal>
        <div className="duo">
          <Reveal className="glass glow"><h3>{t('QR statique', 'Static QR')}</h3><p>{t('Une affiche A4 imprimée. Rien à installer, idéal pour démarrer aujourd’hui.', 'A printed A4 poster. Nothing to install, ideal to start today.')}</p><div className="sheet" aria-hidden="true"><QRCodeSVG value={location.origin} size={150} /><b>{t('Scannez pour pointer', 'Scan to check in')}</b></div></Reveal>
          <Reveal className="glass glow" delay={0.15}><h3>{t('QR dynamique', 'Dynamic QR')}</h3><p>{t('Un écran à l’entrée. Le code change toutes les 30 secondes : une photo d’hier ne sert plus.', 'A screen at the entrance. The code changes every 30 seconds: yesterday’s photo is useless.')}</p><RotatingQr size={150} /></Reveal>
        </div>
      </section>

      <section className="band">
        <Reveal className="band-head"><h2>{t('Chacun son espace.', 'A space for everyone.')}</h2></Reveal>
        <ul className="roles">{roles.map(([name, text]) => <li key={name} className="glow"><strong>{name}</strong><span>{text}</span></li>)}</ul>
      </section>
      <Closing />
    </>
  );
}
const Closing = () => (
  <section className="closing"><i className="planet" aria-hidden="true" /><Reveal><h2>{t('Remplacez le cahier de présence cette semaine.', 'Replace the paper sign-in sheet this week.')}</h2><div className="buttonrow center"><Link className="btn silver" to="/signup">{t('Créer un compte entreprise', 'Create a company account')}</Link><Link className="btn ghost" to="/pricing">{t('Voir les tarifs', 'See pricing')}</Link></div></Reveal></section>
);

function Features() {
  const groups = [
    [t('Pointer', 'Check in'), [[QrCode, t('QR statique ou dynamique', 'Static or dynamic QR'), t('Un mode par site, modifiable à tout moment.', 'One mode per location, changeable at any time.')], [ScanLine, t('Arrivée et départ', 'Check-in and check-out'), t('Sans doublon, même si le réseau coupe pendant l’envoi.', 'No duplicates, even if the network drops while sending.')], [Smartphone, t('Dans le navigateur', 'In the browser'), t('Rien à télécharger : le téléphone de l’employé suffit.', 'Nothing to download: the employee’s phone is enough.')]]],
    [t('Organiser', 'Organize'), [[Users, t('Personnel et invitations', 'Staff and invitations'), t('Création à l’unité ou import CSV et XLSX, puis code personnel.', 'Create one by one or import CSV and XLSX, then a personal code.')], [CalendarDays, t('Horaires', 'Schedules'), t('Par employé, service, catégorie ou entreprise, avec exceptions datées.', 'By employee, department, category or company, with dated exceptions.')], [ShieldCheck, t('Accès RH', 'HR access'), t('Chaque responsable ne voit que ce que vous autorisez.', 'Each manager sees only what you allow.')]]],
    [t('Comprendre', 'Understand'), [[TriangleAlert, t('Anomalies', 'Exceptions'), t('Retards, absences et départs oubliés au même endroit.', 'Lateness, absences and missed check-outs in one place.')], [Pencil, t('Corrections', 'Corrections'), t('L’employé demande, la RH décide, l’historique est conservé.', 'Employees ask, HR decides, history is kept.')], [ChartNoAxesCombined, t('Rapports', 'Reports'), t('Par période, site et employé, exportables en XLSX, PDF et CSV.', 'By period, location and employee, exportable to XLSX, PDF and CSV.')]]],
  ];
  return (
    <>
      <div className="page-hero"><Headline lines={[t('Du scan au rapport, sans papier.', 'From scan to report, without paper.')]} /></div>
      {groups.map(([title, items]) => (
        <section className="feature-group" key={title}><h2>{title}</h2><div>{items.map(([Icon, name, text], i) => <Reveal key={name} delay={i * 0.1} className="glow"><article><Icon aria-hidden="true" /><h3>{name}</h3><p>{text}</p></article></Reveal>)}</div></section>
      ))}
      <Closing />
    </>
  );
}

function Pricing() {
  const q = useData(publicApi, '/plans');
  const company = useSession('company');
  return (
    <>
      <div className="page-hero"><Headline lines={[t('Un prix selon la taille de votre équipe.', 'A price based on your team size.')]} /></div>
      <div className="public-body"><Async q={q}>{(plans) => <Plans plans={plans}>{(p, period) => <Link className="btn primary" to={company ? '/company/billing?period=' + period : `/signup?plan=${p.id}&period=${period}`}>{t('Choisir', 'Choose')} {p.name}</Link>}</Plans>}</Async></div>
    </>
  );
}

function Signup() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [google, setGoogle] = useState(null);
  async function submit(v) {
    const data = await publicApi.post(google ? '/auth/google' : '/auth/register', { ...v, ...(google && { credential: google }), locale: getLang(), timezone: localTimezone() });
    if (data.account.role === 'SUPER_ADMIN') { signIn('admin', data); return navigate('/admin/overview'); }
    signIn('company', data);
    toast(t('Compte créé', 'Account created'));
    navigate(params.get('plan') ? '/company/billing?period=' + (params.get('period') ?? 'month') : '/company/overview');
  }
  return (
    <Entry headline={t('Votre registre, prêt aujourd’hui.', 'Your register, ready today.')} steps={[t('Créer le compte', 'Create the account'), t('Ajouter un site et son QR', 'Add a location and its QR'), t('Inviter les employés', 'Invite employees'), t('Suivre les présences', 'Follow attendance')]}
      title={t('Créer votre compte', 'Create your account')} text={t('14 jours d’essai gratuit, sans paiement : jusqu’à 25 employés et 2 sites.', '14-day free trial, no payment: up to 25 employees and 2 locations.')}>
      {google ? (
        <Form key="google" submit={t('Créer le compte', 'Create account')} onSubmit={submit} onCancel={() => setGoogle(null)} fields={[
          { name: 'organization', label: t('Entreprise', 'Company'), required: true, maxLength: 150, autoComplete: 'organization', help: t('Votre nom et votre e-mail viennent de votre compte Google.', 'Your name and email come from your Google account.') },
        ]} />
      ) : <>
        <Form submit={t('Créer le compte', 'Create account')} onSubmit={submit} fields={[
          { name: 'organization', label: t('Entreprise', 'Company'), required: true, maxLength: 150, autoComplete: 'organization' },
          { name: 'name', label: t('Nom administrateur', 'Admin name'), required: true, maxLength: 120, autoComplete: 'name' },
          { name: 'email', label: t('Email professionnel', 'Work email'), type: 'email', required: true, autoComplete: 'email' },
          { name: 'password', label: t('Mot de passe', 'Password'), type: 'password', required: true, minLength: 12, maxLength: 128, autoComplete: 'new-password', help: t('12 caractères minimum.', 'At least 12 characters.') },
        ]} />
        <GoogleButton signup onCredential={setGoogle} />
      </>}
      <p className="muted signup-terms">{t('En créant un compte, vous acceptez les ', 'By creating an account, you accept the ')}<Link to="/terms">{t('conditions', 'terms')}</Link>{t(' et la ', ' and the ')}<Link to="/privacy">{t('politique de confidentialité', 'privacy policy')}</Link>.</p>
      <p className="muted">{t('Déjà inscrit ? ', 'Already registered? ')}<Link to="/login">{t('Se connecter', 'Sign in')}</Link></p>
    </Entry>
  );
}

function Contact() {
  const navigate = useNavigate();
  return (
    <>
      <div className="page-hero"><Headline lines={[t('Parlons de votre équipe.', 'Let’s talk about your team.')]} />
        <Reveal delay={0.5}><p className="lead">{t('Une question sur l’offre ou l’installation ? Écrivez-nous.', 'A question about plans or setup? Write to us.')}</p></Reveal></div>
      <div className="public-body narrow">
      <Reveal delay={0.3} amount={0} className="glow contact-card"><Card title={t('Votre demande', 'Your request')}>
        <Form submit={t('Envoyer le message', 'Send message')} onSubmit={async (v) => { await publicApi.post('/contact', v); toast(t('Message envoyé', 'Message sent')); navigate('/'); }} fields={[
          { name: 'name', label: t('Nom', 'Name'), required: true, maxLength: 100, autoComplete: 'name' },
          { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
          { name: 'message', label: 'Message', type: 'textarea', required: true, maxLength: 2000 },
        ]} />
      </Card></Reveal>
      <Reveal delay={0.45} amount={0}><Notice>{t('Déjà client ? Utilisez la page Support de votre espace pour suivre la réponse.', 'Already a customer? Use the Support page in your workspace to follow the reply.')}</Notice></Reveal>
      </div>
    </>
  );
}

const CompanyLogin = () => <Login space="company" />;
const legalPage = (key) => function LegalPage() { return <Doc doc={LEGAL[key]} tabs={LEGAL_TABS} toned />; };
const PAGES = { home: Home, features: Features, pricing: Pricing, signup: Signup, contact: Contact, login: CompanyLogin, legal: legalPage('legal'), privacy: legalPage('privacy'), terms: legalPage('terms'), cookies: legalPage('cookies') };

export default function Public() {
  const { page = 'home' } = useParams();
  const Page = PAGES[page];
  if (!Page) return <Navigate to="/" replace />;
  if (['login', 'signup'].includes(page)) return <Page />;
  const wide = ['home', 'features', 'pricing', 'legal', 'privacy', 'terms', 'cookies'].includes(page);
  return (
    <MotionPreference>
      <>
        <div className={wide ? 'public' : 'public public-body'} key={page}><Page /></div>
        <footer className="site-footer">
          <div><b className="logo"><Mark />Flow Connect</b><p>{t('Le pointage digital des équipes par QR Code.', 'Digital workforce attendance by QR code.')}</p></div>
          {[[t('Produit', 'Product'), MENUS.public.slice(0, 4).map(([k, f, e]) => [pathOf('public', k), [f, e]])], [t('Compte', 'Account'), MENUS.public.slice(4).map(([k, f, e]) => [pathOf('public', k), [f, e]])], [t('Légal', 'Legal'), LEGAL_TABS]].map(([title, links]) => (
            <nav key={title} aria-label={title}><h2>{title}</h2>{links.map(([to, label]) => <Link key={to} to={to}>{t(...label)}</Link>)}</nav>
          ))}
          <p className="site-footer-copy">© 2026 Flow Connect. {t('Tous droits réservés.', 'All rights reserved.')}</p>
        </footer>
      </>
    </MotionPreference>
  );
}
