import { useMemo, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  CalendarCheck, ChevronLeft, ChevronRight, Download, Droplet, Eraser, Gauge, Percent, RotateCcw, Waves,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Card, StatCard } from '../components/Card.jsx';
import { useData } from '../context/DataContext.jsx';
import { ALL_METERS, DAYS, HIGH_LOSS, MASTERS, MONTH_LABEL, ZONES, dayList } from '../data/meters.js';
import { previousReading } from '../utils/meterCalc.js';
import { useIsMobile } from '../utils/useMedia.js';
import { downloadMeterWorkbook } from '../utils/exportMeters.js';
import { num } from '../utils/format.js';

const STATUS = {
  nodata: ['មិនទាន់មានទិន្នន័យ (ទទេ)', 'muted'],
  nomaster: ['ខ្វះអំណាននាឡិកាមេ', 'warn'],
  nozone: ['ខ្វះអំណាននាឡិកាតំបន់', 'warn'],
  over: ['លើសនាឡិកាតំបន់ (ផ្ទៀងផ្ទាត់អំណាន)', 'blue'],
  high: ['បាត់បង់ខ្ពស់ (>20%)', 'red'],
  ok: ['ធម្មតា', 'green'],
  zoneBigger: ['តំបន់ធំជាងមេ (ពិនិត្យថ្ងៃទី១)', 'blue'],
  nrw: ['ទឹកបាត់បង់ (NRW)', 'red'],
  overMaster: ['លើសនាឡិកាមេ', 'blue'],
};
const NOTES = {
  wait: 'រង់ចាំអំណាន — នឹងបូកបង្គរនៅថ្ងៃបន្ទាប់',
  cumulative: 'ទិន្នន័យបូកបង្គរ (រួមបញ្ចូលថ្ងៃមុនដែលទទេ)',
};

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fmt = (v) => (isNum(v) ? num(v) : '');
const pctText = (v) => (isNum(v) ? `${(v * 100).toFixed(2)}%` : '');

const StatusBadge = ({ status }) => {
  const [text, tone] = STATUS[status];
  return <span className={`mbadge ${tone}`}>{text}</span>;
};

const GROUPS = [
  { id: 'all', label: 'ទាំងអស់' },
  ...ZONES.map((z) => ({ id: z.id, label: z.name })),
  { id: 'master', label: 'នាឡិកាទឹកមេ' },
];

/** Meters + master meters that belong to the chosen group. */
const groupBlocks = (group) => {
  const zones = ZONES.filter((z) => group === 'all' || group === z.id).map((z) => ({ id: z.id, name: z.name, meters: z.meters }));
  const master = group === 'all' || group === 'master' ? [{ id: 'master', name: 'នាឡិកាទឹកមេ (ស្ថានីយ៍)', meters: MASTERS, master: true }] : [];
  return [...zones, ...master];
};

