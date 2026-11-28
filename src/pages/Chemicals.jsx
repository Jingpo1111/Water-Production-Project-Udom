import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import {
  ArrowLeftRight, ArrowRight, Box, CircleCheck, CircleMinus, CirclePlus, Download, FileText, FlaskConical,
  Layers, List, OctagonAlert, Pencil, PieChart as PieIcon, Plus, Save, Send, TriangleAlert, Droplet,
} from 'lucide-react';
import PageHeader, { DatePill } from '../components/PageHeader.jsx';
import { Card } from '../components/Card.jsx';
import Modal from '../components/Modal.jsx';
import AlertBanner from '../components/AlertBanner.jsx';
import { stockState, useData } from '../context/DataContext.jsx';
import { formatDateShort, num } from '../utils/format.js';

const ROW_ICON = { flask: FlaskConical, triangle: TriangleAlert, drop: Droplet };
const COLORS = ['#1565d8', '#1fa6f0', '#92e2fb', '#f5a623', '#8e6bd8', '#e2577d', '#2eb78a', '#7f8da3'];
const STATE_UI = {
  ok: { cls: 'green', label: 'មានស្តុក' },
  low: { cls: 'orange', label: 'ជិតអស់' },
  out: { cls: 'red', label: 'អស់ស្តុក' },
};

const errorText = (r) =>
  ({
    invalid: 'សូមបញ្ចូលទិន្នន័យឲ្យបានត្រឹមត្រូវ',
    overflow: `បរិមាណលើសពីចំណុះអតិបរមា (អាចបន្ថែមបានត្រឹម ${num(r.available ?? 0)} kg)`,
    insufficient: `ស្តុកមិនគ្រប់គ្រាន់ (នៅសល់ ${num(r.available ?? 0)} kg)`,
    empty: 'អស់ស្តុកហើយ មិនអាចដកប្រើបានទេ — សូមបន្ថែមស្តុកជាមុន',
  })[r.error];

function StatusBadge({ chem }) {
  const st = stockState(chem);
  const Icon = st === 'ok' ? CircleCheck : st === 'low' ? TriangleAlert : OctagonAlert;
  return (
    <span className={`badge ${STATE_UI[st].cls}`}>
      <Icon size={14} /> {STATE_UI[st].label}
    </span>
  );
}

/** Stock In / Stock Out form. With `fixedId` it is locked to one chemical. */
function StockForm({ kind, fixedId, stack = false, onDone }) {
  const { chemicals, addMovement, date, notify } = useData();
  const isIn = kind === 'in';
  const empty = { chemicalId: fixedId ? String(fixedId) : '', amount: '', date, purpose: '', note: '' };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); setOk(false); };
  const chem = chemicals.find((c) => c.id === Number(f.chemicalId));
  const isEmpty = !isIn && chem && chem.stock <= 0;

  const submit = (e) => {
    e.preventDefault();
    if (!f.chemicalId || !f.date || !(Number(f.amount) > 0) || (!isIn && !f.purpose)) return setErr(errorText({ error: 'invalid' }));
    const r = addMovement({
      type: kind, chemicalId: f.chemicalId, amount: f.amount, date: f.date, note: f.note, purpose: f.purpose,
    });
    if (!r.ok) return setErr(errorText(r));
    setF({ ...empty, date: f.date });
    if (onDone) {
      notify(isIn ? 'បានបន្ថែមស្តុកជោគជ័យ' : 'បានដកប្រើប្រាស់ជោគជ័យ', 'ok');
      onDone();
      return;
    }
    setOk(true);
  };

  return (
    <form className={`stock-form ${isIn ? 'in' : 'out'}`} onSubmit={submit}>
      <h3>{isIn ? <CirclePlus size={24} /> : <CircleMinus size={24} />} {isIn ? 'បន្ថែមស្តុក (Stock In)' : 'ដកប្រើប្រាស់ (Stock Out)'}</h3>
      <div className={`stock-fields ${isIn ? '' : 'five'} ${stack ? 'stack' : ''}`}>
        {!fixedId && (
          <label><span>សារធាតុគីមី <i className="req">*</i></span>
            <select value={f.chemicalId} onChange={set('chemicalId')}>
              <option value="">ជ្រើសរើសសារធាតុគីមី</option>
              {chemicals.map((c) => (
                <option key={c.id} value={c.id} disabled={!isIn && c.stock <= 0}>
                  {c.name}{c.stock <= 0 ? ' — អស់ស្តុក' : ` — ${num(c.stock)} kg`}
                </option>
              ))}
            </select>
          </label>
        )}
        <label><span>បរិមាណ (kg) <i className="req">*</i></span>
          <input type="number" min="0" step="any" placeholder="បញ្ចូលបរិមាណ" value={f.amount} onChange={set('amount')} disabled={isEmpty} />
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
        <button type="submit" className="btn primary submit" disabled={isEmpty}>
          {isIn ? <Download size={18} /> : <Send size={18} />} {isIn ? 'បន្ថែមស្តុក' : 'ដកប្រើប្រាស់'}
        </button>
      </div>
      {chem && (
        <div className={`hint ${stockState(chem) === 'out' ? 'bad' : stockState(chem) === 'low' ? 'warn' : ''}`}>
          ស្តុកបច្ចុប្បន្ន: {num(chem.stock)} / {num(chem.capacity)} kg
          {stockState(chem) === 'out' && ' — អស់ស្តុក'}
          {stockState(chem) === 'low' && ' — ជិតអស់'}
        </div>
      )}
      {err && <div className="hint bad">{err}</div>}
      {ok && <div className="hint good">បានរក្សាទុកជោគជ័យ</div>}
    </form>
  );
}

