import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Check, KeyRound, Printer, QrCode } from 'lucide-react';
import { companyApi as api, download, refresh, useData } from '../../lib/api.js';
import { label, t } from '../../lib/i18n.js';
import { Async, Card, CopyCode, Grid, Head, Modal, Row, Skeleton, Status, toast, useModal } from '../../components/ui.jsx';
import { Confirm, saver, space } from './shared.jsx';
import { LogoSettings } from './account.jsx';

/** Image QR protégée par jeton. Un QR dynamique se recharge à chaque fenêtre de 30 s. */
function QrImage({ station, version, alt }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true, timer, url;
    async function load() {
      try {
        const blob = await api.blob(`/company/qr/stations/${station.id}/image`);
        if (!live) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob);
        setSrc(url);
        setError('');
      } catch (e) { if (live) setError(e.message); }
      if (live && station.mode === 'DYNAMIC') timer = setTimeout(load, 30_000 - (Date.now() % 30_000) + 500);
    }
    load();
    return () => { live = false; clearTimeout(timer); if (url) URL.revokeObjectURL(url); };
  }, [station.id, station.mode, version]);
  if (error) return <div className="empty" role="alert">{error}</div>;
  return src ? <img className="qr-img" src={src} alt={alt} /> : <Skeleton height={220} />;
}

