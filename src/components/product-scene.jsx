import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, Clock, TriangleAlert, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { t } from '../lib/i18n.js';
import { MENUS } from '../lib/menus.js';
import { gsap, ScrollTrigger, useGSAP, useMotionOn } from './public-motion.jsx';
import { Mark } from './ui.jsx';

const HOURS = [7.8, 8.2, 6.9, 8.4, 7.2];
function Screen({ step }) {
  const days = t('L M M J V', 'M T W T F').split(' ');
  if (step === 0) return <><b>{t('Scanner le QR Code', 'Scan the QR code')}</b><div className="ps-qr"><QRCodeSVG value={location.origin} size={150} marginSize={1} /><i /></div><span>{t('Visez l’écran de l’entrée', 'Point at the entrance screen')}</span></>;
  if (step === 1) return <><CircleCheck className="ps-ok" /><b>{t('Arrivée enregistrée', 'Check-in recorded')}</b><strong>08:02</strong><span>{t('Siège, à l’heure', 'Head office, on time')}</span></>;
  return <><b>{t('Cette semaine', 'This week')}</b><strong>38 h 30</strong><div className="ps-bars">{HOURS.map((h, i) => <span key={i}><motion.i initial={{ scaleY: 0 }} animate={{ scaleY: h / 8.4 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />{days[i]}</span>)}</div><span>{t('5 jours présents, 0 absence', '5 days present, 0 absences')}</span></>;
}

/** Le téléphone tourne dans la lumière pendant que le texte défile ; son écran suit l'étape lue. */
export function PhoneScene() {
  const root = useRef();
  const on = useMotionOn();
  const [step, setStep] = useState(0);
  const steps = [
    [t('Un scan suffit.', 'One scan is enough.'), t('L’employé vise le code affiché à l’entrée. Rien à installer, son téléphone suffit.', 'The employee points at the code shown at the entrance. Nothing to install, their phone is enough.')],
    [t('L’arrivée s’inscrit aussitôt.', 'The check-in is recorded at once.'), t('L’heure, le site et le retard éventuel rejoignent le registre. Les doublons sont bloqués.', 'Time, location and any lateness join the register. Duplicates are blocked.')],
    [t('La semaine se lit d’un regard.', 'Read the week at a glance.'), t('Présences, retards et heures se calculent seuls, selon vos horaires.', 'Attendance, lateness and hours are calculated for you, based on your schedules.')],
  ];
  useGSAP(() => {
    gsap.utils.toArray('.scene-step').forEach((el, i) => ScrollTrigger.create({ trigger: el, start: innerWidth > 900 ? 'top 60%' : 'top 82%', end: innerWidth > 900 ? 'bottom 60%' : 'bottom 82%', onToggle: (s) => s.isActive && setStep(i) }));
    if (!on) return;
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 } })
      .fromTo('.ps-phone', { rotateY: -38, rotateX: 24, rotateZ: 8, y: 120, scale: 0.8 }, { rotateY: -16, rotateX: 8, rotateZ: 2, y: 0, scale: 1, duration: 1, ease: 'none' })
      .to('.ps-phone', { rotateY: 16, rotateX: 4, rotateZ: -2, duration: 1, ease: 'none' })
      .to('.ps-phone', { rotateY: -8, rotateX: 2, rotateZ: 0, duration: 1, ease: 'none' })
      .fromTo('.ps-beam', { opacity: 0.2, rotate: -14 }, { opacity: 1, rotate: 12, duration: 3, ease: 'none' }, 0);
  }, { scope: root, dependencies: [on], revertOnUpdate: true });
  return (
    <section className="scene" ref={root}>
      <div className="scene-visual" aria-hidden="true">
        <div className="ps-beam" />
        <div className="ps-float"><div className="ps-phone"><div className="ps-screen">
          <AnimatePresence mode="wait" initial={false}><motion.div key={step} className="ps-view" initial={on ? { opacity: 0, filter: 'blur(8px)' } : false} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, transition: { duration: on ? 0.15 : 0 } }} transition={{ duration: 0.4 }}><Screen step={step} /></motion.div></AnimatePresence>
        </div></div></div>
      </div>
      <div>{steps.map(([title, text], i) => <div className={'scene-step' + (i === step ? ' lit' : '')} key={title}><h2>{title}</h2><p>{text}</p></div>)}</div>
    </section>
  );
}

const CURVE = 'M0 150 C60 120 90 60 150 70 S250 150 320 120 S420 20 490 34 S600 120 660 96 S760 30 800 44';
/** Aperçu du tableau de bord en mode sombre ; données d'exemple. */
export function DashboardScene() {
  const root = useRef();
  const on = useMotionOn();
  useGSAP(() => {
    if (!on) return;
    gsap.fromTo('.dash', { rotateX: 34, scale: 0.88, y: 70 }, { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 92%', end: 'top 22%', scrub: 0.8 } });
  }, { scope: root, dependencies: [on], revertOnUpdate: true });
  const stats = [[Users, t('Effectif', 'Workforce'), 128], [CircleCheck, t('À l’heure', 'On time'), 112], [Clock, t('Retards', 'Late'), 9], [TriangleAlert, t('Absents', 'Absent'), 7]];
  const line = on ? { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true, amount: 0.5 }, transition: { duration: 1.8, ease: 'easeInOut' } } : {};
  return (
    <div className="dash-stage" ref={root} role="img" aria-label={t('Aperçu du tableau de bord, données d’exemple', 'Dashboard preview, sample data')}>
      <div className="dash">
        <div className="dash-side"><b><Mark />Flow Connect</b>{MENUS.company.slice(0, 9).map(([k, f, e, Icon]) => <span key={k}><Icon />{t(f, e)}</span>)}</div>
        <div className="dash-main">
          <div className="dash-stats">{stats.map(([Icon, l, v]) => <div key={l}><span>{l}<Icon /></span><strong>{v}</strong></div>)}</div>
          <div className="dash-chart"><b>{t('Évolution des présences', 'Attendance trends')}</b><small>{t('Données d’exemple', 'Sample data')}</small>
            <svg viewBox="0 0 800 200" preserveAspectRatio="none"><defs><linearGradient id="dash-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
              {[50, 100, 150].map((y) => <path key={y} d={`M0 ${y}H800`} stroke="#2b2b2b" vectorEffect="non-scaling-stroke" />)}
              <motion.path d={CURVE + ' V200 H0Z'} fill="url(#dash-fill)" {...(on && { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.5 }, transition: { duration: 1.2, delay: 0.9 } })} />
              <motion.path d={CURVE} fill="none" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" {...line} />
            </svg></div>
        </div>
      </div>
    </div>
  );
}
