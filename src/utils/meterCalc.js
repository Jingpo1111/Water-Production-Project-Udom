import { ALL_METERS, DAYS, HIGH_LOSS, MASTERS, ZONES, dayList } from '../data/meters.js';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const sumOrNull = (arr) => {
  const nums = arr.filter(isNum);
  return nums.length ? nums.reduce((a, b) => a + b, 0) : null;
};

/**
 * Daily use of one meter = reading − the last reading before it (or the start reading).
 * A blank day is skipped, so the next reading automatically covers the missed days
 * (the workbook's LOOKUP(9E+99, …) rule).
 */
function rawChanges(readingsByDay, start, key) {
  const out = {};
  let last = isNum(start) ? start : null;
  for (const d of dayList) {
    const r = readingsByDay[d]?.[key];
    if (isNum(r)) {
      out[d] = last === null ? null : r - last;
      last = r;
    } else {
      out[d] = null;
    }
  }
  return out;
}

/** Everything the page shows, computed from the typed readings. */
export function computeAll({ starts, readings }) {
  // --- zone meters
  const raw = {};
  ALL_METERS.forEach((m) => { raw[m.id] = rawChanges(readings, starts[m.id], m.id); });

  const use = {}; // use[meterId][day]
  const missingSub = {}; // `${meterId}:${day}` -> true
  ALL_METERS.forEach((m) => {
    use[m.id] = {};
    dayList.forEach((d) => {
      const r = raw[m.id][d];
      if (!isNum(r)) { use[m.id][d] = null; return; }
      if (m.net) {
        const sub = raw[m.net][d];
        if (!isNum(sub)) { use[m.id][d] = null; missingSub[`${m.id}:${d}`] = true; return; }
        use[m.id][d] = r - sub;
      } else {
        use[m.id][d] = r;
      }
    });
  });

  const zoneUse = {}; // zoneUse[zoneId][day]
  ZONES.forEach((z) => {
    zoneUse[z.id] = {};
    dayList.forEach((d) => { zoneUse[z.id][d] = sumOrNull(z.meters.map((m) => use[m.id][d])); });
  });
  const dayTotal = {};
  dayList.forEach((d) => { dayTotal[d] = sumOrNull(ALL_METERS.map((m) => use[m.id][d])); });

  // --- master meters
  const mUse = {};
  MASTERS.forEach((m) => { mUse[m.id] = rawChanges(readings, starts[m.id], m.id); });
  const masterTotal = {};
  dayList.forEach((d) => { masterTotal[d] = sumOrNull(MASTERS.map((m) => mUse[m.id][d])); });

  // --- water loss (NRW) per day: master meters vs zone meters
  const nrw = {};
  let lastZoneDay = 0;
  dayList.forEach((d) => {
    const B = masterTotal[d];
    const C = dayTotal[d];
    const from = lastZoneDay + 1; // days since the last day that had zone data
    const windowSum = sumOrNull(dayList.filter((j) => j >= from && j <= d).map((j) => masterTotal[j])) ?? 0;
    const prevMissing = d > 1 && (masterTotal[d - 1] === null || dayTotal[d - 1] === null);
    let loss = null; let rate = null;
    if (B !== null && C !== null) {
      loss = windowSum - C;
      rate = B !== 0 && windowSum !== 0 ? loss / windowSum : null;
    }
    let status;
    if (B === null && C === null) status = 'nodata';
    else if (B === null) status = 'nomaster';
    else if (C === null) status = 'nozone';
    else if (loss < 0) status = 'over';
    else if (rate !== null && rate > HIGH_LOSS) status = 'high';
    else status = 'ok';
    let note = '';
    if (B === null && C === null) note = 'wait';
    else if (prevMissing) note = 'cumulative';
    nrw[d] = { B, C, loss, rate, status, note };
    if (C !== null) lastZoneDay = d;
  });

  const sum = (key, days) => sumOrNull(days.map((d) => nrw[d][key])) ?? 0;
  const all = dayList; const from2 = dayList.slice(1);
  const totalsAll = { B: sum('B', all), C: sum('C', all) };
  totalsAll.loss = totalsAll.B - totalsAll.C;
  totalsAll.rate = totalsAll.B ? totalsAll.loss / totalsAll.B : 0;
  totalsAll.status = totalsAll.loss < 0 ? 'zoneBigger' : totalsAll.rate > HIGH_LOSS ? 'high' : 'ok';
  const totals2 = { B: sum('B', from2), C: sum('C', from2) };
  totals2.loss = totals2.B - totals2.C;
  totals2.rate = totals2.B ? totals2.loss / totals2.B : 0;
  totals2.status = totals2.loss > 0 ? 'nrw' : 'overMaster';

  // --- monthly totals per meter / zone
  const meterMonth = {}; ALL_METERS.forEach((m) => { meterMonth[m.id] = sumOrNull(dayList.map((d) => use[m.id][d])) ?? 0; });
  const zoneMonth = {}; ZONES.forEach((z) => { zoneMonth[z.id] = sumOrNull(dayList.map((d) => zoneUse[z.id][d])) ?? 0; });
  const masterMonth = {}; MASTERS.forEach((m) => { masterMonth[m.id] = sumOrNull(dayList.map((d) => mUse[m.id][d])) ?? 0; });

  return {
    use, raw, missingSub, zoneUse, dayTotal, mUse, masterTotal, nrw, totalsAll, totals2,
    meterMonth, zoneMonth, masterMonth,
    monthTotal: sumOrNull(dayList.map((d) => dayTotal[d])) ?? 0,
    masterMonthTotal: sumOrNull(dayList.map((d) => masterTotal[d])) ?? 0,
    lastDay: Math.max(0, ...dayList.filter((d) => ALL_METERS.some((m) => isNum(readings[d]?.[m.id])) || MASTERS.some((m) => isNum(readings[d]?.[m.id])))),
    days: DAYS,
  };
}

/** The last reading typed before `day` (or the start reading) – shown as "previous reading". */
export function previousReading({ starts, readings }, key, day) {
  for (let d = day - 1; d >= 1; d--) {
    const r = readings[d]?.[key];
    if (isNum(r)) return { value: r, day: d };
  }
  return isNum(starts[key]) ? { value: starts[key], day: 0 } : { value: null, day: null };
}
