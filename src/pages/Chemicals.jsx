import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import {
  ArrowLeftRight, ArrowRight, Box, CalendarDays, CircleCheck, CircleMinus, CirclePlus, Download, FileText,
  FlaskConical, Layers, List, Pencil, PieChart as PieIcon, TriangleAlert, Droplet, Timer, Send,
} from 'lucide-react';
import PageHeader, { DatePill } from '../components/PageHeader.jsx';
import { Card } from '../components/Card.jsx';
import Modal from '../components/Modal.jsx';
import { useData } from '../context/DataContext.jsx';
import { formatDateShort, num } from '../utils/format.js';

const ROW_ICON = { flask: FlaskConical, triangle: TriangleAlert, drop: Droplet };
const COLORS = ['#1565d8', '#1fa6f0', '#92e2fb', '#f5a623'];
const LOW = 0.10; // below 10% => near-empty
const WARN = 0.20; // below 20% => orange bar

const ERRORS = {
  invalid: 'សូមបញ្ចូលទិន្នន័យឲ្យបានត្រឹមត្រូវ',
  overflow: 'បរិមាណលើសពីចំណុះអតិបរមា',
  insufficient: 'ស្តុកមិនគ្រប់គ្រាន់',
};

function StockForm({ kind }) {
  const { chemicals, addMovement, date } = useData();
  const isIn = kind === 'in';
  const empty = { chemicalId: '', amount: '', date, purpose: '', note: '' };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); setOk(false); };
  const chem = chemicals.find((c) => c.id === Number(f.chemicalId));

  const submit = (e) => {
    e.preventDefault();
    if (!f.chemicalId || !f.date || !(Number(f.amount) > 0) || (!isIn && !f.purpose)) return setErr(ERRORS.invalid);
    const r = addMovement({
      type: kind, chemicalId: f.chemicalId, amount: f.amount, date: f.date,
      note: f.note, purpose: f.purpose,
    });
    if (!r.ok) return setErr(ERRORS[r.error]);
    setF({ ...empty, date: f.date });
    setOk(true);
  };

  return (
    <form className={`stock-form ${isIn ? 'in' : 'out'}`} onSubmit={submit}>
      <h3>{isIn ? <CirclePlus size={24} /> : <CircleMinus size={24} />} {isIn ? 'បន្ថែមស្តុក (Stock In)' : 'ដកប្រើប្រាស់ (Stock Out)'}</h3>
      <div className={`stock-fields ${isIn ? '' : 'five'}`}>
        <label><span>សារធាតុគីមី <i className="req">*</i></span>
          <select value={f.chemicalId} onChange={set('chemicalId')}>
            <option value="">ជ្រើសរើសសារធាតុគីមី</option>
            {chemicals.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label><span>បរិមាណ (kg) <i className="req">*</i></span>
          <input type="number" min="0" step="any" placeholder="បញ្ចូលបរិមាណ" value={f.amount} onChange={set('amount')} />
        </label>
        <label><span>កាលបរិច្ឆេទ <i className="req">*</i></span>
          <input type="date" value={f.date} onChange={set('date')} />
        </label>
        {!isIn && (
          <label><span>គោលបំណង <i className="req">*</i></span>
            <select value={f.purpose} onChange={set('purpose')}>
              <option value="">ជ្រើសរើសគោលបំណង</option>
              <option>ដំណើរការផលិតទឹក</option>
              <option>ការសម្អាត / ថែទាំ</option>
              <option>ការធ្វើតេស្ត</option>
              <option>ផ្សេងៗ</option>
            </select>
          </label>
        )}
        <label>កំណត់ចំណាំ
          <input type="text" placeholder={isIn ? 'ឧ. ទិញពីអ្នកផ្គត់ផ្គង់' : 'ឧ. ប្រើក្នុងដំណើរការ'} value={f.note} onChange={set('note')} />
        </label>
        <button type="submit" className="btn primary submit">
          {isIn ? <Download size={18} /> : <Send size={18} />} {isIn ? 'បន្ថែមស្តុក' : 'ដកប្រើប្រាស់'}
        </button>
      </div>
      {chem && <div className="hint">ស្តុកបច្ចុប្បន្ន: {num(chem.stock)} / {num(chem.capacity)} kg</div>}
      {err && <div className="hint bad">{err}</div>}
      {ok && <div className="hint good">បានរក្សាទុកជោគជ័យ</div>}
    </form>
  );
}

