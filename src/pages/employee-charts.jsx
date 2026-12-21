import { Chart, Donut } from '../components/charts.jsx';
import { Card } from '../components/ui.jsx';
import { percent } from '../lib/data.js';
import { hours, pct } from '../lib/format.js';
import { t } from '../lib/i18n.js';

/** Séparé de employee.jsx : Recharts n'est téléchargé que sur l'écran Statistiques. */
export default function EmployeeCharts({ weeks, onTime, late }) {
  const total = weeks.reduce((a, w) => a + w.value, 0);
  return (
    <>
      <Card title={t('Heures par semaine', 'Hours per week')}>
        <Chart sets={[{ label: t('4 semaines', '4 weeks'), data: weeks }]} unit=" h" initial="bar" headline={hours(total * 60)} summary={t('Total sur 4 semaines', 'Total over 4 weeks')} />
      </Card>
      <Card title={t('Ponctualité du mois', 'Punctuality this month')}>
        <Donut items={[[t('À l’heure', 'On time'), onTime], [t('En retard', 'Late'), late]]} center={pct(percent(onTime, onTime + late))} caption={t('À l’heure', 'On time')} />
      </Card>
    </>
  );
}
