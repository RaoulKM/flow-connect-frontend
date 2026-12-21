import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { t } from '../lib/i18n.js';

/** Anneau métallique du site, réutilisé dans les espaces. */
export const Ring = () => <div className="ring" aria-hidden="true"><div className="ring-in"><i className="ring-halo" /><i className="ring-ticks" /><i className="ring-metal" /><i className="ring-bead" /><div className="ring-qr"><QRCodeSVG value={location.origin} bgColor="transparent" fgColor="#fff" /></div></div><i className="horizon" /></div>;

/** Cadran : une avancée de 0 à 1 autour d'un contenu. */
export const Dial = ({ value, children, className = '' }) => <div className={'dial ' + className} style={{ '--p': Math.min(1, Math.max(0, value)) }}><i className="ring-ticks" aria-hidden="true" /><i className="dial-arc" aria-hidden="true" /><div className="dial-in">{children}</div></div>;

const date = () => new Date();
/** Heure lue à chaque seconde pile ; read peut n'en garder qu'une partie, l'écran ne se redessine que si elle change. */
export function useNow(read = date) {
  const [now, setNow] = useState(read);
  useEffect(() => {
    let id;
    // Recalé à chaque tour : un intervalle fixe dérive et finit par sauter une seconde.
    const tick = () => { setNow(read()); id = setTimeout(tick, 1000 - (Date.now() % 1000)); };
    tick();
    return () => clearTimeout(id);
  }, [read]);
  return now;
}

/** Écran d'entrée commun : la lumière d'un côté, le formulaire de l'autre. steps : étapes dans l'ordre. */
export function Entry({ headline, steps, title, text, children }) {
  return (
    <div className="entry">
      <div className="entry-light"><Ring /><div><p className="entry-headline">{headline}</p>{steps && <ol aria-label={t('Étapes', 'Steps')}>{steps.map((x) => <li key={x}>{x}</li>)}</ol>}</div></div>
      <div className="entry-form"><div><h1>{title}</h1>{text && <p className="muted">{text}</p>}{children}</div></div>
    </div>
  );
}
