import { useEffect, useRef, useState } from 'react';
import { getLang, t } from '../lib/i18n.js';

const CLIENT = import.meta.env.VITE_GOOGLE_CLIENT_ID;
let script;
const load = () => (script ??= new Promise((ok, ko) => {
  const s = Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client', async: true, onload: ok });
  s.onerror = () => { script = null; s.remove(); ko(); };
  document.head.append(s);
}));

/** Bouton officiel « Se connecter avec Google ». Rien n'apparaît sans VITE_GOOGLE_CLIENT_ID. onCredential reçoit le jeton à envoyer à l'API. */
export function GoogleButton({ signup = false, onCredential }) {
  const box = useRef();
  const handler = useRef(onCredential);
  handler.current = onCredential;
  const [error, setError] = useState('');
  useEffect(() => {
    if (!CLIENT) return;
    let live = true;
    load().then(() => {
      if (!live) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT, context: signup ? 'signup' : 'signin', use_fedcm_for_button: true,
        callback: async ({ credential }) => { setError(''); try { await handler.current(credential); } catch (e) { setError(e.message); } },
      });
      window.google.accounts.id.renderButton(box.current, {
        theme: document.body.dataset.theme === 'dark' ? 'filled_black' : 'outline', size: 'large', shape: 'pill', logo_alignment: 'center',
        text: signup ? 'signup_with' : 'signin_with', width: Math.min(400, box.current.offsetWidth), locale: getLang(),
      });
    }).catch(() => live && setError(t('Google ne répond pas. Vérifiez votre connexion, ou utilisez votre e-mail.', 'Google is not responding. Check your connection, or use your email.')));
    return () => { live = false; };
  }, [signup]);
  if (!CLIENT) return null;
  return (
    <div className="google">
      <p className="or"><span>{t('ou', 'or')}</span></p>
      <div ref={box} className="google-btn" />
      {error && <p className="google-error" role="alert">{error}</p>}
    </div>
  );
}
