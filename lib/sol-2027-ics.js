/**
 * SOL-2027 — Zero-Dependency International Fixed Calendar (13x28+1) & RFC 5545 .ics Generator
 * Live App: https://sol-2027.vercel.app
 * Repo:     https://github.com/Iker1211/sol-2027
 */

export const IFC_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'SOL', 'July', 'August', 'September', 'October', 'November', 'December',
];

export const PERPETUAL_WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export const GREG_MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Exact 2027 UTC New Moon instants (13 New Moons inside 2027 -> 1 per IFC 28-day month).
 * Notice Gregorian August 2027 has TWO New Moons (Aug 2 & Aug 31) while September has ZERO.
 */
export const NEW_MOONS_2027_UTC = [
  { index: 1, date: '2027-01-07', timeUTC: '20:24 UTC', ifcMonth: 'January' },
  { index: 2, date: '2027-02-06', timeUTC: '15:56 UTC', ifcMonth: 'February' },
  { index: 3, date: '2027-03-08', timeUTC: '09:29 UTC', ifcMonth: 'March' },
  { index: 4, date: '2027-04-06', timeUTC: '23:51 UTC', ifcMonth: 'April' },
  { index: 5, date: '2027-05-06', timeUTC: '10:59 UTC', ifcMonth: 'May' },
  { index: 6, date: '2027-06-04', timeUTC: '19:40 UTC', ifcMonth: 'June' },
  { index: 7, date: '2027-07-04', timeUTC: '03:03 UTC', ifcMonth: 'SOL' },
  { index: 8, date: '2027-08-02', timeUTC: '10:06 UTC', ifcMonth: 'July' },
  { index: 9, date: '2027-08-31', timeUTC: '17:42 UTC', ifcMonth: 'August' },
  { index: 10, date: '2027-09-30', timeUTC: '02:36 UTC', ifcMonth: 'September' },
  { index: 11, date: '2027-10-29', timeUTC: '13:36 UTC', ifcMonth: 'October' },
  { index: 12, date: '2027-11-28', timeUTC: '03:24 UTC', ifcMonth: 'November' },
  { index: 13, date: '2027-12-27', timeUTC: '20:13 UTC', ifcMonth: 'December' },
];

const pad2 = (n) => String(n).padStart(2, '0');

export function dayOfYear2027(month, day) {
  let doy = day;
  for (let i = 0; i < month - 1; i++) doy += GREG_MONTH_DAYS[i];
  return doy;
}

export function gregorianToIFC(month, day) {
  if (month === 2 && day === 29) {
    return {
      gregMonth: 2,
      gregDay: 29,
      doy: 60,
      ifcMonthNumber: 3,
      ifcMonthName: 'March',
      ifcDay: 4,
      isSol: false,
      isYearDay: false,
      isLeapDayRule: true,
      displayDate: 'MARCH 4 (Leap Year)',
      perpetualWeekday: 'Wednesday',
    };
  }
  const doy = dayOfYear2027(month, day);
  if (doy === 365) {
    return {
      gregMonth: month,
      gregDay: day,
      doy: 365,
      ifcMonthNumber: 13,
      ifcMonthName: 'December',
      ifcDay: 29,
      isSol: false,
      isYearDay: true,
      displayDate: 'YEAR DAY (Dec 29)',
      perpetualWeekday: 'Timeless (No IFC Weekday)',
    };
  }
  const m = Math.floor((doy - 1) / 28) + 1;
  const d = ((doy - 1) % 28) + 1;
  return {
    gregMonth: month,
    gregDay: day,
    doy,
    ifcMonthNumber: m,
    ifcMonthName: IFC_MONTHS[m - 1],
    ifcDay: d,
    isSol: m === 7,
    isYearDay: false,
    displayDate: `${IFC_MONTHS[m - 1].toUpperCase()} ${d}`,
    perpetualWeekday: PERPETUAL_WEEKDAYS[(d - 1) % 7],
  };
}

function nextGregDate2027(iso) {
  const dt = new Date(`${iso}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + 1);
  return `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}`;
}

export function generateICS2027({ birthdayMonth = 7, birthdayDay = 1 } = {}) {
  const monthStarts = [
    '2027-01-01', '2027-01-29', '2027-02-26', '2027-03-26', '2027-04-23',
    '2027-05-21', '2027-06-18', '2027-07-16', '2027-08-13', '2027-09-10',
    '2027-10-08', '2027-11-05', '2027-12-03',
  ];
  const events = [];
  monthStarts.forEach((iso, idx) => {
    events.push({ uid: `m${idx + 1}`, date: iso, summary: `SOL-2027: Month ${pad2(idx + 1)} ${IFC_MONTHS[idx]} Begins` });
  });
  events.push({ uid: 'yearday', date: '2027-12-31', summary: 'SOL-2027: Year Day (Dec 29 IFC / Day 365)' });
  NEW_MOONS_2027_UTC.forEach((nm) => {
    events.push({ uid: `nm${nm.index}`, date: nm.date, summary: `New Moon #${pad2(nm.index)} (${nm.timeUTC}) - ${nm.ifcMonth}` });
  });
  const seasons = [
    ['equinox-mar', '2027-03-20', 'Vernal Equinox 2027 (20:24 UTC)'],
    ['solstice-jun', '2027-06-21', 'Summer Solstice 2027 (14:11 UTC)'],
    ['equinox-sep', '2027-09-23', 'Autumnal Equinox 2027 (06:01 UTC)'],
    ['solstice-dec', '2027-12-22', 'Winter Solstice 2027 (02:42 UTC)'],
    ['sol14', '2027-07-01', 'SOL 14 Mid-Year Benchmark (Jul 1)'],
  ];
  seasons.forEach(([uid, date, summary]) => events.push({ uid, date, summary }));

  const bday = gregorianToIFC(birthdayMonth, birthdayDay);
  const bIso = `2027-${pad2(birthdayMonth)}-${pad2(birthdayMonth === 2 && birthdayDay === 29 ? 28 : birthdayDay)}`;
  events.push({ uid: 'my-sol-birthday-2027', date: bIso, summary: `My 13-Month Birthday: ${bday.displayDate}` });

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Project SOL-2027//IFC 13x28 Overlay//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:SOL-2027 (13-Month Overlay)',
  ];
  for (const ev of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}@sol-2027.vercel.app`,
      'DTSTAMP:20261203T000000Z',
      `DTSTART;VALUE=DATE:${ev.date.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${nextGregDate2027(ev.date)}`,
      `SUMMARY:${ev.summary}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
