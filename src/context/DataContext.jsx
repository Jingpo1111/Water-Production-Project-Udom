import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { lossRate, num, todayIso } from '../utils/format.js';
import { SEED } from '../data/metersSeed.js';
import { computeAll } from '../utils/meterCalc.js';

const METERS_KEY = 'aquaflow-meters';
const loadReadings = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(METERS_KEY));
    if (raw && typeof raw === 'object') return raw;
  } catch { /* ignore */ }
  return SEED.readings;
};

const DataContext = createContext(null);

export const SHIFTS = [
  { key: 'morning', label: 'ព្រឹក', icon: 'sun' },
  { key: 'afternoon', label: 'រសៀល', icon: 'cloud' },
  { key: 'night', label: 'យប់', icon: 'moon' },
];

/** 'out' = no stock left, 'low' = at/below the alert level, 'ok' otherwise. */
export const stockState = (c) => (c.stock <= 0 ? 'out' : c.stock <= c.minStock ? 'low' : 'ok');

const initialShifts = {
  morning: { raw: 1050, clean: 1000 },
  afternoon: { raw: 980, clean: 940 },
  night: { raw: 470, clean: 460 },
};

// Previous 6 days (22/11 – 27/11). Today (28/11) is derived from shifts.
const previousDays = [
  { date: '22/11', raw: 2200, clean: 2090 },
  { date: '23/11', raw: 2400, clean: 2280 },
  { date: '24/11', raw: 2300, clean: 2185 },
  { date: '25/11', raw: 2600, clean: 2470 },
  { date: '26/11', raw: 2450, clean: 2350 },
  { date: '27/11', raw: 2650, clean: 2540 },
];

// minStock = alert level (kg). At or below it the chemical shows "low"; at 0 it shows "out".
const initialChemicals = [
  { id: 1, name: 'ក្លរីន (Chlorine)', short: 'ក្លរីន (Chlorine)', chart: 'Chlorine', stock: 250, capacity: 400, minStock: 40, icon: 'flask' },
  { id: 2, name: 'សារធាតុកករ (PAC)', short: 'PAC', chart: 'PAC', stock: 500, capacity: 600, minStock: 60, icon: 'flask' },
  { id: 3, name: 'កំបោរ (Lime)', short: 'កំបោរ (Lime)', chart: 'Lime', stock: 180, capacity: 300, minStock: 30, icon: 'triangle' },
  { id: 4, name: 'Polymer', short: 'Polymer', chart: 'Polymer', stock: 45, capacity: 300, minStock: 30, icon: 'drop' },
];

const initialMovements = [
  { id: 1, date: '2026-11-28', type: 'in', chemicalId: 2, amount: 100, user: 'Admin' },
  { id: 2, date: '2026-11-28', type: 'out', chemicalId: 4, amount: 60, user: 'Admin' },
  { id: 3, date: '2026-11-27', type: 'in', chemicalId: 1, amount: 200, user: 'Admin' },
  { id: 4, date: '2026-11-27', type: 'out', chemicalId: 3, amount: 80, user: 'Admin' },
];

const initialEnergy = [
  { month: 5, year: 2026, kwh: 3800 }, // មិថុនា
  { month: 6, year: 2026, kwh: 4200 },
  { month: 7, year: 2026, kwh: 3900 },
  { month: 8, year: 2026, kwh: 4900 },
  { month: 9, year: 2026, kwh: 4500 },
  { month: 10, year: 2026, kwh: 4250 }, // វិច្ឆិកា
];

const initialDistribution = {
  tank: { level: 850, capacity: 1000 },
  zones: [
    { id: 'A', pressure: 2.8 },
    { id: 'B', pressure: 2.5 },
    { id: 'C', pressure: 2.2 },
  ],
  maxPressure: 4,
};

