import { useState } from 'react';
import { Check, MapPin, Minus, Users } from 'lucide-react';
import { parseJson } from '../lib/data.js';
import { day, number, price } from '../lib/format.js';
import { t } from '../lib/i18n.js';
import { Card, Pill, Row } from './ui.jsx';

const Has = ({ ok }) => (ok ? <Check role="img" aria-label={t('Inclus', 'Included')} /> : <Minus role="img" aria-label={t('Non inclus', 'Not included')} />);

/** Même règle que BillingService : sans prix annuel, douze fois le mois. */
export const basePrice = (p, period) => (period === 'year' ? Math.min(12 * p.price_minor, p.price_year_minor ?? Infinity) : p.price_minor);
const less = (full, part) => Math.round((1 - part / full) * 100);

export function Plans({ plans, current, children }) {
  const [period, setPeriod] = useState(() => (new URLSearchParams(location.search).get('period') === 'year' ? 'year' : 'month'));
  const year = period === 'year';
  const paid = plans.filter((p) => p.price_minor > 0);
  const best = Math.max(0, ...paid.map((p) => less(12 * p.price_minor, basePrice(p, 'year'))));
  if (!plans.length) return <div className="empty">{t('Aucune offre n’est publiée pour le moment. Contactez-nous pour un devis.', 'No plan is published yet. Contact us for a quote.')}</div>;
  return (
    <>
    {paid.length > 0 && <div className="periodbar"><button type="button" role="switch" aria-checked={year} aria-label={t('Paiement annuel', 'Yearly payment')} className="period" onClick={() => setPeriod(year ? 'month' : 'year')}><span>{t('Mensuel', 'Monthly')}</span><span>{t('Annuel', 'Yearly')}</span></button>{best > 0 && <span className="muted">{t(`Jusqu’à ${best} % d’économie à l’année`, `Save up to ${best}% yearly`)}</span>}</div>}
    <div className="plans">
      {[...plans].sort((a, b) => a.price_minor - b.price_minor).map((p) => {
        const f = parseJson(p.features, {}) ?? {};
        const promo = p.promos?.[period];
        const regular = year ? 12 * p.price_minor : p.price_minor;
        const base = basePrice(p, period);
        const final = base - (promo ? Math.floor((base * promo.percent) / 100) : 0);
        const show = (price_minor) => price({ ...p, price_minor });
        const badge = p.id === current ? <Pill solid>{t('Offre actuelle', 'Current plan')}</Pill> : !p.active && <Pill>{t('Masquée', 'Hidden')}</Pill>;
        return (
          <Card key={p.id} title={p.name} className={'plan' + (p.id === current ? ' selection' : '')} action={badge}>
            {/* La ligne du prix barré existe toujours, vide au besoin : les prix des offres restent alignés. */}
            <div className="plan-price">
              {final < regular ? <div className="was"><s><span className="sr-only">{t('Prix normal : ', 'Regular price: ')}</span>{show(regular)}</s><Pill solid>-{less(regular, final)}&nbsp;%</Pill></div> : <div className="was" aria-hidden="true" />}
              <div className="price">{show(final)}{regular > 0 && <small> {promo ? (year ? t('pour un an', 'for one year') : t('pour un mois', 'for one month')) : year ? t('/ an', '/ year') : t('/ mois', '/ month')}</small>}</div>
              {year && final > 0 && <p className="promo-note">{t(`Soit ${show(Math.round(final / 12))} par mois`, `That is ${show(Math.round(final / 12))} per month`)}</p>}
            </div>
            {promo && <p className="plan-code">{t('Code ', 'Code ')}<b>{promo.code}</b> (-{promo.percent}&nbsp;%){promo.ends_at && t(`, jusqu’au ${day(promo.ends_at, { day: 'numeric', month: 'long' })}`, `, until ${day(promo.ends_at, { day: 'numeric', month: 'long' })}`)}</p>}
            <ul className="plan-limits">
              <li><Users aria-hidden="true" />{t(`Jusqu’à ${number(p.max_members)} membres`, `Up to ${number(p.max_members)} members`)}</li>
              <li><MapPin aria-hidden="true" />{p.max_sites > 1 ? t(`Jusqu’à ${number(p.max_sites)} sites`, `Up to ${number(p.max_sites)} locations`) : t('1 site', '1 location')}</li>
            </ul>
            <Row label={t('QR statique', 'Static QR')}><Has ok /></Row>
            <Row label={t('QR dynamique', 'Dynamic QR')}><Has ok={!!p.dynamic} /></Row>
            <Row label={t('Export des rapports', 'Report exports')}><Has ok={f.exports !== false} /></Row>
            <Row label={t('Import du personnel', 'Staff import')}><Has ok={f.imports !== false} /></Row>
            <div className="buttonrow">{children(p, period)}</div>
          </Card>
        );
      })}
    </div>
    </>
  );
}
