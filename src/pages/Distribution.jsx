import { CircleCheck, Container, Database, Droplet, Gauge, MapPin, Waves, CalendarDays } from 'lucide-react';
import PageHeader, { DatePill } from '../components/PageHeader.jsx';
import { Card } from '../components/Card.jsx';
import Tank from '../components/Tank.jsx';
import { useData } from '../context/DataContext.jsx';
import { num } from '../utils/format.js';

export default function Distribution() {
  const { distribution } = useData();
  const { level, capacity } = distribution.tank;
  const percent = Math.round((level / capacity) * 100);

  return (
    <>
      <PageHeader icon={Waves} boxed={false} title="ការចែកចាយ និងកម្រិតស្តុកទឹក" subtitle="តាមដានកម្រិតទឹកក្នុងអាងស្តុក">
        <DatePill prefix="ថ្ងៃនេះ : " />
        <span className="status-pill ok"><i /> ប្រព័ន្ធដំណើរការធម្មតា</span>
      </PageHeader>

      <Card className="tank-card">
        <div className="tank-card-grid">
          <div className="tank-art"><Tank percent={percent} large scenery /></div>
          <div className="tank-info">
            <h2><Container size={28} className="card-head-icon" /> អាងស្តុកទឹកស្អាត</h2>
            <div className="chip-lg wide">{num(level)} / {num(capacity)} m³</div>
            <div className="grid g3 mini">
              <div className="mini-card"><Droplet size={26} /><div><span>ទឹកក្នុងអាង</span><b>{num(level)} m³</b></div></div>
              <div className="mini-card"><Database size={26} /><div><span>ចំណុះអាង</span><b>{num(capacity)} m³</b></div></div>
              <div className="mini-card"><Gauge size={26} /><div><span>កម្រិតទឹក</span><b className="accent-cyan">{percent}%</b></div></div>
            </div>
          </div>
        </div>
      </Card>

      <Card title="សម្ពាធទឹកតាមតំបន់ចែកចាយ" icon={Gauge}>
        <ul className="zones">
          {distribution.zones.map((z) => {
            const p = Math.round((z.pressure / distribution.maxPressure) * 100);
            return (
              <li key={z.id}>
                <span className="zone-name"><MapPin size={22} /> តំបន់ {z.id}</span>
                <b className="zone-val">{z.pressure.toFixed(1)} bar</b>
                <div className="bar thick"><span style={{ width: `${p}%` }} /></div>
                <span className="zone-pct">{p}%</span>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
