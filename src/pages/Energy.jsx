import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { ChartColumn, ChevronDown, FileText, Zap, CalendarDays } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { Card } from '../components/Card.jsx';
import PowerPlant from '../components/PowerPlant.jsx';
import { useData } from '../context/DataContext.jsx';
import { useIsMobile } from '../utils/useMedia.js';
import { KM_MONTHS, num, toKhmerDigits } from '../utils/format.js';

export default function Energy() {
  const mobile = useIsMobile();
  const { energy } = useData();
  const [sel, setSel] = useState(energy.length - 1);
  const cur = energy[sel];
  const label = (e) => `${KM_MONTHS[e.month]} ${toKhmerDigits(e.year)}`;

  const chartData = energy.map((e, i) => ({ name: KM_MONTHS[e.month], kwh: e.kwh, i }));
  const history = energy.slice(Math.max(0, sel - 3), sel + 1).reverse();

  return (
    <>
      <PageHeader icon={Zap} soft title="ថាមពលអគ្គិសនីប្រចាំខែ" subtitle="តាមដានបរិមាណថាមពលអគ្គិសនីដែលបានប្រើប្រាស់">
        <div className="pill-field select-wrap">
          <CalendarDays size={18} />
          <select value={sel} onChange={(e) => setSel(Number(e.target.value))} aria-label="ជ្រើសរើសខែ">
            {energy.map((e, i) => <option key={i} value={i}>ខែ{label(e)}</option>)}
          </select>
          <ChevronDown size={16} />
        </div>
      </PageHeader>

      <div className="grid g-energy">
        <div className="col">
          <Card className="energy-now">
            <h2 className="center">ថាមពលប្រើប្រាស់ខែបច្ចុប្បន្ន</h2>
            <div className="energy-value">
              <div className="stat-icon big"><Zap size={44} fill="#1d8ff0" /></div>
              <div>
                <div className="energy-num">{num(cur.kwh)} <small>kWh</small></div>
                <div className="muted">ខែ{label(cur)} · ទិន្នន័យគំរូ</div>
              </div>
            </div>
            <svg className="stat-wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 40 C40 10 80 60 120 32 S180 8 200 24 V60 H0Z" />
            </svg>
          </Card>
          <Card className="illu-card"><PowerPlant /></Card>
        </div>

        <div className="col">
          <Card title="ក្រាហ្វថាមពលប្រើប្រាស់ប្រចាំខែ" icon={ChartColumn}>
            <div className="axis-title">kWh</div>
            <div className="chart-box h300">
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 24, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e3eaf3" />
                  <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#cdd7e4' }} tick={{ fontSize: mobile ? 11 : 14 }} />
                  <YAxis domain={[0, 6000]} ticks={[0, 1000, 2000, 3000, 4000, 5000, 6000]} tickLine={false} axisLine={false}
                    tick={{ fontSize: 12 }} tickFormatter={num} width={mobile ? 46 : 46} />
                  <Bar dataKey="kwh" radius={[6, 6, 0, 0]} maxBarSize={86} isAnimationActive={false} onClick={(_, i) => setSel(i)} cursor="pointer">
                    {chartData.map((d) => (
                      <Cell key={d.i} fill={d.i === sel ? '#0f66d0' : '#43bdf4'} />
                    ))}
                    <LabelList dataKey="kwh" position="top" formatter={(v) => (mobile ? num(v) : `${num(v)} kWh`)}
                      style={{ fontSize: mobile ? 10 : 12, fontWeight: 600, fill: '#1f2d46' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="ប្រវត្តិការប្រើប្រាស់" icon={FileText}>
            <table className="table plain">
              <thead><tr><th>ខែ</th><th>ថាមពលប្រើប្រាស់</th></tr></thead>
              <tbody>
                {history.map((e, i) => (
                  <tr key={e.month} className={i === 0 ? 'hl' : ''}>
                    <td>{label(e)}</td>
                    <td><b className={i === 0 ? 'accent' : ''}>{num(e.kwh)} kWh</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    </>
  );
}
