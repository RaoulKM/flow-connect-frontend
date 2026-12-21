import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ApiError, publicApi } from '../lib/api.js';
import { t } from '../lib/i18n.js';
import { signIn } from '../lib/session.js';
import { Form } from '../components/ui.jsx';
import { Entry } from '../components/light.jsx';
import { GoogleButton } from '../components/google.jsx';

/** Connexion unique : le rôle renvoyé par l'API décide de l'espace. */
export function Login({ space }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [otp, setOtp] = useState(false);
  const [google, setGoogle] = useState(null); // Jeton Google en attente du code de sécurité.

  const refused = t('Ce compte Google ne donne pas accès à cet espace. Les employés se connectent avec leur code personnel.', 'This Google account has no access to this space. Employees sign in with their personal code.');
  const enter = (data) => {
    const target = data.account.role === 'SUPER_ADMIN' ? 'admin' : 'company';
    signIn(target, data);
    if (target !== space || pathname === '/login') navigate(`/${target}/overview`);
  };
  async function viaGoogle(credential) {
    try { enter(await publicApi.post('/auth/google', { credential })); } catch (e) {
      if (e.code === 'UNAUTHENTICATED') throw new ApiError(401, 'LOGIN', refused);
      if (e.code !== 'MFA_REQUIRED') throw e;
      setOtp(true);
      setGoogle(credential);
    }
  }
  async function submit(v) {
    try {
      enter(await publicApi.post(google ? '/auth/google' : '/auth/login', google ? { credential: google, otp: v.otp } : v));
    } catch (e) {
      if (e.code === 'MFA_REQUIRED') {
        const first = !otp;
        setOtp(true);
        throw new ApiError(401, 'MFA', first
          ? t('Saisissez le code à 6 chiffres de votre application d’authentification.', 'Enter the 6-digit code from your authenticator app.')
          : t('Code incorrect ou expiré. Saisissez le code affiché actuellement.', 'Incorrect or expired code. Enter the code currently shown.'));
      }
      if (e.code === 'UNAUTHENTICATED') throw new ApiError(401, 'LOGIN', google ? refused : t('Email ou mot de passe incorrect.', 'Incorrect email or password.'));
      throw e;
    }
  }
  return (
    <Entry headline={space === 'admin' ? t('Toute la plateforme, d’un seul regard.', 'The whole platform at a glance.') : t('Toute la présence, sur un écran.', 'All attendance, on one screen.')}
      title={t('Connexion', 'Sign in')} text={space === 'admin' ? t('Accès super-admin.', 'Super-admin access.') : t('Accès administrateurs et ressources humaines.', 'Access for administrators and HR.')}>
      {google ? (
        <Form key="google" submit={t('Se connecter', 'Sign in')} onSubmit={submit} onCancel={() => { setGoogle(null); setOtp(false); }} fields={[
          { name: 'otp', label: t('Code de sécurité', 'Security code'), required: true, inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6, autoComplete: 'one-time-code', help: t('Code à 6 chiffres de votre application d’authentification.', '6-digit code from your authenticator app.') },
        ]} />
      ) : <>
        <Form submit={t('Se connecter', 'Sign in')} onSubmit={submit} fields={[
          { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'username' },
          { name: 'password', label: t('Mot de passe', 'Password'), type: 'password', required: true, autoComplete: 'current-password' },
          { name: 'otp', label: t('Code de sécurité', 'Security code'), required: true, inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6, autoComplete: 'one-time-code', when: () => otp },
        ]} />
        <GoogleButton onCredential={viaGoogle} />
      </>}
      {space !== 'admin' && (
        <p className="muted">
          {t('Vous êtes employé ? ', 'Are you an employee? ')}<Link to="/mobile/home">{t('Utilisez votre code personnel', 'Use your personal code')}</Link><br />
          {t('Pas encore de compte ? ', 'No account yet? ')}<Link to="/signup">{t('Créer un compte entreprise', 'Create a company account')}</Link>
        </p>
      )}
    </Entry>
  );
}