function MovementTable({ rows, byId }) {
  return (
    <table className="table compact">
      <thead><tr><th>កាលបរិច្ឆេទ</th><th>ប្រភេទ</th><th>សារធាតុគីមី</th><th>បរិមាណ (kg)</th><th>អ្នកកត់ត្រា</th></tr></thead>
      <tbody>
        {rows.map((m) => (
          <tr key={m.id}>
            <td>{formatDateShort(m.date)}</td>
            <td><span className={`badge ${m.type === 'in' ? 'green' : 'red'}`}>{m.type === 'in' ? 'ចូល' : 'ចេញ'}</span></td>
            <td>{byId[m.chemicalId]?.short}</td>
            <td className={m.type === 'in' ? 'pos' : 'neg'}>{m.type === 'in' ? '+' : '−'}{num(m.amount)}</td>
            <td>{m.user}</td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan="5" className="muted">មិនទាន់មានប្រវត្តិ</td></tr>}
      </tbody>
    </table>
  );
}

/** Manage one chemical: stock in, use, alert level and its own history. */
function ManageModal({ id, onClose }) {
  const { chemicals, movements, updateChemical, notify } = useData();
  const chem = chemicals.find((c) => c.id === id);
  const [min, setMin] = useState(String(chem?.minStock ?? ''));
  const byId = useMemo(() => Object.fromEntries(chemicals.map((c) => [c.id, c])), [chemicals]);
  if (!chem) return null;
  const st = stockState(chem);
  const pctv = Math.round((chem.stock / chem.capacity) * 100);

  const saveMin = () => {
    const v = Number(min);
    if (!(v >= 0) || v >= chem.capacity) return notify('កម្រិតជូនដំណឹងត្រូវតូចជាងចំណុះអតិបរមា', 'warn');
    updateChemical(chem.id, { minStock: v });
    notify(`បានរក្សាទុកកម្រិតជូនដំណឹង ${num(v)} kg`, 'ok');
  };

  return (
    <Modal title={chem.name} onClose={onClose} wide>
      <div className={`manage-summary ${st}`}>
        <div>
          <span className="muted">ស្តុកនៅសល់</span>
          <b>{num(chem.stock)} <small>/ {num(chem.capacity)} kg</small></b>
        </div>
        <StatusBadge chem={chem} />
        <div className="bar thick"><span className={st === 'ok' ? '' : st === 'low' ? 'warn' : 'danger'} style={{ width: `${pctv}%` }} /></div>
      </div>
      {st !== 'ok' && (
        <div className={`inline-alert ${st}`}>
          {st === 'out' ? <OctagonAlert size={18} /> : <TriangleAlert size={18} />}
          {st === 'out' ? 'អស់ស្តុកហើយ — សូមបន្ថែមស្តុកជាបន្ទាន់' : 'ស្តុកជិតអស់ — សូមរៀបចំបន្ថែមស្តុក'}
        </div>
      )}
      <div className="min-row">
        <label>កម្រិតជូនដំណឹង (kg)
          <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} />
        </label>
        <button className="btn" onClick={saveMin}><Save size={16} /> រក្សាទុក</button>
      </div>
      <div className="manage-forms">
        <StockForm kind="in" fixedId={chem.id} stack />
        <StockForm kind="out" fixedId={chem.id} stack />
      </div>
      <h4 className="sub-title">ប្រវត្តិ</h4>
      <div className="table-scroll">
        <MovementTable rows={movements.filter((m) => m.chemicalId === chem.id).slice(0, 6)} byId={byId} />
      </div>
    </Modal>
  );
}

function AddChemicalModal({ onClose, onCreated }) {
  const { addChemical } = useData();
  const [f, setF] = useState({ name: '', capacity: '', stock: '', minStock: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const cap = Number(f.capacity);
  const invalid =
    !f.name.trim() || !(cap > 0) || Number(f.stock) < 0 || Number(f.stock) > cap || Number(f.minStock) < 0 || Number(f.minStock) >= cap;
  const submit = (e) => {
    e.preventDefault();
    if (invalid) return;
    const id = addChemical(f);
    onCreated(id);
  };
  return (
    <Modal title="បន្ថែមសារធាតុគីមីថ្មី" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label><span>ឈ្មោះសារធាតុគីមី <i className="req">*</i></span>
          <input value={f.name} onChange={set('name')} placeholder="ឧ. សូដ្យូមអ៊ីប៉ូក្លរីត" autoFocus />
        </label>
        <label><span>ចំណុះអតិបរមា (kg) <i className="req">*</i></span>
          <input type="number" min="1" value={f.capacity} onChange={set('capacity')} />
        </label>
        <label>ស្តុកដំបូង (kg)
          <input type="number" min="0" value={f.stock} onChange={set('stock')} />
        </label>
        <label>កម្រិតជូនដំណឹងពេលជិតអស់ (kg)
          <input type="number" min="0" value={f.minStock} onChange={set('minStock')} />
        </label>
        {invalid && f.name && <div className="hint bad">ស្តុក និងកម្រិតជូនដំណឹងត្រូវមិនលើសចំណុះអតិបរមា</div>}
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>បោះបង់</button>
          <button type="submit" className="btn primary" disabled={invalid}>បន្ថែម</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Chemicals() {
  const { chemicals, movements, date, alerts } = useData();
  const [showAll, setShowAll] = useState(false);
  const [manageId, setManageId] = useState(null);
  const [historyId, setHistoryId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [stockInOpen, setStockInOpen] = useState(false);
  const byId = useMemo(() => Object.fromEntries(chemicals.map((c) => [c.id, c])), [chemicals]);

  const totalStock = chemicals.reduce((a, c) => a + c.stock, 0);
  const outCount = alerts.filter((a) => a.state === 'out').length;
  const todayIn = movements.filter((m) => m.date === date && m.type === 'in').reduce((a, m) => a + m.amount, 0);
  const todayOut = movements.filter((m) => m.date === date && m.type === 'out').reduce((a, m) => a + m.amount, 0);
  const recent = movements.slice(0, 4);
  const alertTone = outCount ? 'danger' : alerts.length ? 'warn' : 'green';

  return (
    <>
      <PageHeader icon={FlaskConical} boxed={false} title="ស្តុកសារធាតុគីមី"
        subtitle="គ្រប់គ្រងបរិមាណស្តុក បន្ថែមស្តុក និងដកប្រើប្រាស់សារធាតុគីមី">
        <DatePill prefix="ថ្ងៃទី " />
        <button className="btn primary" onClick={() => setStockInOpen(true)}><CirclePlus size={18} /> បន្ថែមស្តុក</button>
      </PageHeader>

      <AlertBanner onAction={setManageId} />

      <div className="grid g4">
        <div className="mini-stat"><Layers size={34} /><div><span>ប្រភេទសារធាតុគីមី</span><b>{chemicals.length} <small>ប្រភេទ</small></b></div></div>
        <div className="mini-stat"><Box size={34} /><div><span>ស្តុកសរុប</span><b>{num(totalStock)} <small>kg</small></b></div></div>
        <div className={`mini-stat ${alertTone}`}>
          {outCount ? <OctagonAlert size={34} /> : <TriangleAlert size={34} />}
          <div><span>ស្តុកជិតអស់ / អស់</span><b>{alerts.length} <small>ប្រភេទ</small></b></div>
        </div>
        <div className="mini-stat"><ArrowLeftRight size={34} />
          <div><span>ចលនាស្តុកថ្ងៃនេះ</span>
            <b className="flow"><em className="pos">+ {num(todayIn)} kg <small>(ចូល)</small></em> <em className="neg">− {num(todayOut)} kg <small>(ចេញ)</small></em></b>
          </div>
        </div>
      </div>

      <div className="grid g-stock">
        <Card title="បញ្ជីស្តុកសារធាតុគីមី" icon={List}
          action={<button className="btn small" onClick={() => setAdding(true)}><Plus size={16} /> បន្ថែមសារធាតុថ្មី</button>}>
          <div className="table-scroll">
            <table className="table stock-table">
              <thead>
                <tr><th>ល.រ</th><th>ឈ្មោះសារធាតុគីមី</th><th>ស្តុកនៅសល់ (kg)</th><th>ចំណុះអតិបរមា (kg)</th><th>កម្រិតស្តុក</th><th>ស្ថានភាព</th><th>សកម្មភាព</th></tr>
              </thead>
              <tbody>
                {chemicals.map((c, i) => {
                  const st = stockState(c);
                  const r = c.stock / c.capacity;
                  const Icon = ROW_ICON[c.icon] || FlaskConical;
                  return (
                    <tr key={c.id} className={`row-click state-${st}`} onClick={() => setManageId(c.id)}>
                      <td>{i + 1}</td>
                      <td className="name-cell"><Icon size={22} className="accent" /> {c.name}</td>
                      <td><b>{num(c.stock)} kg</b></td>
                      <td>{num(c.capacity)} kg</td>
                      <td>
                        <div className="level">
                          <div className="bar small"><span className={st === 'ok' ? '' : st === 'low' ? 'warn' : 'danger'} style={{ width: `${Math.round(r * 100)}%` }} /></div>
                          <span>{Math.round(r * 100)}%</span>
                        </div>
                      </td>
                      <td><StatusBadge chem={c} /></td>
                      <td className="actions" onClick={(e) => e.stopPropagation()}>
                        <button className="icon-btn dark" aria-label="បន្ថែម / ដកប្រើ" title="បន្ថែម / ដកប្រើ" onClick={() => setManageId(c.id)}><Pencil size={18} /></button>
                        <button className="icon-btn dark" aria-label="ប្រវត្តិ" title="ប្រវត្តិ" onClick={() => setHistoryId(c.id)}><FileText size={18} /></button>
                      </td>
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
                    {chemicals.map((c, i) => <Cell key={c.id} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><b>{num(totalStock)} kg</b><span>ស្តុកសរុប</span></div>
            </div>
            <ul className="legend">
              {chemicals.map((c, i) => (
                <li key={c.id}>
                  <i style={{ background: COLORS[i % COLORS.length] }} />
                  <span>{c.chart}</span>
                  <b>{num(c.stock)} kg ({totalStock ? Math.round((c.stock / totalStock) * 100) : 0}%)</b>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="grid g-stock">
        <StockForm kind="out" />
        <Card title="ប្រវត្តិចូល-ចេញស្តុកថ្មីៗ" icon={FileText}
          action={<button className="link" onClick={() => setShowAll(true)}>មើលទាំងអស់ <ArrowRight size={16} /></button>}>
          <div className="table-scroll"><MovementTable rows={recent} byId={byId} /></div>
        </Card>
      </div>

      {stockInOpen && (
        <Modal title="បន្ថែមស្តុកសារធាតុគីមី" onClose={() => setStockInOpen(false)}>
          <StockForm kind="in" stack onDone={() => setStockInOpen(false)} />
        </Modal>
      )}
      {manageId && <ManageModal id={manageId} onClose={() => setManageId(null)} />}
      {adding && <AddChemicalModal onClose={() => setAdding(false)} onCreated={(id) => { setAdding(false); setManageId(id); }} />}
      {showAll && (
        <Modal title="ប្រវត្តិចូល-ចេញស្តុកទាំងអស់" onClose={() => setShowAll(false)}>
          <div className="table-scroll"><MovementTable rows={movements} byId={byId} /></div>
        </Modal>
      )}
      {historyId && (
        <Modal title={`ប្រវត្តិ — ${byId[historyId]?.name}`} onClose={() => setHistoryId(null)}>
          <div className="table-scroll"><MovementTable rows={movements.filter((m) => m.chemicalId === historyId)} byId={byId} /></div>
        </Modal>
      )}
    </>
  );
}
