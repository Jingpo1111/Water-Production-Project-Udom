import { useState } from 'react';
import {
  Bar, CartesianGrid, ComposedChart, LabelList, Line, ResponsiveContainer, XAxis, YAxis,
} from 'recharts';
import { ChartColumn, ClipboardList, CloudSun, Droplet, Factory, Moon, Plus, Printer, Sigma, Sun, Upload } from 'lucide-react';
import PageHeader, { DatePill } from '../components/PageHeader.jsx';
import { Card, StatCard } from '../components/Card.jsx';
import Modal from '../components/Modal.jsx';
import { Faucet, PieIcon } from '../components/icons.jsx';
import { SHIFTS, useData } from '../context/DataContext.jsx';
import { useIsMobile } from '../utils/useMedia.js';
import { downloadCsv, formatDateShort, lossRate, num, pct } from '../utils/format.js';

const LossLabel = ({ x, y, value }) => (
  <g>
    <rect x={x - 28} y={y + 10} width={56} height={22} rx={11} fill="#fff" stroke="#34c25a" />
    <text x={x} y={y + 25} textAnchor="middle" fontSize="12" fontWeight="600" fill="#2e7d3a">{Number(value).toFixed(2)}%</text>
  </g>
);

const ICONS = { sun: Sun, cloud: CloudSun, moon: Moon };
const ICON_COLOR = { sun: '#f5a623', cloud: '#5b9bd5', moon: '#1f6fe0' };

