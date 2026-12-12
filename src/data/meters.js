// Structure of the workbook «តាមដាននាឡិកាតាមតំបន់» (December 2026).
// Every meter has one yellow input cell per day (the meter reading).

export const MONTH_LABEL = 'ធ្នូ (១២) ឆ្នាំ២០២៦';
export const MONTH_ISO = '2026-12';
export const DAYS = 30; // the workbook tracks 30 days
export const HIGH_LOSS = 0.2; // loss above 20% is flagged

/**
 * `net`: the meter feeds a sub-meter, so its own use is (reading change − sub-meter use).
 * Same rule as the workbook: នង-03 minus នង-04, ១១០ក្រុំ minus ៦៣ក្រុំ.
 */
export const ZONES = [
  { id: 'station', name: 'ស្ថានីយ៍', meters: [{ id: 'm01', name: 'ស្ថានីយ៍' }] },
  {
    id: 's160', name: 'ស្ថានីយ៍១៦០',
    meters: [{ id: 'm02', name: 'ដរ' }, { id: 'm03', name: 'ចច' }, { id: 'm04', name: 'សស' }, { id: 'm05', name: 'បន' }],
  },
  {
    id: 'snb160', name: 'ស្នែងស្ពាន១៦០',
    meters: [
      { id: 'm06', name: 'អជ' }, { id: 'm07', name: 'នង-01' }, { id: 'm08', name: 'នង-02' },
      { id: 'm09', name: 'នង-03', net: 'm10' }, { id: 'm10', name: 'នង-04' },
    ],
  },
  { id: 'km90', name: 'ឃម៩០', meters: [{ id: 'm11', name: 'ឃម៩០' }] },
  {
    id: 't110', name: '១១០ត្រុំ',
    meters: [
      { id: 'm12', name: '៦៣ក្រុំ' }, { id: 'm13', name: '១១០ក្រុំ', net: 'm12' },
      { id: 'm14', name: 'គោកថ្កូវ' }, { id: 'm15', name: 'ត្រុំជើង' }, { id: 'm16', name: 'ប្រិយ៍' },
    ],
  },
  { id: 'mong90', name: 'មោង៩០', meters: [{ id: 'm17', name: 'មោង' }] },
];

// Master meters (sheet «នាឡិកាទឹកមេ»)
export const MASTERS = [
  { id: 'x1', name: 'នាឡិកាទឹកមេ (ស្ថានីយ៍)' },
  { id: 'x2', name: 'ស្នែងស្ពាន១៦០' },
  { id: 'x3', name: '១១០ត្រុំ' },
];

export const ALL_METERS = ZONES.flatMap((z) => z.meters.map((m) => ({ ...m, zoneId: z.id, zoneName: z.name })));
export const dayList = Array.from({ length: DAYS }, (_, i) => i + 1);
