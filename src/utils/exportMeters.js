import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { ALL_METERS, DAYS, MASTERS } from '../data/meters.js';

/**
 * Export = the original workbook (public/meter-template.xlsx) with only the yellow
 * input cells replaced by the typed readings. Styles, merges, widths, charts and
 * formulas are untouched, so the file looks exactly like the source workbook.
 */

// Yellow cells: sheet1 = zone meters (cols B..R, row 7 + 3 per day), sheet2 = master meters (cols C..E, row 5 + 3 per day).
const ZONE_COL = Object.fromEntries(ALL_METERS.map((m, i) => [m.id, String.fromCharCode(66 + i)])); // B..R
const MASTER_COL = Object.fromEntries(MASTERS.map((m, i) => [m.id, String.fromCharCode(67 + i)])); // C..E

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Replace the value of one existing (already styled) cell; blank = empty cell. */
function setCell(xml, ref, value) {
  const re = new RegExp(`<c r="${ref}"((?:\\s+[a-z]+="[^"]*")*)\\s*(?:/>|>[\\s\\S]*?</c>)`);
  const m = xml.match(re);
  if (!m) throw new Error(`Template cell ${ref} not found`);
  const style = (m[1].match(/\ss="\d+"/) || [''])[0];
  const cell = value === undefined || value === null ? `<c r="${ref}"${style}/>` : `<c r="${ref}"${style}><v>${value}</v></c>`;
  return xml.replace(re, cell);
}

/** Drop stale cached results of formulas so every viewer recalculates them. */
function dropCachedFormulaValues(xml) {
  return xml.replace(/<c\b([^>]*)>(<f\b[^>]*?(?:\/>|>[\s\S]*?<\/f>))<v(?:\/>|>[\s\S]*?<\/v>)<\/c>/g,
    (_, attrs, f) => `<c${attrs.replace(/\st="[^"]*"/, '')}>${f}</c>`);
}

export async function buildMeterWorkbook(readings) {
  const res = await fetch(`${import.meta.env.BASE_URL}meter-template.xlsx`);
  if (!res.ok) throw new Error('Template not found');
  const files = unzipSync(new Uint8Array(await res.arrayBuffer()));

  let s1 = strFromU8(files['xl/worksheets/sheet1.xml']);
  let s2 = strFromU8(files['xl/worksheets/sheet2.xml']);
  for (let d = 1; d <= DAYS; d++) {
    const r1 = 7 + 3 * (d - 1);
    const r2 = 5 + 3 * (d - 1);
    for (const m of ALL_METERS) s1 = setCell(s1, `${ZONE_COL[m.id]}${r1}`, readings[d]?.[m.id]);
    for (const m of MASTERS) s2 = setCell(s2, `${MASTER_COL[m.id]}${r2}`, readings[d]?.[m.id]);
  }
  files['xl/worksheets/sheet1.xml'] = strToU8(dropCachedFormulaValues(s1));
  files['xl/worksheets/sheet2.xml'] = strToU8(dropCachedFormulaValues(s2));
  for (const n of ['xl/worksheets/sheet3.xml', 'xl/worksheets/sheet4.xml']) {
    files[n] = strToU8(dropCachedFormulaValues(strFromU8(files[n])));
  }
  const wb = strFromU8(files['xl/workbook.xml']).replace(/<calcPr\b[^>]*\/>/, '<calcPr calcId="191029" fullCalcOnLoad="1"/>');
  files['xl/workbook.xml'] = strToU8(wb);

  return zipSync(files, { level: 6 });
}

export async function downloadMeterWorkbook(readings, filename = 'តាមដាននាឡិកាតាមតំបន់_នាឡិកាមេ_ធ្នូ_2026.xlsx') {
  const bytes = await buildMeterWorkbook(readings);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
