import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useData } from '../lib/api.js';
import { t } from '../lib/i18n.js';
import { Async, Card, CopyCode, Form, toast } from './ui.jsx';

/** Double authentification (TOTP), pour les comptes entreprise, RH et super-admin. */
export function Mfa({ api }) {
  const q = useData(api, '/me');
  const [setup, setSetup] = useState(null);
  return (
    <Card title={t('Double authentification', 'Two-factor authentication')}><Async q={q} height={60}>{(me) => me.mfa_enabled ? <p className="muted">{t('Activée. Un code à 6 chiffres est demandé à chaque connexion.', 'Enabled. A 6-digit code is required at every sign-in.')}</p> : setup ? (
      <>
        <p>{t('Scannez ce code avec une application d’authentification, puis saisissez le code affiché.', 'Scan this code with an authenticator app, then enter the code shown.')}</p>
        <div className="mfa-qr"><QRCodeSVG value={setup.uri} size={180} marginSize={2} title={t('QR d’authentification', 'Authentication QR')} /></div>
        <CopyCode label={t('Ou saisissez cette clé', 'Or enter this key')} value={setup.secret} />
        <Form submit={t('Activer', 'Enable')} onCancel={() => setSetup(null)} onSubmit={async (v) => { await api.post('/auth/mfa/enable', v); setSetup(null); q.refetch(); toast(t('Double authentification activée', 'Two-factor authentication enabled')); }} fields={[{ name: 'otp', label: t('Code à 6 chiffres', '6-digit code'), required: true, inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6, autoComplete: 'one-time-code' }]} />
      </>
    ) : (
      <>
        <p className="muted">{t('Protégez votre compte avec un code temporaire en plus du mot de passe.', 'Protect your account with a temporary code in addition to your password.')}</p>
        <Form submit={t('Configurer', 'Set up')} onSubmit={async (v) => setSetup(await api.post('/auth/mfa/setup', v))} fields={[{ name: 'password', label: t('Confirmez votre mot de passe', 'Confirm your password'), type: 'password', required: true, autoComplete: 'current-password' }]} />
      </>
    )}</Async></Card>
  );
}