export default function Chemicals() {
  const { chemicals, movements, date } = useData();
  const [showAll, setShowAll] = useState(false);
  const byId = useMemo(() => Object.fromEntries(chemicals.map((c) => [c.id, c])), [chemicals]);

  const totalStock = chemicals.reduce((a, c) => a + c.stock, 0);
  const lowCount = chemicals.filter((c) => c.stock / c.capacity < LOW).length;
  const todayIn = movements.filter((m) => m.date === date && m.type === 'in').reduce((a, m) => a + m.amount, 0);
  const todayOut = movements.filter((m) => m.date === date && m.type === 'out').reduce((a, m) => a + m.amount, 0);
  const recent = movements.slice(0, 4);

  const MovementTable = ({ rows }) => (
    <table className="table compact">
      <thead><tr><th>កាលបរិច្ឆេទ</th><th>ប្រភេទ</th><th>សារធាតុគីមី</th><th>បរិមាណ (kg)</th><th>អ្នកកត់ត្រា</th></tr></thead>
      <tbody>
        {rows.map((m) => (
          <tr key={m.id}>
            <td>{formatDateShort(m.date)}</td>
            <td><span className={`badge ${m.type === 'in' ? 'green' : 'red'}`}>{m.type === 'in' ? 'ចូល' : 'ចេញ'}</span></td>
            <td>{byId[m.chemicalId].short}</td>
            <td className={m.type === 'in' ? 'pos' : 'neg'}>{m.type === 'in' ? '+' : '−'}{num(m.amount)}</td>
            <td>{m.user}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <>
      <PageHeader icon={FlaskConical} boxed={false} title="ស្តុកសារធាតុគីមី"
        subtitle="គ្រប់គ្រងបរិមាណស្តុក បន្ថែមស្តុក និងដកប្រើប្រាស់សារធាតុគីមី">
        <DatePill prefix="ថ្ងៃទី " />
      </PageHeader>

      <div className="grid g4">
        <div className="mini-stat"><Layers size={34} /><div><span>ប្រភេទសារធាតុគីមី</span><b>{chemicals.length} <small>ប្រភេទ</small></b></div></div>
        <div className="mini-stat"><Box size={34} /><div><span>ស្តុកសរុប</span><b>{num(totalStock)} <small>kg</small></b></div></div>
        <div className={`mini-stat ${lowCount ? 'warn' : 'green'}`}><TriangleAlert size={34} /><div><span>ស្តុកជិតអស់</span><b>{lowCount} <small>ប្រភេទ</small></b></div></div>
        <div className="mini-stat"><ArrowLeftRight size={34} />
          <div><span>ចលនាស្តុកថ្ងៃនេះ</span>
            <b className="flow"><em className="pos">+ {num(todayIn)} kg <small>(ចូល)</small></em> <em className="neg">− {num(todayOut)} kg <small>(ចេញ)</small></em></b>
          </div>
        </div>
      </div>

      <div className="grid g-stock">
        <Card title="បញ្ជីស្តុកសារធាតុគីមី" icon={List}>
          <div className="table-scroll">
            <table className="table stock-table">
              <thead>
                <tr><th>ល.រ</th><th>ឈ្មោះសារធាតុគីមី</th><th>ស្តុកនៅសល់ (kg)</th><th>ចំណុះអតិបរមា (kg)</th><th>កម្រិតស្តុក</th><th>ស្ថានភាព</th><th>សកម្មភាព</th></tr>
              </thead>
              <tbody>
                {chemicals.map((c, i) => {
                  const r = c.stock / c.capacity;
                  const Icon = ROW_ICON[c.icon];
                  const state = r < LOW ? ['red', 'ជិតអស់'] : ['green', 'មានស្តុក'];
                  return (
                    <tr key={c.id}>
                      <td>{i + 1}</td>
                      <td className="name-cell"><Icon size={22} className="accent" /> {c.name}</td>
                      <td><b>{num(c.stock)} kg</b></td>
                      <td>{num(c.capacity)} kg</td>
                      <td>
                        <div className="level">
                          <div className="bar small"><span className={r < WARN ? 'warn' : ''} style={{ width: `${Math.round(r * 100)}%` }} /></div>
                          <span>{Math.round(r * 100)}%</span>
                        </div>
                      </td>
                      <td><span className={`badge ${state[0]}`}><CircleCheck size={14} /> {state[1]}</span></td>
                      <td className="actions"><button className="icon-btn dark" aria-label="កែប្រែ"><Pencil size={18} /></button><button className="icon-btn dark" aria-label="ឯកសារ"><FileText size={18} /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="សមាមាត្រស្តុកតាមប្រភេទ" icon={PieIcon}>
          <div className="donut-wrap">
            <div className="donut">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={chemicals.map((c) => ({ name: c.chart, value: c.stock }))} dataKey="value" innerRadius="62%" outerRadius="95%"
                    stroke="#fff" strokeWidth={2} startAngle={90} endAngle={-270} isAnimationActive={false}>
                    {chemicals.map((c, i) => <Cell key={c.id} fill={COLORS[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><b>{num(totalStock)} kg</b><span>ស្តុកសរុប</span></div>
            </div>
            <ul className="legend">
              {chemicals.map((c, i) => (
                <li key={c.id}>
                  <i style={{ background: COLORS[i] }} />
                  <span>{c.chart}</span>
                  <b>{num(c.stock)} kg ({Math.round((c.stock / totalStock) * 100)}%)</b>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="grid g-stock">
        <div className="col">
          <StockForm kind="in" />
          <StockForm kind="out" />
        </div>
        <Card title="ប្រវត្តិចូល-ចេញស្តុកថ្មីៗ" icon={FileText}
          action={<button className="link" onClick={() => setShowAll(true)}>មើលទាំងអស់ <ArrowRight size={16} /></button>}>
          <div className="table-scroll"><MovementTable rows={recent} /></div>
        </Card>
      </div>

      {showAll && (
        <Modal title="ប្រវត្តិចូល-ចេញស្តុកទាំងអស់" onClose={() => setShowAll(false)}>
          <div className="table-scroll"><MovementTable rows={movements} /></div>
        </Modal>
      )}
    </>
  );
}
