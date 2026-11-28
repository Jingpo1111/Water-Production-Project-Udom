import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { lossRate, todayIso } from '../utils/format.js';

const DataContext = createContext(null);

export const SHIFTS = [
  { key: 'morning', label: 'ព្រឹក', icon: 'sun' },
  { key: 'afternoon', label: 'រសៀល', icon: 'cloud' },
  { key: 'night', label: 'យប់', icon: 'moon' },
];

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

const initialChemicals = [
  { id: 1, name: 'ក្លរីន (Chlorine)', short: 'ក្លរីន (Chlorine)', chart: 'Chlorine', stock: 250, capacity: 400, icon: 'flask' },
  { id: 2, name: 'សារធាតុកករ (PAC)', short: 'PAC', chart: 'PAC', stock: 500, capacity: 600, icon: 'flask' },
  { id: 3, name: 'កំបោរ (Lime)', short: 'កំបោរ (Lime)', chart: 'Lime', stock: 180, capacity: 300, icon: 'triangle' },
  { id: 4, name: 'Polymer', short: 'Polymer', chart: 'Polymer', stock: 45, capacity: 300, icon: 'drop' },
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

  const addMovement = useCallback(
    ({ type, chemicalId, amount, date: d, note, purpose }) => {
      const amt = Number(amount);
      const chem = chemicals.find((c) => c.id === Number(chemicalId));
      if (!chem || !(amt > 0)) return { ok: false, error: 'invalid' };
      if (type === 'in' && chem.stock + amt > chem.capacity) return { ok: false, error: 'overflow' };
      if (type === 'out' && amt > chem.stock) return { ok: false, error: 'insufficient' };

      setChemicals((list) =>
        list.map((c) => (c.id === chem.id ? { ...c, stock: c.stock + (type === 'in' ? amt : -amt) } : c))
      );
      setMovements((list) => [
        { id: Date.now(), date: d, type, chemicalId: chem.id, amount: amt, user: 'Admin', note, purpose },
        ...list,
      ]);
      return { ok: true };
    },
    [chemicals]
  );

  const value = {
    date, setDate,
    shiftRows, totals, weekly, setShift,
    chemicals, movements, addMovement,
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
