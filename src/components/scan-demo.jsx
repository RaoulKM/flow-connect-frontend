import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, ScanLine } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { time } from '../lib/format.js';
import { t } from '../lib/i18n.js';
import { useMotionOn } from './public-motion.jsx';
import { Avatar, Pill } from './ui.jsx';

const PEOPLE = ['Marie T.', 'Samuel N.', 'Nadia K.', 'Yann D.', 'Lina B.', 'Alex M.'];
const ago = (min) => new Date(Date.now() - min * 60_000);

/** Code de démonstration, réellement renouvelé toutes les 30 secondes. */
export function RotatingQr({ size = 190 }) {
  const on = useMotionOn();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const epoch = Math.floor(now / 30_000), left = 30 - Math.floor((now / 1000) % 30), R = 46;
  return (
    <div className="rotating" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={epoch} className="rotating-qr" initial={on ? { clipPath: 'inset(0% 0% 100% 0%)' } : false} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: 0, transition: { duration: on ? 0.2 : 0 } }} transition={{ duration: 0.8 }}><QRCodeSVG value={'pointage-demo-' + epoch} size={size} level="M" marginSize={1} /></motion.div>
      </AnimatePresence>
      <div className="countdown"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r={R} /><circle cx="50" cy="50" r={R} className="value" pathLength="30" strokeDasharray="30" strokeDashoffset={30 - left} /></svg><b>{left}</b></div>
    </div>
  );
}

export function ScanDemo() {
  const on = useMotionOn();
  const timer = useRef();
  const next = useRef(0);
  const [state, setState] = useState('idle');
  const [rows, setRows] = useState(() => [{ id: -1, name: 'Marie T.', kind: 'in', at: ago(6) }, { id: -2, name: 'Yann D.', kind: 'in', at: ago(11) }]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function scan() {
    setState('scan');
    timer.current = setTimeout(() => {
      const i = next.current++;
      const turn = Math.floor((i + 1) / PEOPLE.length);
      setRows((r) => [{ id: i, name: PEOPLE[(i + 1) % PEOPLE.length], kind: turn % 2 ? 'out' : 'in', at: new Date() }, ...r].slice(0, 5));
      setState('done');
      timer.current = setTimeout(() => setState('idle'), 1800);
    }, on ? 1100 : 0);
  }
  const last = rows[0];
  const kind = (k) => (k === 'in' ? t('Arrivée', 'Check-in') : t('Départ', 'Check-out'));
  return (
    <div className="demo">
      <div className={'demo-phone ' + state}>
        <div className="notch" aria-hidden="true" />
        <div className="demo-view" aria-hidden="true">
          <RotatingQr size={170} />
          {state === 'scan' && <motion.i className="beam" initial={{ top: '4%' }} animate={{ top: ['4%', '94%', '4%'] }} transition={{ duration: 1.1, ease: 'easeInOut' }} />}
          <AnimatePresence>{state === 'done' && <motion.div className="demo-ok" initial={on ? { clipPath: 'circle(0% at 50% 50%)' } : false} animate={{ clipPath: 'circle(75% at 50% 50%)' }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}><CircleCheck /><b>{last.name}</b><span>{kind(last.kind)} {time(last.at)}</span></motion.div>}</AnimatePresence>
        </div>
        <button type="button" className="primary wide" onClick={scan} disabled={state !== 'idle'}><ScanLine />{state === 'scan' ? t('Lecture…', 'Reading…') : t('Simuler un pointage', 'Simulate a scan')}</button>
      </div>
      <div className="demo-log">
        <div className="row"><h3>{t('Registre du jour', 'Today’s log')}</h3><Pill>{t('Exemple, noms fictifs', 'Example, fictitious names')}</Pill></div>
        <ul><AnimatePresence initial={false}>{rows.map((r) => (
          <motion.li key={r.id} layout={on} initial={on ? { opacity: 0, x: -40, backgroundColor: 'var(--strong)', color: 'var(--inverse)' } : false} animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(0,0,0,0)', color: 'var(--ink)' }} exit={{ opacity: 0 }} transition={{ duration: on ? 0.6 : 0 }}>
            <Avatar name={r.name} /><b>{r.name}</b><span>{kind(r.kind)}</span><time>{time(r.at)}</time>
          </motion.li>))}</AnimatePresence></ul>
        <p className="sr-only" role="status">{state === 'done' && `${last.name}, ${kind(last.kind)} ${time(last.at)}`}</p>
      </div>
    </div>
  );
}
