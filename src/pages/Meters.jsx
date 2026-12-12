import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  CalendarCheck, Camera, ChevronLeft, ChevronRight, CircleCheck, Download, Droplet, Eraser, Gauge, ImageIcon, MapPin, Percent, RotateCcw, Send, Waves, X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Card, StatCard } from '../components/Card.jsx';
import { useData } from '../context/DataContext.jsx';
import { ALL_METERS, DAYS, HIGH_LOSS, MASTERS, MONTH_LABEL, ZONES, dayList } from '../data/meters.js';
import { computeAll, previousReading } from '../utils/meterCalc.js';
import { clearPhotos, compressImage, deletePhoto, getPhoto, listPhotoKeys, photoKey, savePhoto } from '../utils/photoStore.js';
import Modal from '../components/Modal.jsx';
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

const ENTRY_GROUPS = [];
const GROUPS = [
  { id: 'all', label: 'ទាំងអស់' },
  ...ZONES.map((z) => ({ id: z.id, label: z.name })),
  { id: 'master', label: 'នាឡិកាទឹកមេ' },
];

ENTRY_GROUPS.push(...GROUPS.filter((g) => g.id !== 'all'));

/** Meters + master meters that belong to the chosen group. */
const groupBlocks = (group) => {
  const zones = ZONES.filter((z) => group === 'all' || group === z.id).map((z) => ({ id: z.id, name: z.name, meters: z.meters }));
  const master = group === 'all' || group === 'master' ? [{ id: 'master', name: 'នាឡិកាទឹកមេ (ស្ថានីយ៍)', meters: MASTERS, master: true }] : [];
  return [...zones, ...master];
};

/** One yellow cell: the typed meter reading. */
function ReadingInput({ id, day, value, prev, onChange, label, compact = false, entry = false, disabled = false }) {
  const bad = isNum(value) && isNum(prev) && value < prev;
  const next = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const all = [...document.querySelectorAll('input[data-entry]')];
    const i = all.indexOf(e.currentTarget);
    (all[i + 1] || e.currentTarget).focus();
  };
  return (
    <input
      className={`reading${bad ? ' bad' : ''}${compact ? ' compact' : ''}${entry ? ' big' : ''}`}
      type="number" inputMode="numeric" min="0" step="1"
      value={value ?? ''} placeholder={entry ? 'វាយអំណាន' : '—'}
      aria-label={label} aria-invalid={bad || undefined}
      data-entry={entry && !disabled ? '' : undefined} disabled={disabled}
      title={bad ? `តិចជាងអំណានមុន (${num(prev)})` : undefined}
      onKeyDown={entry ? next : undefined}
      onChange={(e) => onChange(day, id, e.target.value)}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Tab 1 — one day, one place at a time, then SUBMIT                    */
/* ------------------------------------------------------------------ */
const CHOICES = [
  { id: 'read', label: 'បញ្ចូលអំណាន' },
  { id: 'skip', label: 'មិនបានថត (ទុកទទេ)' },
];
const emptyCard = () => ({ choice: 'read', value: '', photo: null });

function PhotoButton({ photo, onPick, onClear, disabled }) {
  const ref = useRef(null);
  return (
    <span className="photo-row">
      <input ref={ref} type="file" accept="image/*" capture="environment" hidden
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(f); }} />
      {photo ? (
        <>
          <img className="photo-thumb" src={photo} alt="រូបថតនាឡិកា" />
          <button type="button" className="photo-btn" onClick={() => ref.current?.click()} disabled={disabled}><Camera size={15} /> ប្តូររូប</button>
          <button type="button" className="photo-btn danger" onClick={onClear} aria-label="លុបរូប"><X size={15} /></button>
        </>
      ) : (
        <button type="button" className="photo-btn" onClick={() => ref.current?.click()} disabled={disabled}><Camera size={15} /> ថតរូប / ភ្ជាប់រូប</button>
      )}
    </span>
  );
}

