import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Maximize } from 'lucide-react';
import { terminalApi } from '../lib/api.js';
import { t } from '../lib/i18n.js';
import { Form } from '../components/ui.jsx';
import { Dial, Entry } from '../components/light.jsx';

const KEY = 'fc.terminal';

function Pairing({ onToken }) {
  const navigate = useNavigate();
  async function submit({ token }) {
    const value = token.trim();
    await terminalApi.get('/terminal/current', value);
    localStorage.setItem(KEY, value);
    onToken(value);
  }
  return (
    <Entry headline={t('Un écran à l’entrée, un code vivant.', 'A screen at the entrance, a living code.')} title={t('Associer cet écran', 'Pair this screen')} text={t('Collez le jeton du terminal. Il s’affiche une seule fois, quand l’administrateur active le QR d’un site.', 'Paste the terminal token. It is shown once, when the administrator enables a location’s QR.')}>
      <Form submit={t('Associer l’écran', 'Pair screen')} onSubmit={submit} fields={[{ name: 'token', label: t('Jeton du terminal', 'Terminal token'), type: 'password', required: true, autoComplete: 'off' }]} />
      <button type="button" onClick={() => navigate('/company/qr')}>{t('Ouvrir la configuration QR', 'Open QR settings')}</button>
    </Entry>
  );
}

export default function Terminal() {
  const [token, setToken] = useState(() => localStorage.getItem(KEY));
  const [view, setView] = useState(null); // { src, mode, until }
  const [error, setError] = useState(null);
  const [left, setLeft] = useState(null);

  useEffect(() => {
    if (!token) return;
    let live = true, timer, url;
    async function load() {
      let wait = 5000;
      try {
        const info = await terminalApi.get('/terminal/current', token);
        const received = Date.now();
        const blob = await terminalApi.blob('/terminal/image', token);
        if (!live) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob);
        setView({ src: url, mode: info.mode, until: info.expires_in && received + info.expires_in * 1000 });
        setError(null);
        // Un QR statique est relu chaque minute pour suivre une désactivation ou un changement de mode.
        wait = info.expires_in ? Math.max(200, received + info.expires_in * 1000 + 150 - Date.now()) : 60_000;
      } catch (e) {
        if (!live) return;
        // Le jeton est gardé même en cas de 401 : l'API ne le redonne jamais, et le terminal peut être réactivé.
        setError(e);
        setView(null);
      }
      timer = setTimeout(load, wait);
    }
    load();
    return () => { live = false; clearTimeout(timer); if (url) URL.revokeObjectURL(url); };
  }, [token]);

  useEffect(() => {
    const tick = () => setLeft(view?.until ? Math.max(0, Math.ceil((view.until - Date.now()) / 1000)) : null);
    tick();
    const i = setInterval(tick, 250);
    return () => clearInterval(i);
  }, [view]);

  if (!token) return <Pairing onToken={setToken} />;
  const unpair = () => {
    if (!confirm(t('Dissocier cet écran ? Il faudra de nouveau le jeton du terminal.', 'Unpair this screen? The terminal token will be needed again.'))) return;
    localStorage.removeItem(KEY);
    setView(null);
    setToken(null);
  };
  return (
    <div className="terminal">
      <span className="tag">{view?.mode === 'DYNAMIC' ? t('QR dynamique', 'Dynamic QR') : t('Écran de pointage', 'Attendance screen')}</span>
      <h1>{t('Scannez pour pointer', 'Scan to check in or out')}</h1>
      <p className="muted">{t('Ouvrez l’application sur votre téléphone, puis visez ce code.', 'Open the app on your phone, then point it at this code.')}</p>
      <Dial className="dial-qr" value={left === null ? 1 : left / 30}>{view
        ? <img className="qr-img" src={view.src} alt={t('QR Code de pointage', 'Attendance QR code')} />
        : <div className="qr-img qr-wait" role={error ? 'alert' : 'status'}>{error ? <span>{error.status === 401 ? t('Terminal désactivé ou jeton invalide.', 'Terminal disabled or invalid token.') : error.message}<br />{t('Nouvel essai automatique…', 'Retrying automatically…')}</span> : t('Chargement du QR…', 'Loading QR…')}</div>}</Dial>
      {left !== null && <p className="muted"><b className="timer">{left} s</b> {t('avant le prochain code', 'until the next code')}</p>}
      <div className="buttonrow">
        {document.fullscreenEnabled && <button type="button" className="primary" onClick={(e) => e.currentTarget.closest('.terminal').requestFullscreen()}><Maximize />{t('Plein écran', 'Full screen')}</button>}
        <button type="button" onClick={unpair}>{t('Dissocier cet écran', 'Unpair this screen')}</button>
      </div>
    </div>
  );
}
