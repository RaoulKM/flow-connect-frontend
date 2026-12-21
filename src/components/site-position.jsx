import { useEffect, useId, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, Search, X } from 'lucide-react';
import { getLang, t } from '../lib/i18n.js';
import { locate } from '../lib/position.js';

/** En dessous, un clic se tromperait de plusieurs centaines de mètres : il rapproche la carte au lieu de placer le repère. */
const PLACE_ZOOM = 15;
const icon = L.divIcon({ className: 'map-pin', iconSize: [34, 34], iconAnchor: [17, 32], html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>' });

/** Recherche de lieu, lancée par Entrée ou le bouton : le service gratuit d'OpenStreetMap interdit de chercher à chaque lettre. */
function PlaceSearch({ onPick }) {
  const [q, setQ] = useState('');
  const [state, setState] = useState({});
  const run = async () => {
    if (!q.trim() || state.busy) return;
    setState({ busy: true });
    try {
      const res = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q: q.trim(), format: 'jsonv2', limit: 5, 'accept-language': getLang() }), { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(res.status);
      const list = await res.json();
      setState(list.length ? { list } : { text: t('Aucun lieu trouvé. Essayez avec la ville ou un lieu connu à côté.', 'No place found. Try the city or a landmark nearby.') });
    } catch { setState({ text: t('Recherche indisponible. Réessayez dans un instant.', 'Search unavailable. Try again shortly.') }); }
  };
  return (
    <div className="place-search">
      {/* Déjà dans un formulaire : Entrée cherche au lieu d'enregistrer le site. */}
      <div className="place-field"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } }} placeholder={t('Rechercher un lieu ou une adresse', 'Search a place or address')} aria-label={t('Rechercher un lieu sur la carte', 'Search a place on the map')} enterKeyHint="search" maxLength={150} />
        <button type="button" className="iconbtn" onClick={run} disabled={state.busy} aria-busy={state.busy} aria-label={t('Rechercher', 'Search')}><Search /></button></div>
      {state.list && <ul>{state.list.map((p) => <li key={p.place_id}><button type="button" onClick={() => { onPick(p); setState({}); }}>{p.display_name}</button></li>)}</ul>}
      {state.text && <p className="muted" role="status">{state.text}</p>}
    </div>
  );
}

/** Zone de pointage d'un site : carte, coordonnées et rayon. Les champs vivent dans le formulaire parent. */
export default function SitePosition({ values, set, around }) {
  const id = useId();
  const box = useRef();
  const layers = useRef();
  const [state, setState] = useState({});
  const { latitude, longitude, radius_m: radius } = values;
  const placed = latitude !== '' && longitude !== '' && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  const point = placed ? [Number(latitude), Number(longitude)] : null;
  const place = ({ lat, lng }) => {
    set('latitude', lat.toFixed(6));
    set('longitude', L.Util.wrapNum(lng, [-180, 180], true).toFixed(6));
    setState({});
  };

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = L.map(box.current, { zoomAnimation: !still, fadeAnimation: !still, minZoom: 2 });
    map.attributionControl.setPrefix(false);
    map.setView(point ?? around ?? [6, 12], point ? 17 : around ? 12 : 3);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' })
      .on('tileerror', () => setState((s) => (s.text ? s : { text: t('Carte indisponible. Vérifiez votre connexion, ou saisissez les coordonnées.', 'Map unavailable. Check your connection, or type the coordinates.') })))
      .addTo(map);
    const marker = L.marker([0, 0], { icon, draggable: true, keyboard: false, alt: t('Position du site', 'Location position') }).on('dragend', () => place(marker.getLatLng()));
    const zone = L.circle([0, 0], { className: 'map-zone', interactive: false });
    map.on('click', (e) => (map.getZoom() < PLACE_ZOOM ? map.setView(e.latlng, Math.min(map.getZoom() + 4, PLACE_ZOOM)) : place(e.latlng)));
    layers.current = { map, marker, zone };
    // La fenêtre s'ouvre après la création de la carte : sa taille change.
    const size = new ResizeObserver(() => map.invalidateSize());
    size.observe(box.current);
    return () => { size.disconnect(); map.remove(); };
  }, []);

  useEffect(() => {
    const { map, marker, zone } = layers.current;
    if (!placed) { marker.remove(); zone.remove(); return; }
    marker.setLatLng(point).addTo(map);
    zone.setLatLng(point).setRadius(Number(radius) || 0).addTo(map);
    if (!map.getBounds().contains(point)) map.setView(point, Math.max(map.getZoom(), PLACE_ZOOM));
  }, [latitude, longitude, radius]);

  const here = async () => {
    setState({ busy: true });
    try {
      const p = await locate();
      const off = Math.round(p.accuracy);
      layers.current.map.setView([p.latitude, p.longitude], off > 100 ? 16 : 17);
      if (off > 100) return setState({ text: t(`Position approximative, à ${off} m près. Touchez l’endroit exact sur la carte.`, `Approximate position, within ${off} m. Tap the exact spot on the map.`) });
      place({ lat: p.latitude, lng: p.longitude });
    } catch { setState({ text: t('Position indisponible. Autorisez la localisation, ou cherchez le lieu sur la carte.', 'Position unavailable. Allow location access, or find the place on the map.') }); }
  };
  const go = (p) => {
    const [south, north, west, east] = p.boundingbox.map(Number);
    layers.current.map.fitBounds([[south, west], [north, east]], { maxZoom: 17 });
    setState({ text: t('Touchez l’endroit exact sur la carte pour placer le repère.', 'Tap the exact spot on the map to place the pin.') });
  };
  const clear = () => { set('latitude', ''); set('longitude', ''); setState({}); };
  const coord = (name, label, max) => (
    <label htmlFor={id + name}><span>{label}</span><input id={id + name} type="number" inputMode="decimal" step="any" min={-max} max={max} placeholder="0.000000" value={values[name]} onChange={(e) => set(name, e.target.value)} required={latitude !== '' || longitude !== ''} /></label>
  );
  return (
    <fieldset className="site-position">
      <legend>{t('Zone de pointage', 'Scan area')} <small className="muted">{t('(facultatif)', '(optional)')}</small></legend>
      <PlaceSearch onPick={go} />
      <div className="map-frame">
        <div ref={box} className="map" role="application" aria-label={t('Carte pour placer le site', 'Map to place the location')} />
        <button type="button" className="map-here" disabled={state.busy} onClick={here}><LocateFixed />{state.busy ? t('Recherche…', 'Searching…') : t('Ma position', 'My position')}</button>
      </div>
      <p className="muted" role="status">{state.text ?? (placed ? t('Déplacez le repère pour ajuster.', 'Drag the pin to adjust.') : t('Touchez la carte pour vous approcher, puis pour placer le repère.', 'Tap the map to zoom in, then to place the pin.'))}</p>
      <div className="coords">
        {coord('latitude', 'Latitude', 90)}
        {coord('longitude', 'Longitude', 180)}
        {(latitude !== '' || longitude !== '') && <button type="button" className="iconbtn" onClick={clear} aria-label={t('Retirer la position', 'Remove position')} title={t('Retirer la position', 'Remove position')}><X /></button>}
      </div>
      {placed && <label className="radius" htmlFor={id + 'r'}><span>{t('Rayon autorisé', 'Allowed radius')}</span><output>{radius} m</output>
        <input id={id + 'r'} type="range" min="50" max={Math.max(1000, radius)} step="10" value={radius} onChange={(e) => set('radius_m', Number(e.target.value))} /></label>}
    </fieldset>
  );
}