export function Qr() {
  const sites = useData(api, '/company/sites', { all: true });
  const stations = useData(api, '/company/qr/stations', { all: true });
  const [picked, setPicked] = useState('');
  const [version, setVersion] = useState(0);
  const [modal, open] = useModal();

  const showToken = (title, token) => open((close) => (
    <Modal title={title} onClose={close}>
      <p className="notice">{t('Copiez ce jeton maintenant : il ne sera plus jamais affiché. Il sert à associer l’écran du terminal.', 'Copy this token now: it will never be shown again. It pairs the terminal screen.')}</p>
      <CopyCode label={t('Jeton du terminal', 'Terminal token')} value={token} />
      <div className="buttonrow form-actions"><button type="button" className="primary" onClick={close}>{t('J’ai copié le jeton', 'I have copied the token')}</button></div>
    </Modal>
  ));
  const renewToken = (station) => open((close) => (
    <Confirm title={t('Créer un nouveau jeton ?', 'Create a new token?')} action={t('Créer le jeton', 'Create token')} onClose={close} onConfirm={async () => showToken(t('Nouveau jeton', 'New token'), (await api.post(`/company/qr/stations/${station.id}/token`)).terminal_token)}>
      <p>{t('L’ancien jeton cessera de fonctionner : l’écran déjà associé devra être associé de nouveau.', 'The old token will stop working: a screen already paired must be paired again.')}</p>
    </Confirm>
  ));
  const activate = (site, station, mode) => {
    if (!station) return async () => {
      try {
        const r = await api.post('/company/qr/stations', { site_id: site.id, mode });
        refresh(api);
        showToken(t('QR activé', 'QR enabled'), r.terminal_token);
      } catch (e) { toast(e.message); }
    };
    return () => open((close) => (
      <Confirm title={t(`Passer en QR ${label(mode).toLowerCase()} ?`, `Switch to ${label(mode).toLowerCase()} QR?`)} action={t('Changer de mode', 'Switch mode')} onClose={close} onConfirm={saver(close, t('Mode QR modifié', 'QR mode changed'), async () => { await api.patch('/company/qr/stations/' + station.id, { mode }); setVersion((n) => n + 1); })}>
        <p>{t('Les affiches déjà imprimées pour ce site cesseront de fonctionner.', 'Posters already printed for this location will stop working.')}</p>
      </Confirm>
    ));
  };
  const toggle = (station) => open((close) => {
    const off = station.status === 'ACTIVE';
    return <Confirm title={off ? t('Désactiver ce QR ?', 'Disable this QR?') : t('Réactiver ce QR ?', 'Re-enable this QR?')} action={off ? t('Désactiver', 'Disable') : t('Réactiver', 'Re-enable')} onClose={close} onConfirm={saver(close, off ? t('QR désactivé', 'QR disabled') : t('QR réactivé', 'QR re-enabled'), async () => { await api.patch('/company/qr/stations/' + station.id, { status: off ? 'DISABLED' : 'ACTIVE' }); setVersion((n) => n + 1); })}>
      <p>{off ? t('Plus personne ne pourra pointer sur ce site.', 'No one will be able to check in at this location.') : t('Un nouveau code est créé : réimprimez l’affiche du site.', 'A new code is created: reprint the location’s poster.')}</p></Confirm>;
  });
  // Le PDF vient du backend. L'onglet s'ouvre dès le clic, sinon le navigateur le bloquerait.
  const poster = async (site, station) => {
    const tab = window.open('', '_blank');
    try {
      const pdf = await api.blob(`/company/qr/stations/${station.id}/poster`);
      if (tab) tab.location.href = URL.createObjectURL(pdf);
      else download(pdf, `affiche-${site.name}.pdf`);
    } catch (e) { tab?.close(); toast(e.message); }
  };

  return (
    <>
      <Head space={space()} title={t('Configuration QR', 'QR configuration')} text={t('Choisissez le mode adapté à chaque site.', 'Choose the right mode for each location.')} />
      <Async q={[sites, stations]}>{(allSites, list) => {
        const active = allSites.filter((s) => s.status === 'ACTIVE');
        if (!active.length) return <div className="card empty"><p>{t('Créez un site avant de configurer son QR.', 'Create a location before setting up its QR.')}</p><Link className="btn primary" to="/company/sites">{t('Créer un site', 'Create a location')}</Link></div>;
        const site = active.find((s) => s.id === picked) ?? active[0];
        const station = list.find((s) => s.site_id === site.id);
        const ModeCard = ({ mode, title, text, children }) => {
          const on = station?.mode === mode;
          return (
            <Card title={title} className={on ? 'selection' : ''} action={on && <Status value={station.status} />}>
              <p className="muted">{text}</p>
              {on && station.status === 'ACTIVE' ? <QrImage station={station} version={version} alt={`${title}, ${site.name}`} /> : <div className="qr-img qr-off" aria-hidden="true"><QrCode /></div>}
              <div className="buttonrow center">{on ? <><span className="pill solid"><Check />{t('Mode choisi', 'Selected')}</span>{station.status === 'ACTIVE' && children}</> : <button type="button" className="primary" onClick={activate(site, station, mode)}>{t('Activer', 'Enable')}</button>}</div>
            </Card>
          );
        };
        return (
          <>
            <div className="filters card"><label>Site<select value={site.id} onChange={(e) => setPicked(e.target.value)}>{active.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              {station && <button type="button" onClick={() => toggle(station)}>{station.status === 'ACTIVE' ? t('Désactiver le QR', 'Disable QR') : t('Réactiver le QR', 'Re-enable QR')}</button>}</div>
            <div className="section"><Grid cols="two">
              {ModeCard({ mode: 'STATIC', title: t('QR statique', 'Static QR'), text: t('Affiche A4 permanente. Coût matériel réduit.', 'Permanent A4 poster. Low hardware cost.'), children: station && <button type="button" onClick={() => poster(site, station)}><Printer />{t('Imprimer l’affiche', 'Print poster')}</button> })}
              {ModeCard({ mode: 'DYNAMIC', title: t('QR dynamique', 'Dynamic QR'), text: t('Code renouvelé toutes les 30 secondes sur écran.', 'Screen code refreshes every 30 seconds.'), children: <><Link className="btn" to="/terminal">{t('Ouvrir le terminal', 'Open terminal')}</Link><button type="button" onClick={() => renewToken(station)}><KeyRound />{t('Nouveau jeton', 'New token')}</button></> })}
            </Grid></div>
          </>
        );
      }}</Async>
      <div className="section"><Card title={t('Contrôles actifs', 'Active safeguards')}>
        {[t('Session de l’employé vérifiée', 'Employee session verified'), t('Site autorisé pour l’employé', 'Location allowed for the employee'), t('Doublons bloqués', 'Duplicate scans blocked')].map((x) => <Row key={x} label={x}><Check aria-label={t('Actif', 'Active')} role="img" /></Row>)}
      </Card></div>
      <LogoSettings onChange={() => setVersion((n) => n + 1)} />
      {modal}
    </>
  );
}
