export const KM_MONTHS = [
  'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ',
];

const KM_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

export const toKhmerDigits = (v) => String(v).replace(/\d/g, (d) => KM_DIGITS[d]);

export const num = (n) => Number(n).toLocaleString('en-US');

export const pct = (n, digits = 2) => `${Number(n).toFixed(digits)}%`;

/** Loss % = (raw - clean) / raw */
export const lossRate = (raw, clean) => (raw > 0 ? ((raw - clean) / raw) * 100 : 0);

/** "2026-11-28" -> "28 វិច្ឆិកា 2026" */
export const formatDateKm = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${KM_MONTHS[m - 1]} ${y}`;
};

/** "2026-11-28" -> "28/11/2026" */
export const formatDateShort = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export const todayIso = () => '2026-11-28';

/** Download rows as a UTF-8 CSV (BOM so Excel renders Khmer correctly). */
export const downloadCsv = (filename, rows) => {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = '﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