export default function Production() {
  const mobile = useIsMobile();
  const { date, shiftRows, totals, setShift } = useData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ shift: 'morning', raw: '', clean: '' });

  const rawN = Number(form.raw);
  const cleanN = Number(form.clean);
  const invalid = !(rawN > 0) || !(cleanN >= 0) || cleanN > rawN;

  const submit = (e) => {
    e.preventDefault();
    if (invalid) return;
    setShift(form.shift, rawN, cleanN);
    setOpen(false);
    setForm({ shift: 'morning', raw: '', clean: '' });
  };

  const exportCsv = () =>
    downloadCsv(`production-${date}.csv`, [
      ['វេន', 'ទឹកដើម (m³)', 'ទឹកស្អាត (m³)', 'បាត់បង់ (%)'],
      ...shiftRows.map((s) => [s.label, s.raw, s.clean, s.loss.toFixed(2)]),
      ['សរុប', totals.raw, totals.clean, totals.loss.toFixed(2)],
    ]);

  const chartData = shiftRows.map((s) => ({ name: s.label, raw: s.raw, clean: s.clean, loss: Number(s.loss.toFixed(2)) }));

  return (
    <>
      <PageHeader icon={Factory} title="ការផលិត និងប្រតិបត្តិការ" subtitle="កំណត់ត្រាផលិតកម្មតាមវេនការងារ">
        <DatePill />
        <button className="btn primary" onClick={() => setOpen(true)}><Plus size={18} /> បន្ថែមកំណត់ត្រា</button>
        <button className="btn" onClick={exportCsv}><Upload size={18} /> នាំចេញ Excel</button>
        <button className="btn" onClick={() => window.print()}><Printer size={18} /> បោះពុម្ព</button>
      </PageHeader>

      <div className="grid g3">
        <StatCard icon={Droplet} fill label="ទឹកស្អាតផលិតបានសរុប" value={num(totals.clean)} unit=" m³" />
        <StatCard icon={Faucet} art="pipe" label="ទឹកដើមបូមចូលសរុប" value={num(totals.raw)} unit=" m³" />
        <StatCard icon={PieIcon} art="none" label="អត្រាបាត់បង់ទឹក" value={pct(totals.loss)} />
      </div>

      <div className="grid g-table-chart">
        <Card title="កំណត់ត្រាផលិតកម្មតាមវេន" icon={ClipboardList}>
          <div className="table-scroll"><table className="table prod-table">
            <thead>
              <tr><th>វេន</th><th>ទឹកដើម (m³)</th><th>ទឹកស្អាត (m³)</th><th>បាត់បង់</th></tr>
            </thead>
            <tbody>
              {shiftRows.map((s) => {
                const Icon = ICONS[s.icon];
                return (
                  <tr key={s.key}>
                    <td className="shift-cell"><div><Icon size={24} color={ICON_COLOR[s.icon]} fill={s.icon === 'moon' ? ICON_COLOR.moon : s.icon === 'sun' ? '#ffd45c' : '#cfe6fb'} /> {s.label}</div></td>
                    <td>{num(s.raw)}</td>
                    <td>{num(s.clean)}</td>
                    <td><span className="badge green">{pct(s.loss)}</span></td>
                  </tr>
                );
              })}
              <tr className="total-row">
                <td className="shift-cell"><div><Sigma size={22} /> សរុប</div></td>
                <td>{num(totals.raw)}</td>
                <td>{num(totals.clean)}</td>
                <td><span className="badge blue">{pct(totals.loss)}</span></td>
              </tr>
            </tbody>
          </table></div>
        </Card>

        <Card title="ការផលិតទឹកតាមវេន" icon={ChartColumn}>
          <div className="chart-legend">
            <span><i className="sq" style={{ background: '#1565d8' }} />ទឹកដើម (m³)</span>
            <span><i className="sq" style={{ background: '#2fc4f0' }} />ទឹកស្អាត (m³)</span>
            <span><i className="ln" />បាត់បង់ (%)</span>
          </div>
          <div className="chart-box h340">
            <ResponsiveContainer>
              <ComposedChart data={chartData} margin={{ top: 24, right: mobile ? 0 : 6, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRaw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a73e8" /><stop offset="1" stopColor="#0b4fb3" /></linearGradient>
                  <linearGradient id="gClean" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4fd8ff" /><stop offset="1" stopColor="#14b3ee" /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e3eaf3" />
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#cdd7e4' }} tick={{ fontSize: 14 }} />
                <YAxis yAxisId="l" domain={[0, 1200]} ticks={[0, 200, 400, 600, 800, 1000, 1200]} tickLine={false} axisLine={false}
                  tick={{ fontSize: 12 }} tickFormatter={num} width={mobile ? 40 : 64}
                  label={mobile ? undefined : { value: 'បរិមាណទឹក (m³)', angle: -90, position: 'insideLeft', offset: 6, style: { fill: '#3a4a66', fontSize: 12, textAnchor: 'middle' } }} />
                <YAxis yAxisId="r" orientation="right" domain={[0, 6]} ticks={[0, 1, 2, 3, 4, 5, 6]} tickLine={false} axisLine={false}
                  tick={{ fontSize: 12, fill: '#2e9b4a' }} tickFormatter={(v) => `${v}%`} width={mobile ? 36 : 62}
                  label={mobile ? undefined : { value: 'អត្រាបាត់បង់', angle: 90, position: 'insideRight', offset: 6, style: { fill: '#2e9b4a', fontSize: 12, textAnchor: 'middle' } }} />
                <Bar yAxisId="l" dataKey="raw" fill="url(#gRaw)" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="raw" position="top" formatter={num} style={{ fontSize: 12, fontWeight: 700, fill: '#1f2d46' }} />
                </Bar>
                <Bar yAxisId="l" dataKey="clean" fill="url(#gClean)" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="clean" position="top" formatter={num} style={{ fontSize: 12, fontWeight: 700, fill: '#1f2d46' }} />
                </Bar>
                <Line yAxisId="r" dataKey="loss" stroke="#2e9b4a" strokeWidth={2.5} isAnimationActive={false}
                  dot={{ r: 5, fill: '#34c25a', stroke: '#fff', strokeWidth: 2 }}>
                  <LabelList dataKey="loss" content={LossLabel} />
                </Line>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <p className="print-only print-meta">កាលបរិច្ឆេទ: {formatDateShort(date)}</p>

      {open && (
        <Modal title="បន្ថែមកំណត់ត្រាផលិតកម្ម" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={submit}>
            <label>វេនការងារ *
              <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
                {SHIFTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
            <label>ទឹកដើមបូមចូល (m³) *
              <input type="number" min="1" step="any" placeholder="បញ្ចូលបរិមាណ" value={form.raw}
                onChange={(e) => setForm({ ...form, raw: e.target.value })} autoFocus />
            </label>
            <label>ទឹកស្អាតផលិតបាន (m³) *
              <input type="number" min="0" step="any" placeholder="បញ្ចូលបរិមាណ" value={form.clean}
                onChange={(e) => setForm({ ...form, clean: e.target.value })} />
            </label>
            {form.raw !== '' && form.clean !== '' && (
              <div className={`hint ${invalid ? 'bad' : ''}`}>
                {invalid ? 'ទឹកស្អាតត្រូវតែមិនលើសទឹកដើម' : `អត្រាបាត់បង់: ${pct(lossRate(rawN, cleanN))}`}
              </div>
            )}
            <p className="muted">កំណត់ត្រានេះនឹងជំនួសតម្លៃចាស់របស់វេនដែលបានជ្រើសរើស។</p>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setOpen(false)}>បោះបង់</button>
              <button type="submit" className="btn primary" disabled={invalid}>រក្សាទុក</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
