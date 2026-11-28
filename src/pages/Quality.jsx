import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CircleCheck, Droplet, FlaskConical, Gauge, Layers, MapPin, Thermometer, Waves, ChartLine } from 'lucide-react';
import PageHeader, { DatePill } from '../components/PageHeader.jsx';
import { Card } from '../components/Card.jsx';

const PARAMS = [
  { label: 'pH', value: 7.2, unit: '', range: '6.5 – 8.5', icon: FlaskConical },
  { label: 'Turbidity', value: 0.8, unit: 'NTU', range: '≤ 1.0', icon: Waves },
  { label: 'Residual Chlorine', value: 0.5, unit: 'mg/L', range: '0.2 – 1.0', icon: Droplet },
  { label: 'Temperature', value: 27, unit: '°C', range: '≤ 35', icon: Thermometer },
  { label: 'TDS', value: 185, unit: 'mg/L', range: '≤ 500', icon: Layers },
  { label: 'Flow Rate', value: 120, unit: 'm³/h', range: '100 – 150', icon: Gauge },
];

const TREND = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'].map((t, i) => ({
  t, ph: [7.1, 7.2, 7.3, 7.2, 7.1, 7.2, 7.2][i], turbidity: [0.9, 0.8, 0.7, 0.8, 0.9, 0.8, 0.8][i],
}));

const POINTS = [
  { name: 'ទឹកដើម (Raw Water)', ph: '7.5', ntu: '12.4', cl: '—' },
  { name: 'ក្រោយដំណើរការកករ', ph: '7.1', ntu: '2.3', cl: '—' },
  { name: 'ក្រោយតម្រង', ph: '7.2', ntu: '0.9', cl: '—' },
  { name: 'អាងស្តុកទឹកស្អាត', ph: '7.2', ntu: '0.8', cl: '0.5' },
];

export default function Quality() {
  return (
    <>
      <PageHeader icon={Droplet} boxed={false} title="គុណភាពទឹក" subtitle="តាមដានលក្ខណៈគុណភាពទឹកស្អាតបន្ទាប់ពីដំណើរការផលិត">
        <DatePill prefix="ថ្ងៃទី " />
        <span className="status-pill ok"><i /> ក្នុងកម្រិតស្តង់ដារទាំងអស់</span>
      </PageHeader>

      <div className="grid g3">
        {PARAMS.map(({ label, value, unit, range, icon: Icon }) => (
          <div className="quality-tile big" key={label}>
            <div className="q-top"><Icon size={24} /><span>{label}</span></div>
            <div className="q-val">{value}{unit && <small> {unit}</small>}</div>
            <div className="muted">ស្តង់ដារ: {range} {unit}</div>
            <div className="ok"><CircleCheck size={16} /> ក្នុងកម្រិតស្តង់ដារ</div>
          </div>
        ))}
      </div>

      <div className="grid g-table-chart">
        <Card title="និន្នាការ pH និង Turbidity (24 ម៉ោង)" icon={ChartLine}>
          <div className="chart-box h300">
            <ResponsiveContainer>
              <LineChart data={TREND} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e3eaf3" />
                <ReferenceArea y1={6.5} y2={8.5} fill="#34c25a" fillOpacity={0.07} />
                <XAxis dataKey="t" tickLine={false} axisLine={{ stroke: '#cdd7e4' }} tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 9]} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={30} />
                <Tooltip />
                <Line name="pH" isAnimationActive={false} dataKey="ph" stroke="#1565d8" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line isAnimationActive={false} name="Turbidity (NTU)" dataKey="turbidity" stroke="#2fc4f0" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="ចំណុចយកសំណាក" icon={MapPin}>
          <div className="table-scroll">
            <table className="table compact">
              <thead><tr><th>ចំណុច</th><th>pH</th><th>NTU</th><th>Cl₂</th></tr></thead>
              <tbody>
                {POINTS.map((p) => (
                  <tr key={p.name}><td>{p.name}</td><td>{p.ph}</td><td>{p.ntu}</td><td>{p.cl}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