function DailyEntry({ refreshPhotos }) {
  const { meters, submitMeterDay, notify } = useData();
  const { readings, starts } = meters;
  const [day, setDay] = useState(() => Math.min(DAYS, meters.calc.lastDay + 1 || 1));
  const [group, setGroup] = useState(''); // nothing is shown until a zone is chosen
  const [place, setPlace] = useState('');
  const [draft, setDraft] = useState({}); // { [meterId]: { choice, value, photo } }
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const hasData = (d) => Object.keys(readings[d] || {}).length > 0;
  const card = (id) => draft[id] || emptyCard();
  const patch = (id, ch) => setDraft((d) => ({ ...d, [id]: { ...(d[id] || emptyCard()), ...ch } }));

  const changeDay = (d) => { setDay(d); setDraft({}); setTried(false); };
  const changeGroup = (g) => { setGroup(g); setPlace(''); }; // a place must be chosen before anything shows

  const allBlocks = group ? groupBlocks(group) : [];
  const placeOptions = allBlocks.flatMap((b) => b.meters.map((m) => ({ id: m.id, name: m.name, zone: b.name })));
  const blocks = !place ? [] : allBlocks
    .map((b) => ({ ...b, meters: b.meters.filter((m) => place === 'all' || m.id === place) }))
    .filter((b) => b.meters.length);
  const visible = blocks.flatMap((b) => b.meters.map((m) => ({ ...m, master: !!b.master, zone: b.name })));

  // What the day would look like if the draft were submitted (live preview only – nothing is saved yet).
  const preview = useMemo(() => {
    const row = { ...(readings[day] || {}) };
    for (const m of visible) {
      const c = draft[m.id];
      if (!c) continue;
      if (c.choice === 'skip') delete row[m.id];
      else if (c.value !== '') row[m.id] = Math.round(Number(c.value));
    }
    return computeAll({ starts, readings: { ...readings, [day]: row } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, readings, day, starts, place, group]);
  const model = { starts, readings };

  const statusOf = (m) => {
    const c = card(m.id);
    if (c.choice === 'skip') return 'skip';
    if (c.value === '' || !Number.isFinite(Number(c.value))) return 'empty';
    const prev = previousReading(model, m.id, day).value;
    if (Number(c.value) < 0 || (isNum(prev) && Number(c.value) < prev)) return 'bad';
    return 'ok';
  };
  const stats = visible.reduce((a, m) => { a[statusOf(m)] += 1; return a; }, { ok: 0, skip: 0, empty: 0, bad: 0 });
  const photos = visible.filter((m) => card(m.id).photo && card(m.id).choice === 'read').length;
  const missing = visible.filter((m) => statusOf(m) === 'empty');
  const canSubmit = !busy && stats.empty === 0 && stats.bad === 0 && stats.ok + stats.skip > 0;

  const reset = () => { setDraft({}); setTried(false); };

  const submit = async () => {
    setTried(true);
    if (!canSubmit) {
      document.querySelector('.place-card.st-empty, .place-card.st-bad')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    setBusy(true);
    try {
      const entries = {};
      for (const m of visible) {
        const c = card(m.id);
        const key = photoKey(day, m.id);
        if (c.choice === 'skip') { entries[m.id] = null; await deletePhoto(key); continue; }
        entries[m.id] = Number(c.value);
        if (c.photo) await savePhoto(key, c.photo);
      }
      submitMeterDay(day, entries);
      await refreshPhotos();
      notify(`បានដាក់ស្នើអំណានថ្ងៃទី ${day} (${stats.ok} ទីតាំង${photos ? `, រូបថត ${photos}` : ''})`, 'ok');
      // back to a clean form: the submitted places disappear again until a zone is selected
      setDraft((d) => { const rest = { ...d }; visible.forEach((m) => delete rest[m.id]); return rest; });
      setTried(false); setGroup(''); setPlace('');
    } catch {
      notify('ដាក់ស្នើមិនបានសម្រេច សូមព្យាយាមម្តងទៀត', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const pickPhoto = async (id, file) => {
    try { patch(id, { photo: await compressImage(file) }); } catch { notify('មិនអាចបើករូបភាពនេះបានទេ', 'danger'); }
  };

  const submitted = hasData(day);
  return (
    <>
      <Card className="entry-bar">
        <div className="entry-controls">
          <div className="day-step">
            <button type="button" className="icon-btn dark" aria-label="ថ្ងៃមុន" disabled={day <= 1} onClick={() => changeDay(day - 1)}><ChevronLeft size={22} /></button>
            <label>
              <span>ជ្រើសរើសថ្ងៃ</span>
              <select value={day} onChange={(e) => changeDay(Number(e.target.value))}>
                {dayList.map((d) => (
                  <option key={d} value={d}>ថ្ងៃទី {d}{hasData(d) ? ' ✓ បានដាក់ស្នើ' : ''}</option>
                ))}
              </select>
            </label>
            <button type="button" className="icon-btn dark" aria-label="ថ្ងៃបន្ទាប់" disabled={day >= DAYS} onClick={() => changeDay(day + 1)}><ChevronRight size={22} /></button>
          </div>
          <label>
            <span>ជ្រើសរើសតំបន់</span>
            <select value={group} onChange={(e) => changeGroup(e.target.value)} className={group ? '' : 'need-pick'}>
              <option value="">— ជ្រើសរើសតំបន់ —</option>
              {ENTRY_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </label>
          <label>
            <span>ជ្រើសរើសទីតាំងនាឡិកា</span>
            <select value={place} onChange={(e) => setPlace(e.target.value)} disabled={!group} className={group && !place ? 'need-pick' : ''}>
              <option value="">{group ? '— ជ្រើសរើសទីតាំង —' : '— ជ្រើសរើសតំបន់ជាមុន —'}</option>
              {group && placeOptions.length > 1 && <option value="all">ទាំងអស់ក្នុងតំបន់នេះ ({placeOptions.length})</option>}
              {placeOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <div className="entry-day-total">
            <span>សរុបតំបន់ថ្ងៃទី {day} (មុនដាក់ស្នើ)</span>
            <b>{isNum(preview.dayTotal[day]) ? num(preview.dayTotal[day]) : '—'} <small>m³</small></b>
          </div>
        </div>
        {submitted && (
          <p className="notice-submitted"><CircleCheck size={17} /> ថ្ងៃទី {day} ធ្លាប់បានដាក់ស្នើរួចហើយ — ទម្រង់នេះចាប់ផ្តើមទទេ។ ការដាក់ស្នើម្តងទៀតនឹងជំនួសអំណានដែលបានបញ្ចូល។ មើលតម្លៃដែលបានដាក់ស្នើនៅ «តារាងប្រចាំខែ»។</p>
        )}
        <p className="hint">
          <i className="yellow-dot" /> ជ្រើសរើស <b>ថ្ងៃ → តំបន់ → ទីតាំង</b> មុន ទើបទីតាំងនាឡិកាបង្ហាញ។ ជ្រើសជម្រើសសម្រាប់ទីតាំងនីមួយៗ (បញ្ចូលអំណាន ឬ មិនបានថត) បន្ថែមរូបថតបើមាន រួចចុច <b>ដាក់ស្នើ</b>។ គ្មានអ្វីត្រូវបានរក្សាទុកទេ រហូតដល់ដាក់ស្នើ។ ចុច <kbd>Enter</kbd> ដើម្បីទៅទីតាំងបន្ទាប់។
        </p>
      </Card>

      {!group && (
        <Card className="pick-prompt">
          <MapPin size={34} />
          <h2>សូមជ្រើសរើសតំបន់ ដើម្បីចាប់ផ្តើម</h2>
          <p className="muted">ជ្រើសថ្ងៃ និងតំបន់ ខាងលើ ឬចុចលើតំបន់មួយខាងក្រោម</p>
          <div className="pick-chips">
            {ENTRY_GROUPS.map((g) => <button key={g.id} type="button" onClick={() => changeGroup(g.id)}>{g.label}</button>)}
          </div>
        </Card>
      )}
      {group && !place && (
        <Card className="pick-prompt">
          <MapPin size={34} />
          <h2>សូមជ្រើសរើសទីតាំងនាឡិកា ក្នុង «{GROUPS.find((g) => g.id === group)?.label}»</h2>
          <p className="muted">ជ្រើសទីតាំងមួយ ពីប្រអប់ខាងលើ ឬចុចខាងក្រោម</p>
          <div className="pick-chips">
            {placeOptions.map((p) => <button key={p.id} type="button" onClick={() => setPlace(p.id)}>{p.name}</button>)}
            {placeOptions.length > 1 && <button type="button" className="all" onClick={() => setPlace('all')}>ទាំងអស់ ({placeOptions.length})</button>}
          </div>
        </Card>
      )}

      {blocks.map((b) => (
        <section key={b.id} className={`place-group${b.master ? ' master' : ''}`}>
          <div className="place-group-head">
            <h2><Droplet size={20} /> {b.name}</h2>
            <span className="chip-sum">សរុប: <b>{isNum(b.master ? preview.masterTotal[day] : preview.zoneUse[b.id]?.[day]) ? num(b.master ? preview.masterTotal[day] : preview.zoneUse[b.id][day]) : '—'}</b> m³</span>
          </div>
          <div className="place-cards">
            {b.meters.map((m) => {
              const c = card(m.id);
              const st = statusOf(m);
              const prev = previousReading(model, m.id, day);
              const use = b.master ? preview.mUse[m.id]?.[day] : preview.use[m.id]?.[day];
              const sub = m.net ? ALL_METERS.find((x) => x.id === m.net) : null;
              const showErr = tried && (st === 'empty' || st === 'bad');
              return (
                <div key={m.id} className={`place-card st-${st}${showErr ? ' flag' : ''}`}>
                  <div className="place-top">
                    <span className="place-name"><MapPin size={17} /> {m.name}</span>
                    {sub && <small className="place-sub">ដក {sub.name}</small>}
                    {st === 'ok' && <CircleCheck size={19} className="place-ok" />}
                  </div>
                  <select className="place-choice" value={c.choice} aria-label={`ជម្រើស ${m.name}`}
                    onChange={(e) => patch(m.id, { choice: e.target.value })}>
                    {CHOICES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                  <span className="place-input">
                    <ReadingInput entry id={m.id} day={day} value={c.choice === 'skip' ? '' : c.value}
                      prev={prev.value} disabled={c.choice === 'skip'}
                      onChange={(_, __, v) => patch(m.id, { value: v })} label={`${b.name} ${m.name} ថ្ងៃទី ${day}`} />
                    <i>m³</i>
                  </span>
                  <PhotoButton photo={c.photo} disabled={c.choice === 'skip'}
                    onPick={(f) => pickPhoto(m.id, f)} onClear={() => patch(m.id, { photo: null })} />
                  <span className="place-meta">
                    <span>មុន: <b>{isNum(prev.value) ? num(prev.value) : '—'}</b></span>
                    {st === 'bad' ? <strong className="neg">តិចជាងអំណានមុន!</strong>
                      : st === 'skip' ? <span className="muted">មិនបានថត</span>
                        : isNum(use) && st === 'ok' ? <strong className="pos">ប្រើ {num(use)} m³</strong>
                          : preview.missingSub[`${m.id}:${day}`] ? <strong className="neg">ខ្វះ {sub?.name}</strong>
                            : <span className={showErr ? 'neg' : 'muted'}>{showErr ? 'សូមបញ្ចូល ឬជ្រើស «មិនបានថត»' : 'រង់ចាំអំណាន'}</span>}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {visible.length > 0 && <div className="submit-bar">
        <div className="submit-info">
          <b>ថ្ងៃទី {day}</b>
          <span><CircleCheck size={15} /> បញ្ចូល {stats.ok}</span>
          <span>មិនបានថត {stats.skip}</span>
          <span><Camera size={15} /> រូបថត {photos}</span>
          {stats.empty > 0 && <span className={tried ? 'neg' : ''}>ខ្វះជម្រើស {stats.empty}{tried && missing.length ? `: ${missing.slice(0, 4).map((m) => m.name).join(', ')}${missing.length > 4 ? '…' : ''}` : ''}</span>}
          {stats.bad > 0 && <span className="neg">លេខខុស {stats.bad}</span>}
        </div>
        <div className="submit-actions">
          <button type="button" className="btn" onClick={reset} disabled={busy}><RotateCcw size={17} /> សម្អាតទម្រង់</button>
          <button type="button" className="btn primary" onClick={submit} disabled={busy} aria-disabled={!canSubmit}><Send size={17} /> {busy ? 'កំពុងដាក់ស្នើ…' : `ដាក់ស្នើថ្ងៃទី ${day}`}</button>
        </div>
      </div>}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Tab 2 — the whole month as a table                                   */
/* ------------------------------------------------------------------ */
function PhotoModal({ info, meterId, onClose }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let alive = true;
    getPhoto(photoKey(info.day, meterId)).then((v) => alive && setSrc(v || ''));
    return () => { alive = false; };
  }, [info, meterId]);
  return (
    <Modal title={`${info.name} — ថ្ងៃទី ${info.day}`} onClose={onClose}>
      {src === null ? <p className="muted">កំពុងផ្ទុក…</p>
        : src ? <img className="photo-full" src={src} alt={`រូបថតនាឡិកា ${info.name} ថ្ងៃទី ${info.day}`} />
          : <p className="muted">មិនមានរូបថតទេ</p>}
    </Modal>
  );
}


const VIEWS = [
  { id: 'readings', label: 'អំណាននាឡិកា (បញ្ចូល)' },
  { id: 'use', label: 'បរិមាណប្រើប្រាស់ប្រចាំថ្ងៃ (m³)' },
  { id: 'zones', label: 'សង្ខេបតាមតំបន់' },
];

function MonthGrid({ photoKeys }) {
  const { meters, setMeterReading } = useData();
  const [viewPhoto, setViewPhoto] = useState(null);
  const { calc, readings, starts } = meters;
  const [view, setView] = useState('readings');
  const [group, setGroup] = useState(''); // choose a zone to see the table
  const model = { starts, readings };

  const blocks = view === 'zones' || !group ? [] : groupBlocks(group);
  const needPick = view !== 'zones' && !group;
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
          <select value={group} onChange={(e) => setGroup(e.target.value)} disabled={view === 'zones'} className={needPick ? 'need-pick' : ''}>
            <option value="">— ជ្រើសរើសតំបន់ —</option>
            {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </label>
        {view === 'readings' && <p className="hint inline"><i className="yellow-dot" /> វាយអំណាននាឡិកាក្នុងក្រឡាលឿង</p>}
      </div>

      {needPick ? (
        <div className="pick-prompt inline">
          <MapPin size={30} />
          <h2>សូមជ្រើសរើសតំបន់ ដើម្បីមើលតារាង</h2>
          <div className="pick-chips">
            {GROUPS.map((g) => <button key={g.id} type="button" onClick={() => setGroup(g.id)}>{g.label}</button>)}
          </div>
        </div>
      ) : (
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
                          {photoKeys.has(photoKey(d, c.id)) && (
                            <button type="button" className="cell-photo" aria-label={`មើលរូប ${c.name} ថ្ងៃទី ${d}`}
                              onClick={() => setViewPhoto({ day: d, name: c.name })}>
                              <ImageIcon size={12} />
                            </button>
                          )}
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
      )}
      {viewPhoto && <PhotoModal info={viewPhoto} meterId={ALL_METERS.concat(MASTERS).find((m) => m.name === viewPhoto.name)?.id} onClose={() => setViewPhoto(null)} />}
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
  const [photoKeys, setPhotoKeys] = useState(() => new Set());
  const refreshPhotos = useCallback(async () => setPhotoKeys(await listPhotoKeys()), []);
  useEffect(() => { refreshPhotos(); }, [refreshPhotos]);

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
        <button type="button" className="btn" onClick={() => { clearMeterReadings(); clearPhotos().then(refreshPhotos); notify('បានសម្អាតអំណាន និងរូបថតទាំងអស់', 'warn'); }}><Eraser size={18} /> សម្អាត</button>
        <button type="button" className="btn" onClick={() => { resetMeterReadings(); clearPhotos().then(refreshPhotos); notify('បានស្តារទិន្នន័យពីឯកសារ Excel', 'ok'); }}><RotateCcw size={18} /> ស្តារទិន្នន័យដើម</button>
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

      <div hidden={tab !== 'entry'}><DailyEntry refreshPhotos={refreshPhotos} /></div>
      {tab === 'grid' && <MonthGrid photoKeys={photoKeys} />}
      {tab === 'loss' && <LossAnalysis />}
    </>
  );
}
