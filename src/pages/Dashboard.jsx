import {
  Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, XAxis, YAxis,
} from 'recharts';
import {
  ChartColumn, Container, Droplet, Gauge, Layers, Thermometer, Waves, CircleCheck, FlaskConical, LayoutDashboard,
} from 'lucide-react';
import PageHeader, { DatePill } from '../components/PageHeader.jsx';
import { Card, StatCard } from '../components/Card.jsx';
import Tank from '../components/Tank.jsx';
import AlertBanner from '../components/AlertBanner.jsx';
import { useData } from '../context/DataContext.jsx';
import { num } from '../utils/format.js';
import { useIsMobile } from '../utils/useMedia.js';

const QUALITY = [
  { key: 'ph', label: 'pH', value: '7.2', unit: '', icon: FlaskConical },
  { key: 'tb', label: 'Turbidity', value: '0.8', unit: 'NTU', icon: Waves },
  { key: 'cl', label: 'Residual Chlorine', value: '0.5', unit: 'mg/L', icon: Droplet, cl: true },
  { key: 'tp', label: 'Temperature', value: '27', unit: '°C', icon: Thermometer },
  { key: 'tds', label: 'TDS', value: '185', unit: 'mg/L', icon: Layers },
  { key: 'fr', label: 'Flow Rate', value: '120', unit: 'm³/h', icon: Gauge },
];

export default function Dashboard() {
  const mobile = useIsMobile();
  const { totals, weekly, distribution } = useData();
  const { level, capacity } = distribution.tank;
  const percent = Math.round((level / capacity) * 100);

  return (
    <>
      <PageHeader icon={Gauge} boxed={false} title="ផ្ទាំងគ្រប់គ្រងទូទៅ"
        subtitle="ទិដ្ឋភាពទូទៅនៃប្រតិបត្តិការប្រចាំថ្ងៃនៃរោងចក្រផលិតទឹកស្អាត">
        <DatePill prefix="ថ្ងៃទី " />
      </PageHeader>

      <AlertBanner />

      <div className="grid g3">
        <StatCard icon={Droplet} fill label="ទឹកស្អាតផលិតបាន" value={num(totals.clean)} unit=" m³" />
        <StatCard icon={Waves} label="ទឹកដើមបូមចូល" value={num(totals.raw)} unit=" m³" />
        <StatCard icon={Layers} tone="green" label="អត្រាបាត់បង់" value={`${Math.round(totals.loss)}%`} />
      </div>

      <div className="grid g-chart-tank">
        <Card title="ការផលិតទឹក ៧ ថ្ងៃចុងក្រោយ" icon={ChartColumn}>
          <div className="axis-title">បរិមាណទឹក (m³)</div>
          <div className="chart-box h300">
            <ResponsiveContainer>
              <BarChart data={weekly} margin={{ top: 22, right: 8, left: 0, bottom: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke="#e3eaf3" />
                <XAxis dataKey="date" tickLine={false} axisLine={{ stroke: '#cdd7e4' }} tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 3000]} ticks={[0, 500, 1000, 1500, 2000, 2500, 3000]} tickLine={false} axisLine={false}
                  tick={{ fontSize: 12 }} tickFormatter={num} width={mobile ? 46 : 46} />
                <Legend verticalAlign="bottom" iconType="square" wrapperStyle={{ fontSize: 13, paddingTop: 8 }}
                  formatter={(v) => <span style={{ color: '#2b3b58' }}>{v}</span>} />
                <Bar name="ទឹកដើមបូមចូល (m³)" dataKey="raw" fill="#4fd3f5" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  {!mobile && <LabelList dataKey="raw" position="top" formatter={num} style={{ fontSize: 10.5, fontWeight: 600, fill: '#1f2d46' }} />}
                </Bar>
                <Bar name="ទឹកស្អាតផលិតបាន (m³)" dataKey="clean" fill="#1565d8" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  {!mobile && <LabelList dataKey="clean" position="top" formatter={num} style={{ fontSize: 10.5, fontWeight: 600, fill: '#1f2d46' }} />}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="អាងស្តុកទឹកស្អាត" icon={Container}>
          <div className="tank-panel">
            <Tank percent={percent} />
            <div className="tank-side">
              <div className="chip-lg">{num(level)} / {num(capacity)} m³</div>
              <div className="meter-label"><span>កម្រិតទឹក</span><b>{percent}%</b></div>
              <div className="bar"><span style={{ width: `${percent}%` }} /></div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="គុណភាពទឹកបច្ចុប្បន្ន" icon={Droplet}>
        <div className="grid g6">
          {QUALITY.map(({ key, label, value, unit, icon: Icon }) => (
            <div className="quality-tile" key={key}>
              <div className="q-top"><Icon size={22} /><span>{label}</span></div>
              <div className="q-val">{value}{unit && <small> {unit}</small>}</div>
              <div className="ok"><CircleCheck size={16} /> ក្នុងកម្រិតស្តង់ដារ</div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