export function DataProvider({ children }) {
  const [date, setDate] = useState(todayIso());
  const [shifts, setShifts] = useState(initialShifts);
  const [chemicals, setChemicals] = useState(initialChemicals);
  const [movements, setMovements] = useState(initialMovements);
  const [toasts, setToasts] = useState([]);
  const [meterReadings, setMeterReadings] = useState(loadReadings);
  const nextId = useRef(100);

  const notify = useCallback((message, tone = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /** Type a reading (yellow cell). Blank clears it – the next reading then covers the missed days. */
  const setMeterReading = useCallback((day, id, value) => {
    setMeterReadings((prev) => {
      const dayRow = { ...(prev[day] || {}) };
      if (value === '' || value === null || !Number.isFinite(Number(value))) delete dayRow[id];
      else dayRow[id] = Math.round(Number(value));
      const next = { ...prev, [day]: dayRow };
      if (!Object.keys(dayRow).length) delete next[day];
      try { localStorage.setItem(METERS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  /** Submit one day: value = number (reading) or null (not read → cleared). One write for the whole day. */
  const submitMeterDay = useCallback((day, entries) => {
    setMeterReadings((prev) => {
      const row = { ...(prev[day] || {}) };
      for (const [id, v] of Object.entries(entries)) {
        if (v === null) delete row[id];
        else row[id] = Math.round(Number(v));
      }
      const next = { ...prev, [day]: row };
      if (!Object.keys(row).length) delete next[day];
      try { localStorage.setItem(METERS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  const resetMeterReadings = useCallback(() => {
    try { localStorage.removeItem(METERS_KEY); } catch { /* ignore */ }
    setMeterReadings(SEED.readings);
  }, []);
  const clearMeterReadings = useCallback(() => {
    try { localStorage.setItem(METERS_KEY, '{}'); } catch { /* ignore */ }
    setMeterReadings({});
  }, []);
  const meters = useMemo(() => {
    const model = { starts: SEED.starts, readings: meterReadings };
    return { ...model, calc: computeAll(model) };
  }, [meterReadings]);

  const shiftRows = useMemo(
    () =>
      SHIFTS.map((s) => ({
        ...s,
        ...shifts[s.key],
        loss: lossRate(shifts[s.key].raw, shifts[s.key].clean),
      })),
    [shifts]
  );

  const totals = useMemo(() => {
    const raw = shiftRows.reduce((a, s) => a + s.raw, 0);
    const clean = shiftRows.reduce((a, s) => a + s.clean, 0);
    return { raw, clean, loss: lossRate(raw, clean) };
  }, [shiftRows]);

  const weekly = useMemo(
    () => [...previousDays, { date: '28/11', raw: totals.raw, clean: totals.clean }],
    [totals]
  );

  const setShift = useCallback((key, raw, clean) => {
    setShifts((s) => ({ ...s, [key]: { raw: Number(raw), clean: Number(clean) } }));
  }, []);

  /** One entry per chemical that is low or out, worst first. */
  const alerts = useMemo(
    () =>
      chemicals
        .map((c) => ({ chemical: c, state: stockState(c) }))
        .filter((a) => a.state !== 'ok')
        .sort((a, b) => (a.state === 'out' ? -1 : 1) - (b.state === 'out' ? -1 : 1)),
    [chemicals]
  );

  const addMovement = useCallback(
    ({ type, chemicalId, amount, date: d, note, purpose }) => {
      const amt = Number(amount);
      const chem = chemicals.find((c) => c.id === Number(chemicalId));
      if (!chem || !(amt > 0)) return { ok: false, error: 'invalid' };
      if (type === 'in' && chem.stock + amt > chem.capacity)
        return { ok: false, error: 'overflow', available: chem.capacity - chem.stock };
      if (type === 'out' && chem.stock <= 0) return { ok: false, error: 'empty' };
      if (type === 'out' && amt > chem.stock) return { ok: false, error: 'insufficient', available: chem.stock };

      const after = chem.stock + (type === 'in' ? amt : -amt);
      setChemicals((list) => list.map((c) => (c.id === chem.id ? { ...c, stock: after } : c)));
      setMovements((list) => [
        { id: nextId.current++, date: d, type, chemicalId: chem.id, amount: amt, user: 'Admin', note, purpose },
        ...list,
      ]);

      // Alert when this use pushes the chemical into low / out of stock.
      if (type === 'out') {
        if (after <= 0) notify(`${chem.name} អស់ស្តុកហើយ! សូមបន្ថែមស្តុកជាបន្ទាន់`, 'danger');
        else if (after <= chem.minStock && chem.stock > chem.minStock)
          notify(`${chem.name} ស្តុកជិតអស់ — នៅសល់ ${num(after)} kg`, 'warn');
      } else if (chem.stock <= chem.minStock && after > chem.minStock) {
        notify(`${chem.name} មានស្តុកគ្រប់គ្រាន់ឡើងវិញ (${num(after)} kg)`, 'ok');
      }
      return { ok: true };
    },
    [chemicals, notify]
  );

  const updateChemical = useCallback((id, patch) => {
    setChemicals((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const addChemical = useCallback(
    ({ name, capacity, stock, minStock }) => {
      const id = nextId.current++;
      const n = name.trim();
      const chem = {
        id, name: n, short: n, chart: n, capacity: Number(capacity), stock: Number(stock) || 0,
        minStock: Number(minStock) || 0, icon: 'flask',
      };
      setChemicals((list) => [...list, chem]);
      if (chem.stock > 0)
        setMovements((m) => [
          { id: nextId.current++, date, type: 'in', chemicalId: id, amount: chem.stock, user: 'Admin' },
          ...m,
        ]);
      notify(`បានបន្ថែមសារធាតុគីមី «${n}»`, 'ok');
      return id;
    },
    [date, notify]
  );

  const value = {
    date, setDate,
    shiftRows, totals, weekly, setShift,
    chemicals, movements, addMovement, updateChemical, addChemical, alerts,
    toasts, notify, dismissToast,
    meters, setMeterReading, submitMeterDay, resetMeterReadings, clearMeterReadings,
    energy: initialEnergy,
    distribution: initialDistribution,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};