/** One yellow cell: the typed meter reading. */
function ReadingInput({ id, day, value, prev, onChange, label, compact = false }) {
  const bad = isNum(value) && isNum(prev) && value < prev;
  return (
    <input
      className={`reading${bad ? ' bad' : ''}${compact ? ' compact' : ''}`}
      type="number" inputMode="numeric" min="0" step="1"
      value={value ?? ''} placeholder="—"
      aria-label={label} aria-invalid={bad || undefined}
      title={bad ? `តិចជាងអំណានមុន (${num(prev)})` : undefined}
      onChange={(e) => onChange(day, id, e.target.value)}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Tab 1 — enter the readings of one day                               */
/* ------------------------------------------------------------------ */
function DailyEntry() {
  const { meters, setMeterReading } = useData();
  const { calc, readings } = meters;
  const [day, setDay] = useState(() => Math.min(DAYS, calc.lastDay + 1 || 1));
  const [group, setGroup] = useState('all');
  const blocks = groupBlocks(group);
  const hasData = (d) => Object.keys(readings[d] || {}).length > 0;
  const model = { starts: meters.starts, readings };

  return (
    <>
      <Card className="entry-bar">
        <div className="entry-controls">
          <div className="day-step">
            <button type="button" className="icon-btn dark" aria-label="ថ្ងៃមុន" disabled={day <= 1} onClick={() => setDay(day - 1)}><ChevronLeft size={22} /></button>
            <label>
              <span>ថ្ងៃទី</span>
              <select value={day} onChange={(e) => setDay(Number(e.target.value))}>
                {dayList.map((d) => (
                  <option key={d} value={d}>ថ្ងៃទី {d}{hasData(d) ? ' ✓' : ''}</option>
                ))}
              </select>
            </label>
            <button type="button" className="icon-btn dark" aria-label="ថ្ងៃបន្ទាប់" disabled={day >= DAYS} onClick={() => setDay(day + 1)}><ChevronRight size={22} /></button>
          </div>
          <label>
            <span>តំបន់</span>
            <select value={group} onChange={(e) => setGroup(e.target.value)}>
              {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </label>
          <div className="entry-day-total">
            <span>សរុបតំបន់ថ្ងៃទី {day}</span>
            <b>{isNum(calc.dayTotal[day]) ? num(calc.dayTotal[day]) : '—'} <small>m³</small></b>
          </div>
        </div>
        <p className="hint">
          <i className="yellow-dot" /> ក្រឡាលឿង = អំណាននាឡិកាសរុប (បូកបង្គរ)។ ប្រសិនបើថ្ងៃណាមួយមិនបានថតអំណាន សូមទុកក្រឡាឱ្យទទេ (កុំវាយលេខ 0)
          — ថ្ងៃបន្ទាប់ដែលមានអំណាននឹងគណនាបូកបង្គរដោយស្វ័យប្រវត្តិ។
        </p>
      </Card>

      <div className="entry-blocks">
        {blocks.map((b) => {
          const zoneSum = b.master ? calc.masterTotal[day] : calc.zoneUse[b.id]?.[day];
          return (
            <Card key={b.id} className={`entry-block${b.master ? ' master' : ''}`}>
              <div className="entry-block-head">
                <h2><Droplet size={20} className="card-head-icon" /> {b.name}</h2>
                <span className="chip-sum">សរុប: <b>{isNum(zoneSum) ? num(zoneSum) : '—'}</b> m³</span>
              </div>
              <div className="entry-fields">
                {b.meters.map((m) => {
                  const value = readings[day]?.[m.id];
                  const prev = previousReading(model, m.id, day);
                  const use = b.master ? calc.mUse[m.id]?.[day] : calc.use[m.id]?.[day];
                  const bad = isNum(value) && isNum(prev.value) && value < prev.value;
                  const sub = m.net ? ALL_METERS.find((x) => x.id === m.net) : null;
                  return (
                    <label key={m.id} className="entry-field">
                      <span className="entry-name">{m.name}{sub && <small> (ដក {sub.name})</small>}</span>
                      <ReadingInput id={m.id} day={day} value={value} prev={prev.value} onChange={setMeterReading} label={`${b.name} ${m.name} ថ្ងៃទី ${day}`} />
                      <span className="entry-meta">
                        <em>មុន: {isNum(prev.value) ? num(prev.value) : '—'}</em>
                        {bad
                          ? <strong className="neg">តិចជាងអំណានមុន</strong>
                          : isNum(use)
                            ? <strong className="pos">ប្រើ {num(use)} m³</strong>
                            : calc.missingSub[`${m.id}:${day}`] ? <strong className="neg">ខ្វះ {sub?.name}</strong> : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Tab 2 — the whole month as a table                                   */
/* ------------------------------------------------------------------ */
const VIEWS = [
  { id: 'readings', label: 'អំណាននាឡិកា (បញ្ចូល)' },
  { id: 'use', label: 'បរិមាណប្រើប្រាស់ប្រចាំថ្ងៃ (m³)' },
  { id: 'zones', label: 'សង្ខេបតាមតំបន់' },
];

function MonthGrid() {
  const { meters, setMeterReading } = useData();
  const { calc, readings, starts } = meters;
  const [view, setView] = useState('readings');
  const [group, setGroup] = useState('all');
  const model = { starts, readings };

  const blocks = view === 'zones' ? [] : groupBlocks(group);
  const cols = blocks.flatMap((b) => b.meters.map((m) => ({ ...m, block: b })));
  const showTotal = view === 'use' && group === 'all';

  return (
    <Card>
      <div className="grid-controls">
        <label><span>ទិដ្ឋភាព</span>
          <select value={view} onChange={(e) => setView(e.target.value)}>
            {VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </label>
        <label><span>តំបន់</span>
          <select value={group} onChange={(e) => setGroup(e.target.value)} disabled={view === 'zones'}>
            {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </label>
        {view === 'readings' && <p className="hint inline"><i className="yellow-dot" /> វាយអំណាននាឡិកាក្នុងក្រឡាលឿង</p>}
      </div>

      <div className="table-scroll meter-scroll">
        {view === 'zones' ? (
          <table className="table mtable">
            <thead>
              <tr><th className="sticky-col">ថ្ងៃទី</th>{ZONES.map((z) => <th key={z.id}>{z.name}</th>)}<th>សរុបគណនា</th></tr>
            </thead>
            <tbody>
              {dayList.map((d) => (
                <tr key={d}>
                  <td className="sticky-col day-cell">{d}</td>
                  {ZONES.map((z) => <td key={z.id}>{fmt(calc.zoneUse[z.id][d])}</td>)}
                  <td className="sum-cell">{fmt(calc.dayTotal[d])}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="sticky-col">សរុបរួម</td>
                {ZONES.map((z) => <td key={z.id}>{num(calc.zoneMonth[z.id])}</td>)}
                <td>{num(calc.monthTotal)}</td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <table className="table mtable">
            <thead>
              <tr>
                <th rowSpan={2} className="sticky-col">ថ្ងៃទី</th>
                {blocks.map((b) => <th key={b.id} colSpan={b.meters.length} className="zone-th">{b.name}</th>)}
                {showTotal && <th rowSpan={2}>សរុបប្រចាំថ្ងៃ (m³)</th>}
              </tr>
              <tr>{cols.map((c) => <th key={c.id} className="sub-th">{c.name}</th>)}</tr>
            </thead>
            <tbody>
              {view === 'readings' && (
                <tr className="start-row">
                  <td className="sticky-col">ដើមគ្រា</td>
                  {cols.map((c) => <td key={c.id}>{fmt(starts[c.id])}</td>)}
                </tr>
              )}
              {dayList.map((d) => (
                <tr key={d}>
                  <td className="sticky-col day-cell">{d}</td>
                  {cols.map((c) => {
                    if (view === 'readings') {
                      return (
                        <td key={c.id} className="y-cell">
                          <ReadingInput compact id={c.id} day={d} value={readings[d]?.[c.id]} prev={previousReading(model, c.id, d).value}
                            onChange={setMeterReading} label={`${c.name} ថ្ងៃទី ${d}`} />
                        </td>
                      );
                    }
                    const v = c.block.master ? calc.mUse[c.id]?.[d] : calc.use[c.id]?.[d];
                    return <td key={c.id} className={c.net ? 'net-cell' : undefined}>{fmt(v)}</td>;
                  })}
                  {showTotal && <td className="sum-cell">{fmt(calc.dayTotal[d])}</td>}
                </tr>
              ))}
            </tbody>
            {view === 'use' && (
              <tfoot>
                <tr>
                  <td className="sticky-col">សរុបប្រចាំខែ</td>
                  {cols.map((c) => <td key={c.id}>{num(c.block.master ? calc.masterMonth[c.id] : calc.meterMonth[c.id])}</td>)}
                  {showTotal && <td>{num(calc.monthTotal)}</td>}
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Tab 3 — master meters vs zone meters, water loss (NRW)               */
/* ------------------------------------------------------------------ */
function LossAnalysis() {
  const mobile = useIsMobile();
  const { meters } = useData();
  const { nrw, totalsAll, totals2 } = meters.calc;
  const chartData = useMemo(() => dayList.map((d) => ({
    name: String(d),
    master: nrw[d].B,
    zone: nrw[d].C,
    rate: isNum(nrw[d].rate) && d > 1 ? Number((nrw[d].rate * 100).toFixed(2)) : null,
  })), [nrw]);

  return (
    <>
      <div className="grid g2">
        <Card title="ប្រៀបធៀបនាឡិកាមេ និងតំបន់ ថ្ងៃទី ២–៣០ (m³)" icon={Waves}>
          <div className="chart-legend">
            <span><i className="sq" style={{ background: '#1565d8' }} />នាឡិកាទឹកមេ</span>
            <span><i className="sq" style={{ background: '#2fc4f0' }} />នាឡិកាតាមតំបន់</span>
          </div>
          <div className="chart-box h300">
            <ResponsiveContainer>
              <BarChart data={chartData.slice(1)} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e3eaf3" />
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#cdd7e4' }} tick={{ fontSize: 11 }} interval={mobile ? 4 : 0} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={num} width={mobile ? 42 : 56} />
                <Tooltip formatter={(v) => `${num(v)} m³`} labelFormatter={(l) => `ថ្ងៃទី ${l}`} />
                <Bar dataKey="master" name="នាឡិកាទឹកមេ" fill="#1565d8" radius={[3, 3, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="zone" name="នាឡិកាតាមតំបន់" fill="#2fc4f0" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="និន្នាការអត្រាទឹកបាត់បង់ (%) ប្រចាំថ្ងៃ" icon={Percent}>
          <div className="chart-legend">
            <span><i className="ln" />អត្រាបាត់បង់</span>
            <span><i className="sq" style={{ background: '#d64545' }} />កម្រិតព្រមាន {HIGH_LOSS * 100}%</span>
          </div>
          <div className="chart-box h300">
            <ResponsiveContainer>
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e3eaf3" />
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#cdd7e4' }} tick={{ fontSize: 11 }} interval={mobile ? 4 : 0} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}%`} width={mobile ? 42 : 52} />
                <Tooltip formatter={(v) => `${v}%`} labelFormatter={(l) => `ថ្ងៃទី ${l}`} />
                <ReferenceLine y={HIGH_LOSS * 100} stroke="#d64545" strokeDasharray="5 4" />
                <Line dataKey="rate" name="អត្រាបាត់បង់" stroke="#2e9b4a" strokeWidth={2.5} connectNulls
                  dot={{ r: 3.5, fill: '#34c25a', stroke: '#fff', strokeWidth: 1.5 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="តារាងប្រៀបធៀបនាឡិកាទឹកមេ និងការគណនាទឹកបាត់បង់ (NRW)" icon={Gauge}>
        <div className="table-scroll">
          <table className="table nrw-table">
            <thead>
              <tr>
                <th>ថ្ងៃទី</th><th>នាឡិកាទឹកមេសរុបទាំង ៣ (m³)</th><th>នាឡិកាតាមតំបន់សរុប (m³)</th>
                <th>ទឹកបាត់បង់ជាក់ស្តែង (m³)</th><th>អត្រាបាត់បង់ (%)</th><th>ស្ថានភាព / ការវិភាគ</th><th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              {dayList.map((d) => {
                const r = nrw[d];
                return (
                  <tr key={d}>
                    <td className="day-cell">ថ្ងៃទី {d}</td>
                    <td>{fmt(r.B)}</td><td>{fmt(r.C)}</td>
                    <td className={isNum(r.loss) ? (r.loss < 0 ? 'neg' : '') : ''}>{fmt(r.loss)}</td>
                    <td className={isNum(r.rate) && r.rate > HIGH_LOSS ? 'neg' : ''}>{pctText(r.rate)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="note-cell">{d === 1 ? 'ថ្ងៃទី១ (អាចមានតួលេខបូកបង្គរពីដើមគ្រា)' : NOTES[r.note] || ''}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td>សរុបរួម ៣០ ថ្ងៃ</td><td>{num(totalsAll.B)}</td><td>{num(totalsAll.C)}</td>
                <td>{num(totalsAll.loss)}</td><td>{pctText(totalsAll.rate)}</td>
                <td><StatusBadge status={totalsAll.status} /></td><td className="note-cell">សរុបទឹកចេញពីនាឡិកាមេទាំង ៣ ធៀបនឹង តំបន់ទាំងអស់</td>
              </tr>
              <tr className="sub-total">
                <td>សរុប (ថ្ងៃទី ២ - ៣០)</td><td>{num(totals2.B)}</td><td>{num(totals2.C)}</td>
                <td>{num(totals2.loss)}</td><td>{pctText(totals2.rate)}</td>
                <td><StatusBadge status={totals2.status} /></td><td className="note-cell">ប្រៀបធៀបសុក្រឹត ដកថ្ងៃទី ១ ដែលមានតួលេខបូកបង្គរ</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ */
const TABS = [
  { id: 'entry', label: 'បញ្ចូលអំណានប្រចាំថ្ងៃ' },
  { id: 'grid', label: 'តារាងប្រចាំខែ' },
  { id: 'loss', label: 'វិភាគទឹកបាត់បង់' },
];

export default function Meters() {
  const { meters, resetMeterReadings, clearMeterReadings, notify } = useData();
  const { calc, readings } = meters;
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'entry';
  const setTab = (id) => setParams(id === 'entry' ? {} : { tab: id }, { replace: true });
  const daysWithData = Object.keys(readings).length;

  const exportXlsx = async () => {
    try {
      await downloadMeterWorkbook(readings);
      notify('បាននាំចេញឯកសារ Excel (ទ្រង់ទ្រាយដើម)', 'ok');
    } catch {
      notify('នាំចេញមិនបានសម្រេច សូមព្យាយាមម្តងទៀត', 'danger');
    }
  };

  const t2 = calc.totals2;
  return (
    <>
      <PageHeader icon={Gauge} boxed={false} title="តាមដាននាឡិកាតាមតំបន់" subtitle={`នាឡិកាមេ និងនាឡិកាតាមតំបន់ ប្រចាំខែ ${MONTH_LABEL}`}>
        <button type="button" className="btn" onClick={exportXlsx}><Download size={18} /> នាំចេញ Excel</button>
        <button type="button" className="btn" onClick={() => { clearMeterReadings(); notify('បានសម្អាតអំណានទាំងអស់', 'warn'); }}><Eraser size={18} /> សម្អាត</button>
        <button type="button" className="btn" onClick={() => { resetMeterReadings(); notify('បានស្តារទិន្នន័យពីឯកសារ Excel', 'ok'); }}><RotateCcw size={18} /> ស្តារទិន្នន័យដើម</button>
      </PageHeader>

      <div className="grid g4 meters-stats">
        <StatCard icon={Droplet} label="ទឹកប្រើតាមតំបន់ (សរុប)" value={num(calc.monthTotal)} unit=" m³" />
        <StatCard icon={Waves} label="ទឹកចេញនាឡិកាមេ (សរុប)" value={num(calc.masterMonthTotal)} unit=" m³" />
        <StatCard icon={Percent} tone={t2.status === 'nrw' && t2.rate > HIGH_LOSS ? 'red' : 'green'} label="អត្រាទឹកបាត់បង់ (ថ្ងៃទី ២–៣០)" value={pctText(t2.rate)}>
          <span className="muted">{num(t2.loss)} m³</span>
        </StatCard>
        <StatCard icon={CalendarCheck} label="ថ្ងៃដែលបានបញ្ចូលអំណាន" value={`${daysWithData}/${DAYS}`} unit=" ថ្ងៃ" />
      </div>

      <div className="seg" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'entry' && <DailyEntry />}
      {tab === 'grid' && <MonthGrid />}
      {tab === 'loss' && <LossAnalysis />}
    </>
  );
}
