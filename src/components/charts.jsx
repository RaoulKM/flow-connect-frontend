import { useId, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartColumn, ChartSpline } from 'lucide-react';
import { number } from '../lib/format.js';
import { t } from '../lib/i18n.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function Tip({ active, payload, unit }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return <div className="chart-tip shown static">{name}<b>{number(value, 1)}{unit}</b></div>;
}
/** sets: [{ label, data: [{ name, value }] }] — plusieurs jeux affichent un choix de période. */
export function Chart({ sets, unit = ' %', max, caption, summary, initial = 'line', headline }) {
  const fill = useId();
  const [at, setAt] = useState(0);
  const [type, setType] = useState(initial);
  const { data } = sets[Math.min(at, sets.length - 1)];
  const mean = data.reduce((a, d) => a + d.value, 0) / (data.length || 1);
  const Type = type === 'line' ? AreaChart : BarChart;
  return (
    <div className="analytics">
      <div className="chart-top">
        <div className="chart-value">{headline ?? number(mean, 1) + unit}<small>{summary ?? t('Moyenne sur la période', 'Period average')}</small></div>
        <div className="chart-controls">
          {sets.length > 1 && <div className="chart-segment" role="group" aria-label={t('Période du graphique', 'Chart period')}>{sets.map((s, i) => <button key={s.label} type="button" className={at === i ? 'selected' : ''} aria-pressed={at === i} onClick={() => setAt(i)}>{s.label}</button>)}</div>}
          <div className="chart-segment" role="group" aria-label={t('Type de graphique', 'Chart type')}>
            {[['bar', ChartColumn, t('Histogramme', 'Bar chart')], ['line', ChartSpline, t('Courbe', 'Line chart')]].map(([k, Icon, l]) => <button key={k} type="button" className={type === k ? 'selected' : ''} aria-pressed={type === k} aria-label={l} title={l} onClick={() => setType(k)}><Icon /></button>)}
          </div>
        </div>
      </div>
      <div className="chart-stage" role="img" aria-label={data.map((d) => `${d.name} : ${number(d.value, 1)}${unit}`).join(', ')}>
        <ResponsiveContainer width="100%" height={230}>
          <Type data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
            <defs><linearGradient id={fill} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--plot)" stopOpacity="var(--area)" /><stop offset="1" stopColor="var(--plot)" stopOpacity="0.02" /></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--gridline)" />
            <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: 'var(--border)' }} tick={{ fill: 'var(--muted)', fontSize: 12 }} interval="preserveStartEnd" />
            <YAxis width={44} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} domain={[0, max ?? 'auto']} ticks={max === 100 ? [0, 25, 50, 75, 100] : undefined} allowDecimals={false} />
            <Tooltip content={<Tip unit={unit} />} cursor={{ fill: 'var(--hover)', stroke: 'var(--border)' }} />
            {type === 'line'
              ? <Area type="monotone" dataKey="value" stroke="var(--plot)" strokeWidth={1.8} fill={`url(#${fill})`} fillOpacity={1} activeDot={{ r: 5, fill: 'var(--plot)', stroke: 'var(--surface)', strokeWidth: 2 }} isAnimationActive={!reduced} />
              : <Bar dataKey="value" fill="var(--plot)" radius={[5, 5, 0, 0]} maxBarSize={50} isAnimationActive={!reduced} />}
          </Type>
        </ResponsiveContainer>
      </div>
      {caption && <div className="chart-caption">{caption}</div>}
    </div>
  );
}

const SHADES = ['var(--plot)', 'var(--plot-2)', 'var(--plot-3)', 'var(--plot-4)'];
export function Donut({ items, center, caption }) {
  const [sel, setSel] = useState(null);
  const total = items.reduce((a, [, v]) => a + v, 0);
  const pick = items[sel];
  return (
    <div className="donut-wrap">
      <div className="donut-box">
        <PieChart width={190} height={190} accessibilityLayer={false}>
          <Pie data={total ? items.map(([name, value]) => ({ name, value })) : [{ name: '', value: 1 }]} dataKey="value" innerRadius={66} outerRadius={84} startAngle={90} endAngle={-270} stroke="var(--surface)" strokeWidth={total ? 2 : 0} isAnimationActive={!reduced} onClick={(_, i) => total && setSel(sel === i ? null : i)}>
            {total ? items.map(([name], i) => <Cell key={name} fill={SHADES[i]} opacity={sel === null || sel === i ? 1 : 0.35} />) : <Cell fill="var(--gridline)" />}
          </Pie>
        </PieChart>
        <div className="donut-label"><b>{pick ? number(pick[1]) : center}</b><span>{pick ? pick[0] : caption}</span></div>
      </div>
      <div className="donut-legend">
        {items.map(([name, value], i) => <button key={name} type="button" aria-pressed={sel === i} className={sel === i ? 'chosen' : ''} onClick={() => setSel(sel === i ? null : i)}><span className="legendname"><span className="legend-swatch" style={{ background: SHADES[i] }} />{name}</span><strong>{number(value)}</strong></button>)}
      </div>
    </div>
  );
}
