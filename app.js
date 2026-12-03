/**
 * SOL-2027 — International Fixed Calendar 2027 Engine, Story Card Generator & UI
 * Zero dependencies. Isomorphic math engine (browser + Node.js testable).
 */
(function (root) {
  'use strict';

  // =========================================================================
  // 1. CANONICAL 2027 CONSTANTS & ASTRONOMICAL EPHEMERIS (UTC, Jean Meeus)
  // =========================================================================

  const GREG_MONTHS = [
    { num: 1, name: 'January', short: 'JAN', days: 31 },
    { num: 2, name: 'February', short: 'FEB', days: 28 },
    { num: 3, name: 'March', short: 'MAR', days: 31 },
    { num: 4, name: 'April', short: 'APR', days: 30 },
    { num: 5, name: 'May', short: 'MAY', days: 31 },
    { num: 6, name: 'June', short: 'JUN', days: 30 },
    { num: 7, name: 'July', short: 'JUL', days: 31 },
    { num: 8, name: 'August', short: 'AUG', days: 31 },
    { num: 9, name: 'September', short: 'SEP', days: 30 },
    { num: 10, name: 'October', short: 'OCT', days: 31 },
    { num: 11, name: 'November', short: 'NOV', days: 30 },
    { num: 12, name: 'December', short: 'DEC', days: 31 }
  ];

  const IFC_MONTHS = [
    { num: 1, roman: 'I', name: 'JANUARY', short: 'JAN', span: 'JAN 1 – JAN 28' },
    { num: 2, roman: 'II', name: 'FEBRUARY', short: 'FEB', span: 'JAN 29 – FEB 25' },
    { num: 3, roman: 'III', name: 'MARCH', short: 'MAR', span: 'FEB 26 – MAR 25' },
    { num: 4, roman: 'IV', name: 'APRIL', short: 'APR', span: 'MAR 26 – APR 22' },
    { num: 5, roman: 'V', name: 'MAY', short: 'MAY', span: 'APR 23 – MAY 20' },
    { num: 6, roman: 'VI', name: 'JUNE', short: 'JUN', span: 'MAY 21 – JUN 17' },
    { num: 7, roman: 'VII', name: 'SOL', short: 'SOL', span: 'JUN 18 – JUL 15' },
    { num: 8, roman: 'VIII', name: 'JULY', short: 'JUL', span: 'JUL 16 – AUG 12' },
    { num: 9, roman: 'IX', name: 'AUGUST', short: 'AUG', span: 'AUG 13 – SEP 9' },
    { num: 10, roman: 'X', name: 'SEPTEMBER', short: 'SEP', span: 'SEP 10 – OCT 7' },
    { num: 11, roman: 'XI', name: 'OCTOBER', short: 'OCT', span: 'OCT 8 – NOV 4' },
    { num: 12, roman: 'XII', name: 'NOVEMBER', short: 'NOV', span: 'NOV 5 – DEC 2' },
    { num: 13, roman: 'XIII', name: 'DECEMBER', short: 'DEC', span: 'DEC 3 – DEC 30' }
  ];

  const WEEKDAYS_SUN_FIRST = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WEEKDAYS_SHORT_SUN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const WEEKDAYS_SHORT_REAL2027 = ['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU'];

  // Exact 2027 UTC New Moons (13 total — exactly one in each of the 13 IFC months!)
  const NEW_MOONS_2027 = [
    { month: 1, day: 7, time: '20:25 UTC', utcMs: Date.UTC(2027, 0, 7, 20, 25) },
    { month: 2, day: 6, time: '15:57 UTC', utcMs: Date.UTC(2027, 1, 6, 15, 57) },
    { month: 3, day: 8, time: '09:30 UTC', utcMs: Date.UTC(2027, 2, 8, 9, 30) },
    { month: 4, day: 6, time: '23:52 UTC', utcMs: Date.UTC(2027, 3, 6, 23, 52) },
    { month: 5, day: 6, time: '10:59 UTC', utcMs: Date.UTC(2027, 4, 6, 10, 59) },
    { month: 6, day: 4, time: '19:41 UTC', utcMs: Date.UTC(2027, 5, 4, 19, 41) },
    { month: 7, day: 4, time: '03:03 UTC', utcMs: Date.UTC(2027, 6, 4, 3, 3) },
    { month: 8, day: 2, time: '10:06 UTC', utcMs: Date.UTC(2027, 7, 2, 10, 6) },
    { month: 8, day: 31, time: '17:42 UTC', utcMs: Date.UTC(2027, 7, 31, 17, 42) },
    { month: 9, day: 30, time: '02:37 UTC', utcMs: Date.UTC(2027, 8, 30, 2, 37) },
    { month: 10, day: 29, time: '13:37 UTC', utcMs: Date.UTC(2027, 9, 29, 13, 37) },
    { month: 11, day: 28, time: '03:25 UTC', utcMs: Date.UTC(2027, 10, 28, 3, 25) },
    { month: 12, day: 27, time: '20:13 UTC', utcMs: Date.UTC(2027, 11, 27, 20, 13) }
  ];

  // Exact 2027 UTC Full Moons (12 total)
  const FULL_MOONS_2027 = [
    { month: 1, day: 22, time: '12:18 UTC', name: 'Wolf Moon', utcMs: Date.UTC(2027, 0, 22, 12, 18) },
    { month: 2, day: 20, time: '23:24 UTC', name: 'Snow Moon', utcMs: Date.UTC(2027, 1, 20, 23, 24) },
    { month: 3, day: 22, time: '10:44 UTC', name: 'Worm Moon', utcMs: Date.UTC(2027, 2, 22, 10, 44) },
    { month: 4, day: 20, time: '22:28 UTC', name: 'Pink Moon', utcMs: Date.UTC(2027, 3, 20, 22, 28) },
    { month: 5, day: 20, time: '10:59 UTC', name: 'Flower Moon', utcMs: Date.UTC(2027, 4, 20, 10, 59) },
    { month: 6, day: 19, time: '00:45 UTC', name: 'Strawberry Moon', utcMs: Date.UTC(2027, 5, 19, 0, 45) },
    { month: 7, day: 18, time: '15:46 UTC', name: 'Buck Moon', utcMs: Date.UTC(2027, 6, 18, 15, 46) },
    { month: 8, day: 17, time: '07:29 UTC', name: 'Sturgeon Moon', utcMs: Date.UTC(2027, 7, 17, 7, 29) },
    { month: 9, day: 15, time: '23:04 UTC', name: 'Harvest Moon', utcMs: Date.UTC(2027, 8, 15, 23, 4) },
    { month: 10, day: 15, time: '13:48 UTC', name: 'Hunter’s Moon', utcMs: Date.UTC(2027, 9, 15, 13, 48) },
    { month: 11, day: 14, time: '03:26 UTC', name: 'Beaver Moon', utcMs: Date.UTC(2027, 10, 14, 3, 26) },
    { month: 12, day: 13, time: '16:09 UTC', name: 'Cold Moon', utcMs: Date.UTC(2027, 11, 13, 16, 9) }
  ];

  // Exact 2027 UTC Solstices & Equinoxes
  const SOLAR_EVENTS_2027 = [
    { month: 3, day: 20, time: '20:25 UTC', name: 'March Equinox', short: 'Equinox', utcMs: Date.UTC(2027, 2, 20, 20, 25) },
    { month: 6, day: 21, time: '14:11 UTC', name: 'June Solstice', short: 'Solstice', utcMs: Date.UTC(2027, 5, 21, 14, 11) },
    { month: 9, day: 23, time: '06:02 UTC', name: 'September Equinox', short: 'Equinox', utcMs: Date.UTC(2027, 8, 23, 6, 2) },
    { month: 12, day: 22, time: '02:42 UTC', name: 'December Solstice', short: 'Solstice', utcMs: Date.UTC(2027, 11, 22, 2, 42) }
  ];

  // Anchor previous/next New Moons for accurate lunar illumination on Jan 1–6 and Dec 28–31
  const PREV_NEW_MOON_2026_MS = Date.UTC(2026, 11, 9, 0, 52);
  const NEXT_NEW_MOON_2028_MS = Date.UTC(2028, 0, 26, 15, 12);
  const ALL_NEW_MOON_BRACKETS = [
    PREV_NEW_MOON_2026_MS,
    ...NEW_MOONS_2027.map((m) => m.utcMs),
    NEXT_NEW_MOON_2028_MS
  ];

  // Precompute cumulative day offsets for 2027 common year
  const CUMULATIVE_DAYS = [0];
  for (let i = 0; i < GREG_MONTHS.length; i++) {
    CUMULATIVE_DAYS.push(CUMULATIVE_DAYS[i] + GREG_MONTHS[i].days);
  }

  function dateKey(month, day) {
    return `${month}-${day}`;
  }

  // Lookup maps for O(1) astronomical event resolution
  const NEW_MOON_MAP = new Map();
  NEW_MOONS_2027.forEach((ev, idx) => {
    const doy = CUMULATIVE_DAYS[ev.month - 1] + ev.day;
    NEW_MOON_MAP.set(dateKey(ev.month, ev.day), { ...ev, index: idx + 1, doy });
  });

  const FULL_MOON_MAP = new Map();
  FULL_MOONS_2027.forEach((ev, idx) => {
    const doy = CUMULATIVE_DAYS[ev.month - 1] + ev.day;
    FULL_MOON_MAP.set(dateKey(ev.month, ev.day), { ...ev, index: idx + 1, doy });
  });

  const SOLAR_MAP = new Map();
  SOLAR_EVENTS_2027.forEach((ev) => {
    const doy = CUMULATIVE_DAYS[ev.month - 1] + ev.day;
    SOLAR_MAP.set(dateKey(ev.month, ev.day), { ...ev, doy });
  });

  // =========================================================================
  // 2. CORE CONVERSION & ASTRONOMY ENGINE (PURE FUNCTIONS)
  // =========================================================================

  function getDayOfYear2027(month, day) {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new RangeError(`Invalid Gregorian month: ${month}`);
    }
    const maxDay = GREG_MONTHS[month - 1].days;
    if (!Number.isInteger(day) || day < 1 || day > maxDay) {
      throw new RangeError(`Invalid Gregorian day ${day} for month ${month} in 2027`);
    }
    return CUMULATIVE_DAYS[month - 1] + day;
  }

  function doyToGregorian2027(doy) {
    if (!Number.isInteger(doy) || doy < 1 || doy > 365) {
      throw new RangeError(`Invalid 2027 day-of-year: ${doy}`);
    }
    for (let m = 1; m <= 12; m++) {
      if (doy <= CUMULATIVE_DAYS[m]) {
        return {
          month: m,
          day: doy - CUMULATIVE_DAYS[m - 1],
          monthName: GREG_MONTHS[m - 1].name,
          monthShort: GREG_MONTHS[m - 1].short
        };
      }
    }
    throw new Error('Unreachable DOY state');
  }

  function getLunarInfoForDate(month, day) {
    const key = dateKey(month, day);
    const exactNew = NEW_MOON_MAP.get(key) || null;
    const exactFull = FULL_MOON_MAP.get(key) || null;
    const exactSolar = SOLAR_MAP.get(key) || null;

    const noonMs = Date.UTC(2027, month - 1, day, 12, 0, 0);
    let prevMs = ALL_NEW_MOON_BRACKETS[0];
    let nextMs = ALL_NEW_MOON_BRACKETS[1];
    for (let i = 0; i < ALL_NEW_MOON_BRACKETS.length - 1; i++) {
      if (noonMs >= ALL_NEW_MOON_BRACKETS[i] && noonMs < ALL_NEW_MOON_BRACKETS[i + 1]) {
        prevMs = ALL_NEW_MOON_BRACKETS[i];
        nextMs = ALL_NEW_MOON_BRACKETS[i + 1];
        break;
      }
    }

    const cycleProgress = (noonMs - prevMs) / (nextMs - prevMs); // 0..1 (0 = New, 0.5 = Full)
    const illumination = Math.round(((1 - Math.cos(2 * Math.PI * cycleProgress)) / 2) * 100);

    let phaseName = 'Waxing Crescent';
    let glyph = '🌒';
    let shortGlyph = '☽';

    if (exactNew) {
      phaseName = 'New Moon';
      glyph = '🌑';
      shortGlyph = '○';
    } else if (exactFull) {
      phaseName = `Full Moon (${exactFull.name})`;
      glyph = '🌕';
      shortGlyph = '●';
    } else if (cycleProgress < 0.04 || cycleProgress > 0.96) {
      phaseName = 'New Moon';
      glyph = '🌑';
      shortGlyph = '○';
    } else if (cycleProgress < 0.22) {
      phaseName = 'Waxing Crescent';
      glyph = '🌒';
      shortGlyph = '☽';
    } else if (cycleProgress < 0.28) {
      phaseName = 'First Quarter';
      glyph = '🌓';
      shortGlyph = '☽';
    } else if (cycleProgress < 0.46) {
      phaseName = 'Waxing Gibbous';
      glyph = '🌔';
      shortGlyph = '☽';
    } else if (cycleProgress < 0.54) {
      phaseName = 'Full Moon';
      glyph = '🌕';
      shortGlyph = '●';
    } else if (cycleProgress < 0.72) {
      phaseName = 'Waning Gibbous';
      glyph = '🌖';
      shortGlyph = '☾';
    } else if (cycleProgress < 0.78) {
      phaseName = 'Last Quarter';
      glyph = '🌗';
      shortGlyph = '☾';
    } else {
      phaseName = 'Waning Crescent';
      glyph = '🌘';
      shortGlyph = '☾';
    }

    // Nearest 2027 New Moon or Full Moon within ±2 days
    const doy = getDayOfYear2027(month, day);
    let nearestMajor = null;
    let bestAbsDiff = 999;

    for (const nm of NEW_MOON_MAP.values()) {
      const diff = doy - nm.doy;
      if (Math.abs(diff) < bestAbsDiff) {
        bestAbsDiff = Math.abs(diff);
        nearestMajor = { type: 'New Moon', label: `New Moon #${nm.index}`, event: nm, diff };
      }
    }
    for (const fm of FULL_MOON_MAP.values()) {
      const diff = doy - fm.doy;
      if (Math.abs(diff) < bestAbsDiff) {
        bestAbsDiff = Math.abs(diff);
        nearestMajor = { type: 'Full Moon', label: fm.name, event: fm, diff };
      }
    }

    return {
      exactNew,
      exactFull,
      exactSolar,
      cycleProgress,
      illumination,
      phaseName,
      glyph,
      shortGlyph,
      nearestMajor
    };
  }

  /**
   * Convert Gregorian (month 1..12, day 1..31) to 2027 International Fixed Calendar.
   * Special support for Gregorian Feb 29 (leap-year birthday).
   */
  
  // =========================================================================
  // 1B. SINGLE-CORE I18N ENGINE (Wave 23: en, de, es)
  // =========================================================================

  function getLang() {
    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) {
      const l = document.documentElement.lang.toLowerCase();
      if (l.startsWith('de')) return 'de';
      if (l.startsWith('es')) return 'es';
    }
    return 'en';
  }

  const I18N = {
    en: {
      gregMonths: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      gregShort: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
      ifcMonths: ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'SOL', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'],
      ifcShort: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'SOL', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
      ifcSpans: [
        'JAN 1 – JAN 28', 'JAN 29 – FEB 25', 'FEB 26 – MAR 25', 'MAR 26 – APR 22',
        'APR 23 – MAY 20', 'MAY 21 – JUN 17', 'JUN 18 – JUL 15', 'JUL 16 – AUG 12',
        'AUG 13 – SEP 9', 'SEP 10 – OCT 7', 'OCT 8 – NOV 4', 'NOV 5 – DEC 2', 'DEC 3 – DEC 30'
      ],
      weekdaysSunFirst: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      weekdaysShortSun: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      weekdaysShortReal2027: ['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU'],
      yearDayName: 'YEAR DAY',
      yearDayDisplay: 'YEAR DAY',
      yearDayTag: 'DECEMBER 29 · YEAR DAY (DEC 31)',
      monthSevenLabel: 'MONTH 07 OF 13',
      day365Label: 'DAY 365 OF 365',
      lunarPhases: {
        'New Moon': 'New Moon',
        'Waxing Crescent': 'Waxing Crescent',
        'First Quarter': 'First Quarter',
        'Waxing Gibbous': 'Waxing Gibbous',
        'Full Moon': 'Full Moon',
        'Waning Gibbous': 'Waning Gibbous',
        'Last Quarter': 'Last Quarter',
        'Waning Crescent': 'Waning Crescent'
      },
      solarEvents: {
        'March Equinox': 'March Equinox',
        'June Solstice': 'June Solstice',
        'September Equinox': 'September Equinox',
        'December Solstice': 'December Solstice'
      },
      icsFilename: 'SOL-2027-Google-Apple-Calendar.ics',
      icsCalName: 'SOL-2027 · 13-Month Calendar & 13 New Moons',
      icsCalDesc: 'All 13 28-day International Fixed Calendar months\\, Month 07 SOL (Jun 18-Jul 15)\\, 13 UTC New Moons\\, 4 Solstices/Equinoxes\\, and Dec 29 Year Day.',
      icsMonthStartSummary: (mm, name, span) => `IFC Month ${mm}/13: ${name} Begins (${span})`,
      icsMonthStartDesc: (mm, name, span) => `28-day International Fixed Calendar Month ${mm} of 13 (${name}: ${span}, 2027). Explore interactive 13x28 grid: https://sol-2027.vercel.app/`,
      icsSolSpanSummary: 'MONTH 07: SOL (13th Solstice Month · Jun 18-Jul 15)',
      icsSolSpanDesc: 'Month 07 of 13 in the Cotsworth-Eastman International Fixed Calendar (Jun 18 - Jul 15, 2027), centered on the June 21 Summer Solstice with Strawberry Full Moon on SOL 2 and New Moon #7 on SOL 17.',
      icsNewMoonSummary: (idx, short, time) => `New Moon #${idx}/13 — IFC ${short} (${time})`,
      icsNewMoonDesc: (idx, mm, name, day, gName, gDay, time) => `2027 New Moon #${idx} of 13 falls inside IFC Month ${mm} (${name} ${day}) on Gregorian ${gName} ${gDay}, 2027 at ${time} (Jean Meeus UTC ephemeris).`,
      icsSolarSummary: (name, short, time) => `2027 ${name} — IFC ${short} (${time})`,
      icsSolarDesc: (name, gName, gDay, time, disp) => `${name} on Gregorian ${gName} ${gDay}, 2027 at ${time} (IFC ${disp}).`,
      icsYearDaySummary: 'YEAR DAY (IFC Dec 29 · Day 365 Outside the 7-Day Week)',
      icsYearDayDesc: 'Day 365 of 365 in the Cotsworth-Eastman International Fixed Calendar (Gregorian Dec 31, 2027). Placed outside the 7-day week as an annual global holiday resetting January 1 to Sunday forever. Learn more: https://sol-2027.vercel.app/year-day'
    },
    de: {
      gregMonths: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      gregShort: ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'],
      ifcMonths: ['JANUAR', 'FEBRUAR', 'MÄRZ', 'APRIL', 'MAI', 'JUNI', 'SOL', 'JULI', 'AUGUST', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DEZEMBER'],
      ifcShort: ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'SOL', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'],
      ifcSpans: [
        '1. JAN – 28. JAN', '29. JAN – 25. FEB', '26. FEB – 25. MÄR', '26. MÄR – 22. APR',
        '23. APR – 20. MAI', '21. MAI – 17. JUN', '18. JUN – 15. JUL', '16. JUL – 12. AUG',
        '13. AUG – 9. SEP', '10. SEP – 7. OKT', '8. OKT – 4. NOV', '5. NOV – 2. DEZ', '3. DEZ – 30. DEZ'
      ],
      weekdaysSunFirst: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
      weekdaysShortSun: ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'],
      weekdaysShortReal2027: ['FR', 'SA', 'SO', 'MO', 'DI', 'MI', 'DO'],
      yearDayName: 'JAHRESTAG',
      yearDayDisplay: 'JAHRESTAG',
      yearDayTag: '29. DEZEMBER · JAHRESTAG (31. DEZ)',
      monthSevenLabel: 'MONAT 07 VON 13',
      day365Label: 'TAG 365 VON 365',
      lunarPhases: {
        'New Moon': 'Neumond',
        'Waxing Crescent': 'Zunehmende Sichel',
        'First Quarter': 'Erstes Viertel',
        'Waxing Gibbous': 'Zunehmender Mond',
        'Full Moon': 'Vollmond',
        'Waning Gibbous': 'Abnehmender Mond',
        'Last Quarter': 'Letztes Viertel',
        'Waning Crescent': 'Abnehmende Sichel'
      },
      solarEvents: {
        'March Equinox': 'Frühlings-Tagundnachtgleiche',
        'June Solstice': 'Sommersonnenwende',
        'September Equinox': 'Herbst-Tagundnachtgleiche',
        'December Solstice': 'Wintersonnenwende'
      },
      icsFilename: 'SOL-2027-Kalender-13-Monate.ics',
      icsCalName: 'SOL-2027 · 13-Monate-Kalender & 13 Neumonde',
      icsCalDesc: 'Alle 13 28-Tage-Monate des Internationalen Fixen Kalenders\\, Monat 07 SOL (18. Juni - 15. Juli)\\, 13 UTC-Neumonde\\, 4 Sonnenwenden/Tagundnachtgleichen und der Jahrestag am 29. Dezember.',
      icsMonthStartSummary: (mm, name, span) => `IFC-Monat ${mm}/13: ${name} beginnt (${span})`,
      icsMonthStartDesc: (mm, name, span) => `28-Tage Internationaler Fixer Kalender Monat ${mm} von 13 (${name}: ${span}, 2027). Interaktives 13x28 Raster: https://sol-2027.vercel.app/de`,
      icsSolSpanSummary: 'MONAT 07: SOL (13. Sommersonnenwende-Monat · 18. Jun - 15. Jul)',
      icsSolSpanDesc: 'Monat 07 von 13 im Internationalen Fixen Kalender (18. Juni - 15. Juli 2027), zentriert um die Sommersonnenwende am 21. Juni mit Erdbeer-Vollmond auf SOL 2 und Neumond #7 auf SOL 17.',
      icsNewMoonSummary: (idx, short, time) => `Neumond #${idx}/13 — IFC ${short} (${time})`,
      icsNewMoonDesc: (idx, mm, name, day, gName, gDay, time) => `2027 Neumond #${idx} von 13 fällt in IFC-Monat ${mm} (${name} ${day}) am gregorianischen ${gDay}. ${gName} 2027 um ${time} (Jean Meeus UTC Ephemeride).`,
      icsSolarSummary: (name, short, time) => `2027 ${name} — IFC ${short} (${time})`,
      icsSolarDesc: (name, gName, gDay, time, disp) => `${name} am gregorianischen ${gDay}. ${gName} 2027 um ${time} (IFC ${disp}).`,
      icsYearDaySummary: 'JAHRESTAG (IFC 29. Dez · Tag 365 außerhalb der 7-Tage-Woche)',
      icsYearDayDesc: 'Tag 365 von 365 im Internationalen Fixen Kalender (gregorianisch 31. Dezember 2027). Feiertag außerhalb des Wochentagszyklus, damit jedes Jahr am Sonntag beginnt. Mehr erfahren: https://sol-2027.vercel.app/year-day'
    },
    es: {
      gregMonths: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
      gregShort: ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'],
      ifcMonths: ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'SOL', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'],
      ifcShort: ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'SOL', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'],
      ifcSpans: [
        '1 ENE – 28 ENE', '29 ENE – 25 FEB', '26 FEB – 25 MAR', '26 MAR – 22 ABR',
        '23 ABR – 20 MAY', '21 MAY – 17 JUN', '18 JUN – 15 JUL', '16 JUL – 12 AGO',
        '13 AGO – 9 SEP', '10 SEP – 7 OCT', '8 OCT – 4 NOV', '5 NOV – 2 DIC', '3 DIC – 30 DIC'
      ],
      weekdaysSunFirst: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
      weekdaysShortSun: ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SÁ'],
      weekdaysShortReal2027: ['VI', 'SÁ', 'DO', 'LU', 'MA', 'MI', 'JU'],
      yearDayName: 'DÍA DEL AÑO',
      yearDayDisplay: 'DÍA DEL AÑO',
      yearDayTag: '29 DE DICIEMBRE · DÍA DEL AÑO (31 DIC)',
      monthSevenLabel: 'MES 07 DE 13',
      day365Label: 'DÍA 365 DE 365',
      lunarPhases: {
        'New Moon': 'Luna Nueva',
        'Waxing Crescent': 'Creciente Cóncava',
        'First Quarter': 'Cuarto Creciente',
        'Waxing Gibbous': 'Creciente Gibosa',
        'Full Moon': 'Luna Llena',
        'Waning Gibbous': 'Menguante Gibosa',
        'Last Quarter': 'Cuarto Menguante',
        'Waning Crescent': 'Menguante Cóncava'
      },
      solarEvents: {
        'March Equinox': 'Equinoccio de Marzo',
        'June Solstice': 'Solsticio de Junio',
        'September Equinox': 'Equinoccio de Septiembre',
        'December Solstice': 'Solsticio de Diciembre'
      },
      icsFilename: 'SOL-2027-Calendario-13-Meses.ics',
      icsCalName: 'SOL-2027 · Calendario de 13 Meses y 13 Lunas Nuevas',
      icsCalDesc: 'Los 13 meses de 28 días del Calendario Fijo Internacional\\, Mes 07 SOL (18 jun - 15 jul)\\, 13 Lunas Nuevas UTC\\, 4 Solsticios/Equinoccios y el Día del Año (29 dic).',
      icsMonthStartSummary: (mm, name, span) => `Mes IFC ${mm}/13: Inicia ${name} (${span})`,
      icsMonthStartDesc: (mm, name, span) => `Mes de 28 días del Calendario Fijo Internacional ${mm} de 13 (${name}: ${span}, 2027). Explora la matriz 13x28 interactiva: https://sol-2027.vercel.app/es`,
      icsSolSpanSummary: 'MES 07: SOL (13º Mes del Solsticio · 18 jun - 15 jul)',
      icsSolSpanDesc: 'Mes 07 de 13 del Calendario Fijo Internacional (18 de junio - 15 de julio de 2027), centrado en el solsticio de verano del 21 de junio con Luna Llena de Fresa en SOL 2 y Luna Nueva #7 en SOL 17.',
      icsNewMoonSummary: (idx, short, time) => `Luna Nueva #${idx}/13 — IFC ${short} (${time})`,
      icsNewMoonDesc: (idx, mm, name, day, gName, gDay, time) => `La Luna Nueva 2027 #${idx} de 13 cae en el mes IFC ${mm} (${name} ${day}) el ${gDay} de ${gName} de 2027 a las ${time} (efemérides UTC de Jean Meeus).`,
      icsSolarSummary: (name, short, time) => `2027 ${name} — IFC ${short} (${time})`,
      icsSolarDesc: (name, gName, gDay, time, disp) => `${name} el ${gDay} de ${gName} de 2027 a las ${time} (IFC ${disp}).`,
      icsYearDaySummary: 'DÍA DEL AÑO (IFC 29 Dic · Día 365 fuera del ciclo semanal)',
      icsYearDayDesc: 'Día 365 de 365 en el Calendario Fijo Internacional Cotsworth-Eastman (gregoriano 31 de diciembre de 2027). Fiesta mundial fuera de los 7 días que reinicia el 1 de enero en domingo. Más info: https://sol-2027.vercel.app/year-day'
    }
  };

  function gregorianToIFC(month, day, langOpt) {
    const lang = langOpt || getLang();
    const dict = I18N[lang] || I18N.en;

    // Handle Leaplings (Feb 29) gracefully with exact Cotsworth-Eastman rules
    if (month === 2 && day === 29) {
      const ifcMeta = {
        num: 3,
        roman: 'III',
        name: dict.ifcMonths[2],
        short: dict.ifcShort[2],
        span: dict.ifcSpans[2]
      };
      return {
        lang,
        isLeapDayInput: true,
        isYearDay: false,
        isSol: false,
        isGregorianFirst: false,
        gregMonth: 2,
        gregDay: 29,
        gregMonthName: dict.gregMonths[1],
        gregMonthShort: dict.gregShort[1],
        gregLabel: lang === 'de' ? `29. ${dict.gregMonths[1]} 2028` : lang === 'es' ? `29 ${dict.gregMonths[1]} 2028` : `${dict.gregMonths[1]} 29, 2028`,
        doy: 60,
        doyTotal: 366,
        ifcMonthIndex: 2,
        ifcMonthNumber: 3,
        ifcMonthRoman: 'III',
        ifcMonthName: dict.ifcMonths[2],
        ifcMonthShort: dict.ifcShort[2],
        ifcMonthSpan: dict.ifcSpans[2],
        ifcDay: 4,
        displayDate: `${dict.ifcMonths[2]} 4`,
        displayShort: `${dict.ifcShort[2]} 4`,
        realWeekday2027: '—',
        realWeekdayShort2027: '—',
        perpetualWeekday: dict.weekdaysSunFirst[3], // Wednesday
        perpetualWeekdayShort: dict.weekdaysShortSun[3],
        monthShifted: true,
        astro: {
          exactNew: null,
          exactFull: null,
          exactSolar: null,
          cycleProgress: 0.25,
          illumination: 50,
          phaseName: lang === 'de' ? 'Schaltjahr-Zyklus' : lang === 'es' ? 'Ciclo Bisiesto' : 'Leap Year Cycle',
          glyph: '✦',
          shortGlyph: '✦',
          nearestMajor: null
        },
        subtitle: lang === 'de'
          ? 'In Schaltjahren ist der 29. Februar Tag 60 von 366 — permanent auf IFC 4. März.'
          : lang === 'es'
          ? 'En años bisiestos, el 29 de febrero es el día 60 de 366 — fijo en IFC 4 de Marzo.'
          : 'In leap years (such as 2028), Gregorian Feb 29 is Day 60 of 366 — fixed forever on IFC March 4.',
        personalFact: lang === 'de'
          ? 'Schaltjahr-Fakt: Im IFC wird der 29. Feb zu 4. März (immer Mittwoch!) — während der IFC seinen eigenen Schalttag am 29. Juni einfügt!'
          : lang === 'es'
          ? 'Dato Bisiesto: En el IFC, el 29 de feb pasa al 4 de marzo (¡siempre miércoles!) — ¡mientras el IFC añade su día bisiesto el 29 de junio!'
          : 'Rare Leapling Fact: On the International Fixed Calendar, Feb 29 becomes March 4 (always a Wednesday!) — while the IFC inserts its own timeless Leap Day at JUNE 29, completely outside the 7-day week!'
      };
    }

    const doy = getDayOfYear2027(month, day);
    const gregMonthName = dict.gregMonths[month - 1];
    const gregMonthShort = dict.gregShort[month - 1];
    const utcDate = new Date(Date.UTC(2027, month - 1, day));
    const realWdIdx = utcDate.getUTCDay(); // 0=Sun..6=Sat
    const realWeekday2027 = dict.weekdaysSunFirst[realWdIdx];
    const realWeekdayShort2027 = dict.weekdaysShortSun[realWdIdx];
    const rawAstro = getLunarInfoForDate(month, day);
    const localizedPhaseName = dict.lunarPhases[rawAstro.phaseName] || rawAstro.phaseName;
    const astro = Object.assign({}, rawAstro, { phaseName: localizedPhaseName });

    if (doy === 365) {
      return {
        lang,
        isLeapDayInput: false,
        isYearDay: true,
        isSol: false,
        isGregorianFirst: false,
        gregMonth: 12,
        gregDay: 31,
        gregMonthName,
        gregMonthShort,
        gregLabel: lang === 'de' ? `31. ${gregMonthName} 2027` : lang === 'es' ? `31 ${gregMonthName} 2027` : `${gregMonthName} 31, 2027`,
        doy: 365,
        doyTotal: 365,
        ifcMonthIndex: 12,
        ifcMonthNumber: 13,
        ifcMonthRoman: 'XIII',
        ifcMonthName: dict.ifcMonths[12],
        ifcMonthShort: dict.ifcShort[12],
        ifcMonthSpan: dict.yearDayTag,
        ifcDay: 29,
        displayDate: dict.yearDayDisplay,
        displayShort: `DEC 29 · ${dict.yearDayName}`,
        realWeekday2027,
        realWeekdayShort2027,
        perpetualWeekday: lang === 'de' ? 'Außerhalb der 7-Tage-Woche' : lang === 'es' ? 'Fuera de la semana de 7 días' : 'Outside the 7-Day Week',
        perpetualWeekdayShort: 'NONE',
        monthShifted: false,
        astro,
        subtitle: lang === 'de'
          ? '29. Dezember — Der 365. Tag steht außerhalb der 7-Tage-Woche als weltweiter Feiertag.'
          : lang === 'es'
          ? '29 de diciembre — El día 365 se sitúa fuera de la semana de 7 días como festivo mundial.'
          : 'December 29 — The 365th day stands outside the 7-day week as an annual global holiday.',
        personalFact: lang === 'de'
          ? 'Du hast am JAHRESTAG Geburtstag (29. Dezember) — der 1-von-365 Feiertag außerhalb der Woche, der jedes Jahr an einem Sonntag starten lässt!'
          : lang === 'es'
          ? '¡Naciste en el DÍA DEL AÑO (29 de diciembre) — el día 1 en 365 fuera de la semana que hace que cada año comience en domingo para siempre!'
          : 'You were born on YEAR DAY (December 29) — the 1-in-365 timeless day outside the 7-day week that keeps every year starting on Sunday forever!'
      };
    }

    const ifcMonthIndex = Math.floor((doy - 1) / 28); // 0..12
    const ifcDay = ((doy - 1) % 28) + 1; // 1..28
    const ifcMonthName = dict.ifcMonths[ifcMonthIndex];
    const ifcMonthShort = dict.ifcShort[ifcMonthIndex];
    const ifcMonthSpan = dict.ifcSpans[ifcMonthIndex];
    const isSol = ifcMonthIndex === 6;
    const perpetualWdIdx = (ifcDay - 1) % 7;
    const perpetualWeekday = dict.weekdaysSunFirst[perpetualWdIdx];
    const perpetualWeekdayShort = dict.weekdaysShortSun[perpetualWdIdx];
    const monthShifted = gregMonthName.toUpperCase() !== ifcMonthName;

    const result = {
      lang,
      isLeapDayInput: false,
      isYearDay: false,
      isSol,
      isGregorianFirst: day === 1,
      gregMonth: month,
      gregDay: day,
      gregMonthName,
      gregMonthShort,
      gregLabel: lang === 'de' ? `${day}. ${gregMonthName} 2027` : lang === 'es' ? `${day} ${gregMonthName} 2027` : `${gregMonthName} ${day}, 2027`,
      doy,
      doyTotal: 365,
      ifcMonthIndex,
      ifcMonthNumber: ifcMonthIndex + 1,
      ifcMonthRoman: ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII'][ifcMonthIndex],
      ifcMonthName,
      ifcMonthShort,
      ifcMonthSpan,
      ifcDay,
      displayDate: `${ifcMonthName} ${ifcDay}`,
      displayShort: `${ifcMonthShort} ${ifcDay}`,
      realWeekday2027,
      realWeekdayShort2027,
      perpetualWeekday,
      perpetualWeekdayShort,
      monthShifted,
      astro,
      subtitle: '',
      personalFact: ''
    };

    result.subtitle = buildSubtitle(result, lang);
    result.personalFact = buildPersonalFact(result, lang);
    return result;
  }

  function ifcToGregorian2027(ifcMonthNumber, ifcDay) {
    if (ifcMonthNumber === 13 && ifcDay === 29) {
      return gregorianToIFC(12, 31);
    }
    if (ifcMonthNumber < 1 || ifcMonthNumber > 13 || ifcDay < 1 || ifcDay > 28) {
      throw new RangeError(`Invalid IFC date: Month ${ifcMonthNumber}, Day ${ifcDay}`);
    }
    const doy = (ifcMonthNumber - 1) * 28 + ifcDay;
    const g = doyToGregorian2027(doy);
    return gregorianToIFC(g.month, g.day);
  }

  function buildSubtitle(r, langOpt) {
    const lang = langOpt || (r && r.lang) || getLang();
    if (lang === 'de') {
      if (r.isSol) return 'Monat 07 von 13 — Der vergessene Sommersonnenwende-Monat, eingefügt zwischen Juni und Juli.';
      if (r.ifcMonthNumber === 1 && r.ifcDay <= 28) return 'Monat 01 von 13 — Die einzige 28-Tage-Spanne, in der Gregorianischer und Fixer Kalender 1-zu-1 übereinstimmen.';
      if (r.monthShifted) return `Monat ${String(r.ifcMonthNumber).padStart(2, '0')} von 13 — Dein Datum wechselt von Gregorianisch ${r.gregMonthName} zu IFC ${r.ifcMonthName}.`;
      return `Monat ${String(r.ifcMonthNumber).padStart(2, '0')} von 13 — Behält den Namen ${r.ifcMonthName}, permanent an einem ${r.perpetualWeekday}.`;
    }
    if (lang === 'es') {
      if (r.isSol) return 'Mes 07 de 13 — El mes olvidado del solsticio de verano, insertado entre junio y julio.';
      if (r.ifcMonthNumber === 1 && r.ifcDay <= 28) return 'Mes 01 de 13 — El único período de 28 días donde el calendario gregoriano y el fijo coinciden 1 a 1.';
      if (r.monthShifted) return `Mes ${String(r.ifcMonthNumber).padStart(2, '0')} de 13 — Tu fecha pasa del gregoriano ${r.gregMonthName} al IFC ${r.ifcMonthName}.`;
      return `Mes ${String(r.ifcMonthNumber).padStart(2, '0')} de 13 — Conserva el nombre ${r.ifcMonthName}, fijado en un perpetuo ${r.perpetualWeekday}.`;
    }
    if (r.isSol) {
      return 'Month 7 of 13 — The Forgotten Summer Solstice Month placed cleanly between June and July.';
    }
    if (r.ifcMonthNumber === 1 && r.ifcDay <= 28) {
      return 'Month 1 of 13 — The only 28-day span where Gregorian and International Fixed dates align 1-to-1.';
    }
    if (r.monthShifted) {
      return `Month ${r.ifcMonthNumber} of 13 — Your date shifts from Gregorian ${r.gregMonthName} into IFC ${r.ifcMonthName}.`;
    }
    return `Month ${r.ifcMonthNumber} of 13 — Keeps the ${r.ifcMonthName} name, now locked on a perpetual ${r.perpetualWeekday}.`;
  }

  function buildPersonalFact(r, langOpt) {
    const lang = langOpt || (r && r.lang) || getLang();
    const parts = [];

    if (lang === 'de') {
      if (r.astro.exactSolar) {
        parts.push(`Exakte Sonnenwende! Dein Datum fällt auf die 2027 ${r.astro.exactSolar.name} (${r.astro.exactSolar.time}) — direkt auf ${r.displayDate}.`);
      }
      if (r.isSol) {
        parts.push(`Du bist in SOL gelandet — den geheimen 13. Monat! Nur 28 Tage im Jahr (18. Juni – 15. Juli, ca. 7,7 % der Menschen) gehören zu Monat 7.`);
      } else if (r.isGregorianFirst) {
        parts.push(`Treppen-Meilenstein: Dein Geburtstag ist einer der 12 gregorianischen Monatsersten, die die diagonale Treppe im 13×28-Kalender bilden!`);
      } else if (r.ifcMonthNumber === 1) {
        parts.push(`Fester Anker: Der 1.–28. Januar sind die einzigen 28 Tage im Jahr, deren Monats- und Tagesnummer in beiden Kalendern identisch bleiben.`);
      } else if (r.monthShifted) {
        parts.push(`Monats-Wanderer: Im echten 28-Tage-Raster wandert der ${r.gregDay}. ${r.gregMonthName} in Monat ${r.ifcMonthNumber} (${r.ifcMonthName}) — jedes Jahr an einem ${r.perpetualWeekday}.`);
      }
      if (r.astro.exactNew) {
        parts.push(`2027 Mond-Synchronität: Fällt exakt auf Neumond #${r.astro.exactNew.index} von 13 (${r.astro.exactNew.time}) — jeder IFC-Monat hat genau einen Neumond!`);
      } else if (parts.length < 2) {
        const pct = ((r.doy / 365) * 100).toFixed(1);
        parts.push(`Tag ${r.doy} von 365 (${pct}% von 2027). Im IFC ist dein Geburtstag permanent ein ${r.perpetualWeekday}.`);
      }
      return parts.slice(0, 2).join(' ');
    }

    if (lang === 'es') {
      if (r.astro.exactSolar) {
        parts.push(`¡Alineación Solar Exacta! Tu fecha coincide con el ${r.astro.exactSolar.name} de 2027 (${r.astro.exactSolar.time}) — justo en ${r.displayDate}.`);
      }
      if (r.isSol) {
        parts.push(`¡Perteneces a SOL — el 13º mes secreto! Solo 28 días del año (18 jun – 15 jul, ~7,7% de la población) pertenecen al Mes 7.`);
      } else if (r.isGregorianFirst) {
        parts.push(`Hito en Escalera: ¡Tu cumpleaños es uno de los 12 primeros de mes gregorianos que forman la icónica escalera diagonal en la cuadrícula 13×28!`);
      } else if (r.ifcMonthNumber === 1) {
        parts.push(`Fecha Ancla: El 1 al 28 de enero son los únicos 28 días del año cuyo número de mes y día permanecen idénticos en ambos calendarios.`);
      } else if (r.monthShifted) {
        parts.push(`Migración Mensual: En la cuadrícula de 28 días, el ${r.gregDay} de ${r.gregMonthName} migra al Mes ${r.ifcMonthNumber} (${r.ifcMonthName}) — y cae en ${r.perpetualWeekday} para siempre.`);
      }
      if (r.astro.exactNew) {
        parts.push(`Sincronía Lunar 2027: Cae exactamente en la Luna Nueva #${r.astro.exactNew.index} de 13 (${r.astro.exactNew.time}) — ¡cada mes IFC tiene exactamente una Luna Nueva!`);
      } else if (parts.length < 2) {
        const pct = ((r.doy / 365) * 100).toFixed(1);
        parts.push(`Día ${r.doy} de 365 (${pct}% del año 2027). En el IFC perpetuo, tu cumpleaños siempre es un ${r.perpetualWeekday}.`);
      }
      return parts.slice(0, 2).join(' ');
    }

    if (r.astro.exactSolar) {
      parts.push(
        `Exact Solar Alignment! Your date lands on the 2027 ${r.astro.exactSolar.name} (${r.astro.exactSolar.time}) — right on ${r.displayDate}.`
      );
    }

    if (r.isSol) {
      parts.push(
        `You shifted into SOL — the secret 13th month! Only 28 days of the year (Jun 18 – Jul 15, ~7.7% of people) belong to Month 7.`
      );
    } else if (r.isGregorianFirst) {
      parts.push(
        `Staircase Landmark: Your birthday is one of the 12 Gregorian 1sts that form the iconic diagonal staircase across the 13×28 calendar!`
      );
    } else if (r.ifcMonthNumber === 1) {
      parts.push(
        `Rare Anchor Date: January 1–28 are the only 28 days of the year whose month AND day number stay identical between both calendars.`
      );
    } else if (!r.monthShifted && r.ifcMonthNumber > 7) {
      parts.push(
        `Post-SOL Survivor: Even though SOL pushed your month from #${r.gregMonth} to Month ${r.ifcMonthNumber} of 13, your birthday still lands inside ${r.ifcMonthName}!`
      );
    } else if (r.monthShifted) {
      parts.push(
        `Month Hopper: On a true 28-day grid, ${r.gregMonthName} ${r.gregDay} migrates into Month ${r.ifcMonthNumber} (${r.ifcMonthName}) — and falls on a ${r.perpetualWeekday} every single year forever.`
      );
    }

    // Add 2027 exact or within-2-days New/Full Moon fact!
    if (r.astro.exactNew) {
      parts.push(
        `2027 Lunar Sync: Lands directly on New Moon #${r.astro.exactNew.index} of 13 (${r.astro.exactNew.time}) — every 2027 IFC month holds exactly one New Moon!`
      );
    } else if (r.astro.exactFull) {
      parts.push(
        `2027 Lunar Sync: Lands directly on the ${r.astro.exactFull.name} Full Moon (${r.astro.exactFull.time})!`
      );
    } else if (r.astro.nearestMajor && Math.abs(r.astro.nearestMajor.diff) <= 2) {
      const absD = Math.abs(r.astro.nearestMajor.diff);
      const dir = r.astro.nearestMajor.diff < 0 ? 'before' : 'after';
      const plural = absD === 1 ? 'day' : 'days';
      const evLabel =
        r.astro.nearestMajor.type === 'New Moon'
          ? `a 2027 New Moon (${r.astro.nearestMajor.event.time})`
          : `the 2027 ${r.astro.nearestMajor.label} Full Moon (${r.astro.nearestMajor.event.time})`;
      parts.push(`2027 Lunar Sync: Falls just ${absD} ${plural} ${dir} ${evLabel}!`);
    } else if (parts.length < 2) {
      const pct = ((r.doy / 365) * 100).toFixed(1);
      parts.push(
        `Day ${r.doy} of 365 (${pct}% through 2027). In Perpetual IFC, your birthday is permanently a ${r.perpetualWeekday}.`
      );
    }

    return parts.slice(0, 2).join(' ');
  }

  function formatShareCopy(r, siteUrl, langOpt) {
    const lang = langOpt || (r && r.lang) || getLang();
    const cleanUrl = siteUrl || 'https://sol-2027.vercel.app';
    const dict = I18N[lang] || I18N.en;
    const gMonthName = (r.gregMonth && dict.gregMonths[r.gregMonth - 1] ? dict.gregMonths[r.gregMonth - 1] : r.gregMonthName).toLowerCase();
    const perpWd = (r.perpetualWeekday ? r.perpetualWeekday : '').toLowerCase();

    if (lang === 'de') {
      if (r.isYearDay) {
        return `der 31. dezember hat im 13-monate-kalender von kodak (den sie 61 jahre lang nutzten) nicht mal einen wochentag — es ist der jahrestag. ziemlich verrückt: ${cleanUrl}/de?m=12&d=31`;
      }
      if (r.isSol) {
        return `anscheinend ist der ${r.gregDay}. ${gMonthName} im 13-monate-kalender von kodak (den sie 61 jahre lang nutzten) gar kein ${gMonthName} — sondern ${r.displayDate}. schau mal ob dein geburtstag gewandert ist: ${cleanUrl}/de?m=${r.gregMonth}&d=${r.gregDay}`;
      }
      if (r.isLeapDayInput) {
        return `der 29. februar wird im 13-monate-kalender von kodak permanent zum 4. märz (immer mittwoch!). spannender rabbit hole: ${cleanUrl}/de?m=2&d=29`;
      }
      return `im 13-monate-kalender von kodak (13 gleiche monate mit je 28 tagen) wird der ${r.gregDay}. ${gMonthName} zu ${r.displayDate} — immer an einem ${perpWd}. spannender rabbit hole: ${cleanUrl}/de?m=${r.gregMonth}&d=${r.gregDay}`;
    }
    if (lang === 'es') {
      if (r.isYearDay) {
        return `el 31 de diciembre ni siquiera tiene día de la semana en el calendario de 13 meses que kodak usó 61 años — es el Día del Año. una locura: ${cleanUrl}/es?m=12&d=31`;
      }
      if (r.isSol) {
        return `al parecer el ${r.gregDay} de ${gMonthName} ni siquiera es ${gMonthName} en el calendario de 13 meses que kodak usó durante 61 años — es ${r.displayDate}. mira si tu cumpleaños se movió: ${cleanUrl}/es?m=${r.gregMonth}&d=${r.gregDay}`;
      }
      if (r.isLeapDayInput) {
        return `el 29 de febrero pasa al 4 de marzo en el calendario de 13 meses que kodak usó 61 años (¡siempre miércoles!). curioso rabbit hole: ${cleanUrl}/es?m=2&d=29`;
      }
      return `en el calendario de 13 meses de kodak (13 meses iguales de 28 días), el ${r.gregDay} de ${gMonthName} pasa a ser ${r.displayDate} — siempre en ${perpWd}. curioso rabbit hole: ${cleanUrl}/es?m=${r.gregMonth}&d=${r.gregDay}`;
    }
    if (r.isYearDay) {
      return `dec 31 doesn't even have a weekday on the 13-month calendar kodak used for 61 years — it's Year Day. wild: ${cleanUrl}/?m=12&d=31`;
    }
    if (r.isSol) {
      return `apparently ${gMonthName} ${r.gregDay} isn't even ${gMonthName} on the 13-month calendar kodak used for 61 years — it's ${r.displayDate}. check if your birthday moved: ${cleanUrl}/?m=${r.gregMonth}&d=${r.gregDay}`;
    }
    if (r.isLeapDayInput) {
      return `feb 29 becomes march 4 on the 13-month calendar kodak used for 61 years (always a wednesday!). weird rabbit hole: ${cleanUrl}/?m=2&d=29`;
    }
    return `on kodak's 13-month calendar (13 equal 28-day months), ${gMonthName} ${r.gregDay} becomes ${r.displayDate} — always a ${perpWd}. weird rabbit hole: ${cleanUrl}/?m=${r.gregMonth}&d=${r.gregDay}`;
  }

  function getAllDays2027() {
    const days = [];
    for (let doy = 1; doy <= 365; doy++) {
      const g = doyToGregorian2027(doy);
      days.push(gregorianToIFC(g.month, g.day));
    }
    return days;
  }

  // =========================================================================
  // 2B. RFC 5545 .ICS CALENDAR GENERATOR & HOLIDAY CUTOFF COUNTDOWN
  // =========================================================================

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatICSDate(year, month, day) {
    return `${year}${pad2(month)}${pad2(day)}`;
  }

  function formatICSDateNextDay(year, month, day) {
    const dt = new Date(Date.UTC(year, month - 1, day + 1));
    return `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}`;
  }

  function formatICSUTC(utcMs) {
    const dt = new Date(utcMs);
    return (
      `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}` +
      `T${pad2(dt.getUTCHours())}${pad2(dt.getUTCMinutes())}${pad2(dt.getUTCSeconds())}Z`
    );
  }

  function escapeICSText(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  function foldICSLine(line) {
    const utf8Len = (s) => {
      if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s).length;
      return unescape(encodeURIComponent(s)).length;
    };
    if (utf8Len(line) <= 75) return line;
    const chunks = [];
    let current = '';
    for (const ch of line) {
      const limit = chunks.length === 0 ? 75 : 74;
      if (utf8Len(current + ch) > limit) {
        chunks.push(current);
        current = ch;
      } else {
        current += ch;
      }
    }
    if (current) chunks.push(current);
    return chunks.map((c, idx) => (idx === 0 ? c : ` ${c}`)).join('\r\n');
  }

  function generateICS2027(arg1 = {}, arg2) {
    let opts = {};
    let selectedResult = null;
    if (arg1 && typeof arg1 === 'object') {
      if (arg1.displayDate || arg1.ifcMonthNumber || arg1.isYearDay) {
        selectedResult = arg1;
        opts.lang = arg2 || selectedResult.lang || getLang();
      } else {
        opts = arg1;
        selectedResult = opts.selectedResult || null;
      }
    } else if (typeof arg1 === 'string') {
      opts.lang = arg1;
    }
    const dtstamp = opts.dtstamp || formatICSUTC(Date.now());
    const lang = opts.lang || getLang();
    const dict = I18N[lang] || I18N.en;
    const prodidLang = lang.toUpperCase();
    const siteUrl = lang === 'de' ? 'https://sol-2027.vercel.app/de' : lang === 'es' ? 'https://sol-2027.vercel.app/es' : 'https://sol-2027.vercel.app/';

    if (!selectedResult) {
      try {
        if (typeof state !== 'undefined' && state && state.currentResult) {
          selectedResult = state.currentResult;
        }
      } catch (_) {}
      if (!selectedResult) {
        selectedResult = gregorianToIFC(7, 1, lang);
      }
    }

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//SOL-2027//International Fixed Calendar 2027//${prodidLang}`,
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${dict.icsCalName}`,
      `X-WR-CALDESC:${dict.icsCalDesc}`,
      'X-WR-TIMEZONE:UTC'
    ];

    function pushEvent(ev) {
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${ev.uid}`);
      lines.push(`DTSTAMP:${dtstamp}`);
      lines.push(ev.dtstart);
      lines.push(ev.dtend);
      lines.push(`SUMMARY:${escapeICSText(ev.summary)}`);
      lines.push(`DESCRIPTION:${escapeICSText(ev.description)}`);
      lines.push(`URL:${ev.url || 'https://sol-2027.vercel.app/'}`);
      lines.push('TRANSP:TRANSPARENT');
      lines.push('STATUS:CONFIRMED');
      if (ev.categories) lines.push(`CATEGORIES:${escapeICSText(ev.categories)}`);
      lines.push('END:VEVENT');
    }

    // 1. All 13 2027 IFC Month Starts (Jan 1 .. Dec 3)
    for (let m = 1; m <= 13; m++) {
      const doy = (m - 1) * 28 + 1;
      const g = doyToGregorian2027(doy);
      const mm = pad2(m);
      pushEvent({
        uid: `sol2027-ifc-month-${mm}-start@sol-2027.vercel.app`,
        dtstart: `DTSTART;VALUE=DATE:${formatICSDate(2027, g.month, g.day)}`,
        dtend: `DTEND;VALUE=DATE:${formatICSDateNextDay(2027, g.month, g.day)}`,
        summary: dict.icsMonthStartSummary(mm, dict.ifcMonths[m - 1], dict.ifcSpans[m - 1]),
        description: dict.icsMonthStartDesc(mm, dict.ifcMonths[m - 1], dict.ifcSpans[m - 1]),
        url: siteUrl,
        categories: 'SOL-2027,International Fixed Calendar'
      });
    }

    // 2. Month 07: SOL Full 28-Day Span (Jun 18 - Jul 15, 2027)
    pushEvent({
      uid: 'sol2027-month07-sol-span@sol-2027.vercel.app',
      dtstart: 'DTSTART;VALUE=DATE:20270618',
      dtend: 'DTEND;VALUE=DATE:20270716',
      summary: dict.icsSolSpanSummary,
      description: dict.icsSolSpanDesc,
      url: `${siteUrl}cycle-syncing`,
      categories: 'SOL-2027,Month 07 SOL'
    });

    // 3. All 13 2027 New Moons matching app.js exact UTC timestamps
    NEW_MOONS_2027.forEach((nm, idx) => {
      const conv = gregorianToIFC(nm.month, nm.day, lang);
      const numStr = pad2(idx + 1);
      pushEvent({
        uid: `sol2027-new-moon-${numStr}@sol-2027.vercel.app`,
        dtstart: `DTSTART:${formatICSUTC(nm.utcMs)}`,
        dtend: `DTEND:${formatICSUTC(nm.utcMs + 30 * 60 * 1000)}`,
        summary: dict.icsNewMoonSummary(idx + 1, conv.displayShort, nm.time),
        description: dict.icsNewMoonDesc(idx + 1, pad2(conv.ifcMonthNumber), conv.ifcMonthName, conv.ifcDay, conv.gregMonthName, conv.gregDay, nm.time),
        url: `${siteUrl}moons`,
        categories: 'SOL-2027,13 New Moons,Astronomy'
      });
    });

    // 4. 4 Solstices & Equinoxes
    SOLAR_EVENTS_2027.forEach((ev, idx) => {
      const conv = gregorianToIFC(ev.month, ev.day, lang);
      const evName = dict.solarEvents[ev.name] || ev.name;
      pushEvent({
        uid: `sol2027-solar-${idx + 1}@sol-2027.vercel.app`,
        dtstart: `DTSTART:${formatICSUTC(ev.utcMs)}`,
        dtend: `DTEND:${formatICSUTC(ev.utcMs + 30 * 60 * 1000)}`,
        summary: dict.icsSolarSummary(evName, conv.displayShort, ev.time),
        description: dict.icsSolarDesc(evName, conv.gregMonthName, conv.gregDay, ev.time, conv.displayDate),
        url: `${siteUrl}moons`,
        categories: 'SOL-2027,Solstices and Equinoxes'
      });
    });

    // 5. Dec 29 Year Day (Gregorian 2027-12-31)
    pushEvent({
      uid: 'sol2027-year-day-dec29@sol-2027.vercel.app',
      dtstart: 'DTSTART;VALUE=DATE:20271231',
      dtend: 'DTEND;VALUE=DATE:20280101',
      summary: dict.icsYearDaySummary,
      description: dict.icsYearDayDesc,
      url: `${siteUrl}year-day`,
      categories: 'SOL-2027,Year Day'
    });

    // 6. Event #33: Personalized 13-Month Birthday for selected converter date
    let bdaySummary = '';
    let bdayStart = '';
    let bdayEnd = '';
    let bdayDesc = '';

    if (selectedResult.isYearDay) {
      bdaySummary = lang === 'de'
        ? 'MEIN 13-MONATE-GEBURTSTAG: JAHRESTAG (31. Dezember 2027)'
        : lang === 'es'
        ? 'MI CUMPLEAÑOS DE 13 MESES: DÍA DEL AÑO (31 diciembre 2027)'
        : 'MY 13-MONTH BIRTHDAY: YEAR DAY (Dec 31, 2027)';
      bdayStart = 'DTSTART;VALUE=DATE:20271231';
      bdayEnd = 'DTEND;VALUE=DATE:20280101';
      bdayDesc = lang === 'de'
        ? `Dein 13-Monate-Geburtstag im IFC ist der zeitlose Jahrestag am 29. Dezember (gregorianisch 31. Dez 2027). Karte ansehen: ${siteUrl}?m=12&d=31`
        : lang === 'es'
        ? `Tu cumpleaños de 13 meses en el IFC es el Día del Año (29 de diciembre, gregoriano 31 dic 2027). Ver tarjeta: ${siteUrl}?m=12&d=31`
        : `Your 13-month birthday is Year Day (Dec 29, Gregorian Dec 31, 2027). View card: ${siteUrl}?m=12&d=31`;
    } else if (selectedResult.isLeapDayInput) {
      bdaySummary = lang === 'de'
        ? 'MEIN 13-MONATE-GEBURTSTAG: 4. MÄRZ (29. Feb Schalttag)'
        : lang === 'es'
        ? 'MI CUMPLEAÑOS DE 13 MESES: 4 DE MARZO (29 feb bisiesto)'
        : 'MY 13-MONTH BIRTHDAY: MARCH 4 (Feb 29 Leap Day)';
      bdayStart = 'DTSTART;VALUE=DATE:20270228';
      bdayEnd = 'DTEND;VALUE=DATE:20270301';
      bdayDesc = lang === 'de'
        ? `Schaltjahr-Geburtstag: Im IFC fest auf 4. März (immer Mittwoch!). Karte: ${siteUrl}?m=2&d=29`
        : lang === 'es'
        ? `Cumpleaños bisiesto: en IFC cae siempre en 4 de marzo (¡miércoles!). Tarjeta: ${siteUrl}?m=2&d=29`
        : `Leap day birthday: fixed on IFC March 4 (always a Wednesday!). Card: ${siteUrl}?m=2&d=29`;
    } else {
      const gMonthShort = selectedResult.gregMonthName.slice(0, 3);
      bdaySummary = lang === 'de'
        ? `MEIN 13-MONATE-GEBURTSTAG: ${selectedResult.displayDate} (${selectedResult.gregDay}. ${selectedResult.gregMonthName} 2027)`
        : lang === 'es'
        ? `MI CUMPLEAÑOS DE 13 MESES: ${selectedResult.displayDate} (${selectedResult.gregDay} ${selectedResult.gregMonthName.toLowerCase()} 2027)`
        : `MY 13-MONTH BIRTHDAY: ${selectedResult.displayDate} (${gMonthShort} ${selectedResult.gregDay}, 2027)`;
      bdayStart = `DTSTART;VALUE=DATE:${formatICSDate(2027, selectedResult.gregMonth, selectedResult.gregDay)}`;
      bdayEnd = `DTEND;VALUE=DATE:${formatICSDateNextDay(2027, selectedResult.gregMonth, selectedResult.gregDay)}`;
      bdayDesc = lang === 'de'
        ? `Dein Geburtstag 2027 im 13-Monate Internationalen Fixen Kalender fällt auf ${selectedResult.displayDate} (immer an einem ${selectedResult.perpetualWeekday}!). Entdecke deine Datumskarte: ${siteUrl}?m=${selectedResult.gregMonth}&d=${selectedResult.gregDay}`
        : lang === 'es'
        ? `Tu cumpleaños 2027 en el Calendario Fijo Internacional de 13 meses cae en ${selectedResult.displayDate} (¡siempre en ${selectedResult.perpetualWeekday}!). Descubre tu tarjeta de fecha: ${siteUrl}?m=${selectedResult.gregMonth}&d=${selectedResult.gregDay}`
        : `Your 2027 birthday in the 13-month International Fixed Calendar falls on ${selectedResult.displayDate} (always a ${selectedResult.perpetualWeekday}!). Explore your full dual-date specimen: ${siteUrl}?m=${selectedResult.gregMonth}&d=${selectedResult.gregDay}`;
    }

    pushEvent({
      uid: 'my-sol-birthday-2027@sol-2027.vercel.app',
      dtstart: bdayStart,
      dtend: bdayEnd,
      summary: bdaySummary,
      description: bdayDesc,
      url: `${siteUrl}?m=${selectedResult.gregMonth}&d=${selectedResult.gregDay}`,
      categories: 'SOL-2027,Birthday,Personal'
    });

    lines.push('END:VCALENDAR');
    return `${lines.map(foldICSLine).join('\r\n')}\r\n`;
  }

  function getHolidayCutoffCountdown(nowInput) {
    const now = nowInput instanceof Date ? nowInput : new Date();
    const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const cutoffUTC = Date.UTC(2026, 11, 12);
    const daysLeft = Math.round((cutoffUTC - todayUTC) / 86400000);
    if (daysLeft > 1) return { daysLeft, label: `(${daysLeft} days left)`, passed: false };
    if (daysLeft === 1) return { daysLeft, label: '(1 day left)', passed: false };
    if (daysLeft === 0) return { daysLeft, label: '(Final day today!)', passed: false };
    return { daysLeft, label: '(Instant digital open 24/7)', passed: true };
  }

  const IFCEngine = {
    GREG_MONTHS,
    IFC_MONTHS,
    NEW_MOONS_2027,
    FULL_MOONS_2027,
    SOLAR_EVENTS_2027,
    WEEKDAYS_SHORT_SUN,
    WEEKDAYS_SHORT_REAL2027,
    getDayOfYear2027,
    doyToGregorian2027,
    gregorianToIFC,
    ifcToGregorian2027,
    getLunarInfoForDate,
    formatShareCopy,
    getAllDays2027,
    generateICS2027,
    getHolidayCutoffCountdown
  };

  // Expose cleanly for Node.js unit testing AND browser inspection
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IFCEngine;
  }
  root.IFCEngine = IFCEngine;
  root.generateICS2027 = generateICS2027;

  // Stop here when imported in Node.js (headless test runner)
  if (typeof document === 'undefined') {
    return;
  }

  // =========================================================================
  // 3. 1080x1920 STORY CARD GENERATOR (PURE HTML5 CANVAS — SWISS & CELESTIAL)
  // =========================================================================

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(/\s+/);
    let line = '';
    let linesDrawn = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y + linesDrawn * lineHeight);
        linesDrawn++;
        if (maxLines && linesDrawn >= maxLines) return linesDrawn;
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line && (!maxLines || linesDrawn < maxLines)) {
      ctx.fillText(line, x, y + linesDrawn * lineHeight);
      linesDrawn++;
    }
    return linesDrawn;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawMoonDisc(ctx, cx, cy, radius, progress, litColor, darkColor, ringColor) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = darkColor;
    ctx.fill();

    // Clip to moon disc and draw exact lit lune
    ctx.clip();
    const p = ((progress % 1) + 1) % 1; // 0=new, 0.5=full
    const waxing = p <= 0.5;
    const k = Math.cos(p * 2 * Math.PI); // +1 at new, 0 at quarter, -1 at full

    ctx.fillStyle = litColor;
    ctx.beginPath();
    if (waxing) {
      ctx.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, false);
      ctx.ellipse(cx, cy, Math.abs(k) * radius, radius, 0, Math.PI / 2, -Math.PI / 2, k < 0);
    } else {
      ctx.arc(cx, cy, radius, Math.PI / 2, -Math.PI / 2, false);
      ctx.ellipse(cx, cy, Math.abs(k) * radius, radius, 0, -Math.PI / 2, Math.PI / 2, k < 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function renderStoryCardCanvas(result, theme) {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const isCelestial = theme === 'celestial';
    const BG = isCelestial ? '#0E1A2B' : '#F4F0E8';
    const SURFACE = isCelestial ? '#14243B' : '#FAF7F1';
    const INK = isCelestial ? '#F3ECDC' : '#141414';
    const MUTED = isCelestial ? '#9FB0C7' : '#615B52';
    const ACCENT = isCelestial ? '#D9B464' : '#D94420';
    const RULE = isCelestial ? 'rgba(217, 180, 100, 0.35)' : '#141414';
    const SOFT_RULE = isCelestial ? 'rgba(217, 180, 100, 0.18)' : '#D5CDBE';

    const sans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
    const mono = '"Space Mono", ui-monospace, Menlo, Consolas, monospace';

    // Background fill
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    if (isCelestial) {
      // Subtle radial celestial halo
      const grad = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 540, 820);
      grad.addColorStop(0, 'rgba(34, 62, 104, 0.55)');
      grad.addColorStop(1, 'rgba(14, 26, 43, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Deterministic delicate starfield (seeded from DOY)
      let seed = result.doy * 7919 + 137;
      for (let i = 0; i < 95; i++) {
        seed = (seed * 16807) % 2147483647;
        const sx = (seed % (W - 120)) + 60;
        seed = (seed * 16807) % 2147483647;
        const sy = (seed % (H - 120)) + 60;
        const sr = i % 7 === 0 ? 2.1 : 1.1;
        ctx.fillStyle = i % 5 === 0 ? 'rgba(217, 180, 100, 0.5)' : 'rgba(243, 236, 220, 0.32)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fine double gold frame
      ctx.strokeStyle = 'rgba(217, 180, 100, 0.48)';
      ctx.lineWidth = 2;
      ctx.strokeRect(46, 46, W - 92, H - 92);
      ctx.strokeStyle = 'rgba(217, 180, 100, 0.22)';
      ctx.strokeRect(58, 58, W - 116, H - 116);
    } else {
      // Swiss archival top rule bar
      ctx.fillStyle = INK;
      ctx.fillRect(72, 84, W - 144, 7);
    }

    const padX = 88;
    const innerW = W - padX * 2;

    // Header meta row
    ctx.fillStyle = MUTED;
    ctx.font = `700 22px ${mono}`;
    ctx.textAlign = 'left';
    ctx.fillText('SOL—2027  //  INTERNATIONAL FIXED CALENDAR', padX, 146);

    ctx.textAlign = 'right';
    ctx.fillStyle = ACCENT;
    ctx.fillText('13 × 28 + 1', W - padX, 146);
    ctx.textAlign = 'left';

    // Top Moon Phase Arc (Celestial) or Archival Pill (Swiss)
    let cursorY = 230;
    if (isCelestial) {
      // Draw 7-phase miniature lunar arc across top
      const arcPhases = [0.05, 0.18, 0.34, 0.5, 0.66, 0.82, 0.95];
      arcPhases.forEach((ph, idx) => {
        const ax = W / 2 + (idx - 3) * 84;
        const ay = 248 + Math.abs(idx - 3) * 7;
        const r = idx === 3 ? 22 : 14;
        drawMoonDisc(ctx, ax, ay, r, ph, '#D9B464', '#0E1A2B', 'rgba(217, 180, 100, 0.7)');
      });
      cursorY = 345;
    } else {
      drawRoundedRect(ctx, padX, 198, 412, 54, 4);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.fillStyle = '#F4F0E8';
      ctx.font = `700 22px ${mono}`;
      ctx.fillText('MY REAL 13-MONTH BIRTHDAY', padX + 24, 233);
      cursorY = 334;
    }

    // Center editorial label
    ctx.fillStyle = MUTED;
    ctx.font = `700 26px ${mono}`;
    if (isCelestial) {
      ctx.textAlign = 'center';
      ctx.fillText('MY REAL 13-MONTH BIRTHDAY', W / 2, cursorY);
      cursorY += 54;
      ctx.fillStyle = INK;
      ctx.font = `600 32px ${sans}`;
      ctx.fillText(`GREGORIAN ${result.gregMonthName.toUpperCase()} ${result.gregDay}  →`, W / 2, cursorY);
      cursorY += 130;
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(`GREGORIAN ${result.gregMonthName.toUpperCase()} ${result.gregDay}  →`, padX, cursorY);
      cursorY += 126;
    }

    // Giant Dramatic Display Date
    const titleStr = result.displayDate;
    const titleSize = titleStr.length > 10 ? 116 : titleStr.length > 7 ? 136 : 164;
    ctx.font = `800 ${titleSize}px ${sans}`;
    ctx.fillStyle = result.isSol || result.isYearDay || isCelestial ? ACCENT : INK;
    ctx.textAlign = isCelestial ? 'center' : 'left';
    ctx.fillText(titleStr, isCelestial ? W / 2 : padX, cursorY);

    // Month ordinal subline
    cursorY += 66;
    ctx.font = `700 29px ${mono}`;
    ctx.fillStyle = INK;
    const ordText = result.isYearDay
      ? 'DECEMBER 29 · DAY 365 OF 365 · OUTSIDE THE WEEK'
      : `MONTH ${String(result.ifcMonthNumber).padStart(2, '0')} OF 13  ·  DAY ${result.doy} OF ${result.doyTotal}`;
    ctx.fillText(ordText, isCelestial ? W / 2 : padX, cursorY);

    // Subtitle
    cursorY += 52;
    ctx.font = `500 29px ${sans}`;
    ctx.fillStyle = MUTED;
    if (isCelestial) {
      ctx.textAlign = 'center';
      drawWrappedText(ctx, result.subtitle, W / 2, cursorY, innerW - 60, 42, 3);
    } else {
      ctx.textAlign = 'left';
      drawWrappedText(ctx, result.subtitle, padX, cursorY, innerW, 42, 3);
    }

    // Divider line
    cursorY += 146;
    ctx.fillStyle = RULE;
    ctx.fillRect(padX, cursorY, innerW, 3);

    // 2x2 Data Specification Grid
    cursorY += 46;
    ctx.textAlign = 'left';
    const specs = [
      { label: '2027 REAL-WORLD', value: result.realWeekday2027 },
      { label: 'PERPETUAL IFC', value: result.perpetualWeekday },
      { label: 'MONTH SPAN', value: result.ifcMonthSpan },
      { label: '2027 LUNAR SKY', value: `${result.astro.phaseName} (${result.astro.illumination}%)` }
    ];

    const colW = innerW / 2;
    specs.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = padX + col * colW;
      const sy = cursorY + row * 124;

      ctx.font = `700 20px ${mono}`;
      ctx.fillStyle = MUTED;
      ctx.fillText(item.label, sx, sy);

      ctx.font = `700 32px ${sans}`;
      ctx.fillStyle = INK;
      drawWrappedText(ctx, item.value, sx, sy + 44, colW - 24, 38, 2);
    });

    // Visual Specimen Box (28-day Mini Calendar Grid for Swiss, or Moon Phase Medallion + 28-Day Grid for Celestial)
    cursorY += 276;
    const boxH = 420;
    drawRoundedRect(ctx, padX, cursorY, innerW, boxH, 8);
    ctx.fillStyle = SURFACE;
    ctx.fill();
    ctx.strokeStyle = SOFT_RULE;
    ctx.lineWidth = 2;
    ctx.stroke();

    const boxPad = 38;
    ctx.font = `700 22px ${mono}`;
    ctx.fillStyle = ACCENT;
    ctx.fillText(
      result.isYearDay
        ? 'XIII · DECEMBER + INTERCALARY YEAR DAY'
        : `${String(result.ifcMonthNumber).padStart(2, '0')} · ${result.ifcMonthName}  (4 EXACT WEEKS)`,
      padX + boxPad,
      cursorY + 54
    );

    // Draw Moon disc on right inside specimen box
    drawMoonDisc(
      ctx,
      W - padX - 66,
      cursorY + 52,
      26,
      result.astro.cycleProgress,
      isCelestial ? '#D9B464' : '#141414',
      isCelestial ? '#0E1A2B' : '#F4F0E8',
      isCelestial ? '#D9B464' : '#141414'
    );

    // 7x4 Grid inside Specimen Box
    const gridX = padX + boxPad;
    const gridY = cursorY + 96;
    const gridW = innerW - boxPad * 2;
    const cellW = gridW / 7;
    const cellH = 62;
    const wdHeaders = ['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU'];

    wdHeaders.forEach((wd, i) => {
      ctx.font = `700 18px ${mono}`;
      ctx.fillStyle = i === 1 || i === 2 ? ACCENT : MUTED;
      ctx.textAlign = 'center';
      ctx.fillText(wd, gridX + i * cellW + cellW / 2, gridY + 20);
    });

    for (let d = 1; d <= 28; d++) {
      const col = (d - 1) % 7;
      const row = Math.floor((d - 1) / 7);
      const cx = gridX + col * cellW;
      const cy = gridY + 34 + row * cellH;
      const isTarget = !result.isYearDay && d === result.ifcDay;

      if (isTarget) {
        drawRoundedRect(ctx, cx + 6, cy + 4, cellW - 12, cellH - 10, 6);
        ctx.fillStyle = ACCENT;
        ctx.fill();
      } else if (col === 1 || col === 2) {
        drawRoundedRect(ctx, cx + 6, cy + 4, cellW - 12, cellH - 10, 4);
        ctx.fillStyle = isCelestial ? 'rgba(217, 180, 100, 0.08)' : '#EBE4D6';
        ctx.fill();
      }

      ctx.font = isTarget ? `700 28px ${mono}` : `400 25px ${mono}`;
      ctx.fillStyle = isTarget ? (isCelestial ? '#0E1A2B' : '#F4F0E8') : INK;
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx + cellW / 2, cy + 40);
    }

    if (result.isYearDay) {
      drawRoundedRect(ctx, gridX + 6, gridY + 34 + 4 * cellH + 4, gridW - 12, 46, 6);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.font = `700 22px ${mono}`;
      ctx.fillStyle = isCelestial ? '#0E1A2B' : '#F4F0E8';
      ctx.textAlign = 'center';
      ctx.fillText('29  ·  YEAR DAY  (OUTSIDE THE 7-DAY WEEK)', W / 2, gridY + 34 + 4 * cellH + 34);
    }

    // Personal fact quote block
    cursorY += boxH + 56;
    ctx.textAlign = 'left';
    ctx.fillStyle = ACCENT;
    ctx.fillRect(padX, cursorY - 24, 6, 132);
    ctx.font = `500 27px ${sans}`;
    ctx.fillStyle = INK;
    drawWrappedText(ctx, result.personalFact, padX + 28, cursorY + 4, innerW - 36, 39, 3);

    // Footer colophon
    ctx.fillStyle = SOFT_RULE;
    ctx.fillRect(padX, H - 166, innerW, 2);

    ctx.font = `700 22px ${mono}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.fillText('FIND YOURS AT SOL-2027', padX, H - 114);

    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.fillText('KODAK 1928 · 13-MONTH CALENDAR', W - padX, H - 114);

    return canvas;
  }

  // =========================================================================
  // 4. INTERACTIVE BROWSER CONTROLLER
  // =========================================================================

  const state = {
    selectedMonth: 7,
    selectedDay: 1,
    currentResult: null,
    inspectedResult: null,
    matrixMode: 'real2027', // 'real2027' | 'perpetual'
    showStaircase: true,
    storyTheme: 'swiss' // 'swiss' | 'celestial'
  };

  let els = {};
  let toastTimer = null;

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  function populateDaySelect(month, selectedDay) {
    const maxDays = month === 2 && selectedDay === 29 ? 29 : GREG_MONTHS[month - 1].days;
    const frag = document.createDocumentFragment();
    for (let d = 1; d <= maxDays; d++) {
      const opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = d === 29 && month === 2 ? '29 (Leap Year)' : String(d).padStart(2, '0');
      if (d === selectedDay) opt.selected = true;
      frag.appendChild(opt);
    }
    els.daySelect.innerHTML = '';
    els.daySelect.appendChild(frag);
  }

  function renderMiniMonth(result) {
    if (!els.miniMonthGrid) return;
    const isReal = state.matrixMode === 'real2027';
    const wds = isReal ? WEEKDAYS_SHORT_REAL2027 : WEEKDAYS_SHORT_SUN;
    const wkndCols = isReal ? [1, 2] : [0, 6];

    els.miniMonthTitle.textContent = result.isYearDay
      ? '13 · DECEMBER + YEAR DAY'
      : `${String(result.ifcMonthNumber).padStart(2, '0')} · ${result.ifcMonthName} (28 DAYS)`;
    els.miniMonthNote.textContent = isReal ? '2027 REAL-WORLD: FRI–THU' : 'PERPETUAL IFC: SUN–SAT';

    const frag = document.createDocumentFragment();
    wds.forEach((wd) => {
      const hdr = document.createElement('div');
      hdr.className = 'mini-wd';
      hdr.textContent = wd[0];
      frag.appendChild(hdr);
    });

    for (let d = 1; d <= 28; d++) {
      const col = (d - 1) % 7;
      const cell = document.createElement('div');
      cell.className = 'mini-cell';
      if (wkndCols.includes(col)) cell.classList.add('is-wknd');

      const dayData = ifcToGregorian2027(result.ifcMonthNumber, d);
      if (dayData.isGregorianFirst) cell.classList.add('is-greg1');
      if (!result.isYearDay && d === result.ifcDay) cell.classList.add('is-target');

      cell.textContent = String(d);
      frag.appendChild(cell);
    }

    if (result.isYearDay) {
      const yd = document.createElement('div');
      yd.className = 'mini-yearday-pill';
      yd.textContent = '29 · YEAR DAY (DEC 31 · OUTSIDE THE 7-DAY WEEK)';
      frag.appendChild(yd);
    }

    els.miniMonthGrid.innerHTML = '';
    els.miniMonthGrid.appendChild(frag);
  }

  function syncPresetChips(month, day) {
    const now = new Date();
    const isToday = month === now.getMonth() + 1 && day === now.getDate();

    els.presetChips.forEach((chip) => {
      if (chip.dataset.preset === 'today') {
        chip.classList.toggle('is-active', isToday);
      } else {
        const cm = Number(chip.dataset.month);
        const cd = Number(chip.dataset.day);
        chip.classList.toggle('is-active', cm === month && cd === day);
      }
    });
  }

  function updateReveal(month, day, options = {}) {
    if (!els.revealCard) return;
    state.selectedMonth = month;
    state.selectedDay = day;

    const result = gregorianToIFC(month, day);
    state.currentResult = result;

    // Sync form controls
    els.monthSelect.value = String(month);
    populateDaySelect(month, day);
    syncPresetChips(month, day);

    // Update specimen card text
    const lang = getLang();
    if (lang === 'de') {
      els.revealGregTag.textContent = `GREGORIANISCH: ${result.gregLabel.toUpperCase()}`;
      els.revealDoyTag.textContent = `TAG ${result.doy} VON ${result.doyTotal}`;
      els.revealMonthOrdinal.textContent = result.isYearDay
        ? 'JAHRESTAG · TAG 365'
        : `MONAT ${String(result.ifcMonthNumber).padStart(2, '0')} VON 13`;
    } else if (lang === 'es') {
      els.revealGregTag.textContent = `GREGORIANO: ${result.gregLabel.toUpperCase()}`;
      els.revealDoyTag.textContent = `DÍA ${result.doy} DE ${result.doyTotal}`;
      els.revealMonthOrdinal.textContent = result.isYearDay
        ? 'DÍA DEL AÑO · DÍA 365'
        : `MES ${String(result.ifcMonthNumber).padStart(2, '0')} DE 13`;
    } else {
      els.revealGregTag.textContent = `GREGORIAN: ${result.gregLabel.toUpperCase()}`;
      els.revealDoyTag.textContent = `DAY ${result.doy} OF ${result.doyTotal}`;
      els.revealMonthOrdinal.textContent = result.isYearDay
        ? 'INTERCALARY · DAY 365'
        : `MONTH ${String(result.ifcMonthNumber).padStart(2, '0')} OF 13`;
    }
    els.revealMonthOrdinal.classList.toggle('is-sol', result.isSol || result.isYearDay);

    if (els.revealRarityPill) {
      const wdUpper = (result.perpetualWeekday || '').toUpperCase();
      if (result.isSol) {
        els.revealRarityPill.textContent = lang === 'de' ? '★ SELTENER 7,7-%-SOL-CLUB' : lang === 'es' ? '★ CLUB SOL (SOLO 7,7%)' : '★ RARE 7.7% SOL CLUB';
      } else if (result.isYearDay) {
        els.revealRarityPill.textContent = lang === 'de' ? '★ ZEITLOSER JAHRESTAG (0,27%)' : lang === 'es' ? '★ DÍA DEL AÑO (0,27%)' : '★ TIMELESS YEAR DAY (0.27%)';
      } else {
        els.revealRarityPill.textContent = lang === 'de' ? `IMMER ${wdUpper}` : lang === 'es' ? `SIEMPRE ${wdUpper}` : `LOCKED TO ${wdUpper}S`;
      }
      els.revealRarityPill.classList.toggle('is-sol', result.isSol || result.isYearDay);
    }

    els.revealMonthSpan.textContent = result.ifcMonthSpan;

    els.revealDateDisplay.textContent = result.displayDate;
    els.revealDateDisplay.classList.toggle('is-sol', result.isSol || result.isYearDay);

    els.revealSubtitle.textContent = result.subtitle;
    els.revealRealWd.textContent = result.realWeekday2027;
    els.revealPerpWd.textContent = result.perpetualWeekday;

    if (result.astro.exactSolar) {
      els.revealMoon.textContent = `✦ ${result.astro.exactSolar.name}`;
    } else if (result.astro.exactNew) {
      els.revealMoon.textContent = `○ New Moon #${result.astro.exactNew.index} (${result.astro.exactNew.time})`;
    } else if (result.astro.exactFull) {
      els.revealMoon.textContent = `● ${result.astro.exactFull.name}`;
    } else {
      els.revealMoon.textContent = `${result.astro.shortGlyph} ${result.astro.phaseName} (${result.astro.illumination}%)`;
    }

    els.revealFactText.textContent = result.personalFact;
    renderMiniMonth(result);

    // Trigger subtle punch animation
    els.revealCard.classList.remove('is-pulse');
    void els.revealCard.offsetWidth;
    els.revealCard.classList.add('is-pulse');

    // Sync matrix highlight & inspector (for all 365 days of 2027)
    if (!result.isLeapDayInput) {
      updateInspector(result);
      highlightSelectedInMatrix(result.doy);
    }

    // Update URL query string cleanly without polluting history stack
    if (!options.skipUrlSync && typeof window.history !== 'undefined' && window.history.replaceState) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('m', String(month));
        url.searchParams.set('d', String(day));
        window.history.replaceState({}, '', url.toString());
      } catch (_) {
        // Ignore on file:// origins
      }
    }
  }

  function updateInspector(result) {
    if (!els.inspIfc) return;
    state.inspectedResult = result;
    els.inspIfc.textContent = result.isYearDay ? 'DEC 29 · YEAR DAY' : result.displayDate;
    els.inspGreg.textContent = `${result.realWeekdayShort2027}, ${result.gregMonthShort} ${result.gregDay}, 2027`;

    let badge = '';
    if (result.isYearDay) badge = 'INTERCALARY YEAR DAY';
    else if (result.astro.exactSolar) badge = `✦ ${result.astro.exactSolar.name.toUpperCase()}`;
    else if (result.astro.exactNew) badge = `○ NEW MOON #${result.astro.exactNew.index} · ${result.astro.exactNew.time}`;
    else if (result.astro.exactFull) badge = `● ${result.astro.exactFull.name.toUpperCase()} · ${result.astro.exactFull.time}`;
    else if (result.isGregorianFirst) badge = 'GREGORIAN 1ST STAIRCASE';
    else if (result.isSol) badge = 'MONTH 07 · SOL';

    els.inspBadge.textContent = badge;
    els.inspDoy.textContent = `Day ${result.doy} / 365`;
    els.inspWdPair.textContent = result.isYearDay
      ? `2027: ${result.realWeekdayShort2027} · Perpetual: Outside Week`
      : `2027: ${result.realWeekdayShort2027} · Perpetual: ${result.perpetualWeekdayShort}`;
    els.inspAstro.textContent = `${result.astro.shortGlyph} ${result.astro.phaseName} (${result.astro.illumination}% lit)`;
  }

  function highlightSelectedInMatrix(doy) {
    const prev = els.matrix.querySelector('.mx-cell.is-selected');
    if (prev) prev.classList.remove('is-selected');

    if (doy === 365) {
      els.yearDayBar.classList.add('is-selected');
      return;
    }
    els.yearDayBar.classList.remove('is-selected');
    const target = els.matrix.querySelector(`.mx-cell[data-doy="${doy}"]`);
    if (target) target.classList.add('is-selected');
  }

  function renderMatrix() {
    if (!els.matrix) return;
    const lang = getLang();
    const dict = I18N[lang] || I18N.en;
    const isReal = state.matrixMode === 'real2027';
    const wds = isReal ? dict.weekdaysShortReal2027 : dict.weekdaysShortSun;
    const wkndCols = isReal ? [1, 2] : [0, 6];

    els.matrix.classList.toggle('staircase-on', state.showStaircase);

    const frag = document.createDocumentFragment();

    // Row 0: Week 1..4 header banner
    const corner = document.createElement('div');
    corner.className = 'mx-corner';
    corner.textContent = '2027 // 13×28';
    frag.appendChild(corner);

    for (let w = 1; w <= 4; w++) {
      const band = document.createElement('div');
      band.className = 'mx-week-band';
      band.textContent = lang === 'de' ? `WOCHE ${w}` : lang === 'es' ? `SEM ${w}` : `WEEK ${w}`;
      frag.appendChild(band);
    }

    // Row 1: Weekday labels across all 28 columns
    const cornerSub = document.createElement('div');
    cornerSub.className = 'mx-corner-sub';
    cornerSub.textContent = isReal
      ? (lang === 'de' ? 'FR–DO (2027)' : lang === 'es' ? 'VI–JU (2027)' : 'FRI–THU (2027)')
      : (lang === 'de' ? 'SO–SA (PERP)' : lang === 'es' ? 'DO–SÁ (PERP)' : 'SUN–SAT (PERP)');
    frag.appendChild(cornerSub);

    for (let c = 0; c < 28; c++) {
      const wdIdx = c % 7;
      const cell = document.createElement('div');
      cell.className = 'mx-wd-hdr';
      if (wkndCols.includes(wdIdx)) cell.classList.add('is-wknd');
      if (wdIdx === 0) cell.classList.add('is-week-start');
      cell.textContent = wds[wdIdx];
      frag.appendChild(cell);
    }

    // Rows 2..14: All 13 IFC Months × 28 Days
    const allDays = getAllDays2027();
    for (let mIdx = 0; mIdx < 13; mIdx++) {
      const mName = dict.ifcMonths[mIdx];
      const mSpan = dict.ifcSpans[mIdx];
      const isSol = mIdx === 6;

      const lbl = document.createElement('div');
      lbl.className = `mx-month-lbl${isSol ? ' is-sol' : ''}`;
      lbl.innerHTML = `<span class="mx-m-num">${String(mIdx + 1).padStart(2, '0')}</span><span class="mx-m-name">${mName}</span><span class="mx-m-span">${mSpan}</span>`;
      frag.appendChild(lbl);

      for (let d = 1; d <= 28; d++) {
        const doy = mIdx * 28 + d;
        const info = allDays[doy - 1];
        const colInWeek = (d - 1) % 7;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mx-cell';
        btn.dataset.doy = String(doy);
        btn.dataset.gregMonth = String(info.gregMonth);
        btn.dataset.gregDay = String(info.gregDay);

        if (isSol) btn.classList.add('is-sol-row');
        if (wkndCols.includes(colInWeek)) btn.classList.add('is-wknd');
        if (colInWeek === 0) btn.classList.add('is-week-start');
        if (info.isGregorianFirst) btn.classList.add('is-greg1');
        if (state.currentResult && !state.currentResult.isLeapDayInput && state.currentResult.doy === doy) {
          btn.classList.add('is-selected');
        }

        let astroHtml = '';
        if (info.astro.exactSolar) {
          astroHtml = `<span class="mx-astro is-solstice" title="${info.astro.exactSolar.name}">✦</span>`;
        } else if (info.astro.exactNew) {
          astroHtml = `<span class="mx-astro is-nm" title="New Moon #${info.astro.exactNew.index} (${info.astro.exactNew.time})">○</span>`;
        } else if (info.astro.exactFull) {
          astroHtml = `<span class="mx-astro is-fm" title="${info.astro.exactFull.name} (${info.astro.exactFull.time})">●</span>`;
        }

        btn.setAttribute(
          'aria-label',
          `${info.displayDate}, Gregorian ${info.gregMonthName} ${info.gregDay}, 2027, ${info.realWeekday2027}`
        );

        btn.innerHTML = `<span class="mx-cell-top"><span class="mx-day-num">${d}</span>${astroHtml}</span><span class="mx-greg">${info.gregMonthShort} ${info.gregDay}</span>`;
        frag.appendChild(btn);
      }
    }

    els.matrix.innerHTML = '';
    els.matrix.appendChild(frag);
    if (state && state.currentReceipt) {
      applyReceiptHighlight(state.currentReceipt);
    }
  }

  const RECEIPT_DATA = {
    moons: {
      en: 'Gregorian Aug 2027 crams two New Moons (Aug 2 & Aug 31) into one month; in 13×28 every month has exactly one.',
      de: 'Gregorianisch August 2027 quetscht 2 Neumonde (2. & 31. Aug) in einen Monat; im 13×28 hat jeder Monat exakt einen.',
      es: 'El gregoriano agosto 2027 mete 2 Lunas Nuevas (2 y 31 ago) en un solo mes; en 13×28 cada mes tiene exactamente una.'
    },
    kodak: {
      en: 'Kodak ran 13×28 for 61 years (1928–1989) because Gregorian quarters drift (90 vs 92 days) while 13 months stay identical.',
      de: 'Kodak nutzte 13×28 61 Jahre lang (1928–1989), weil gregorianische Quartale schwanken (90 vs 92 Tage), während 13 Monate identisch bleiben.',
      es: 'Kodak usó 13×28 durante 61 años (1928–1989) porque los trimestres gregorianos fluctúan (90 vs 92 días) y 13 meses son idénticos.'
    },
    yearday: {
      en: 'December 31 is Year Day (Day 365 outside the 7-day week), stopping weekday drift so every year restarts on Sunday.',
      de: 'Der 31. Dezember ist der Jahrestag (Tag 365 außerhalb der Woche); verhindert Wochentagsverschiebung, sodass jedes Jahr sonntags startet.',
      es: 'El 31 de diciembre es el Día del Año (Día 365 fuera de la semana), eliminando el desfase para reiniciar siempre en domingo.'
    }
  };

  function applyReceiptHighlight(type) {
    if (!els.matrix) return;
    els.matrix.querySelectorAll('.is-receipt-highlight').forEach(el => el.classList.remove('is-receipt-highlight'));
    if (els.yearDayBar) els.yearDayBar.classList.remove('is-receipt-highlight');

    if (type === 'moons') {
      const c1 = els.matrix.querySelector('.mx-cell[data-greg-month="8"][data-greg-day="2"]');
      const c2 = els.matrix.querySelector('.mx-cell[data-greg-month="8"][data-greg-day="31"]');
      if (c1) c1.classList.add('is-receipt-highlight');
      if (c2) c2.classList.add('is-receipt-highlight');
    } else if (type === 'kodak') {
      els.matrix.querySelectorAll('.mx-month-lbl').forEach(lbl => lbl.classList.add('is-receipt-highlight'));
    } else if (type === 'yearday') {
      if (els.yearDayBar) els.yearDayBar.classList.add('is-receipt-highlight');
    }
  }

  function wireReceiptStrip() {
    const receiptStrip = document.getElementById('receipt-strip');
    if (!receiptStrip) return;

    const receiptPills = receiptStrip.querySelectorAll('.receipt-pill');
    const receiptNote = document.getElementById('receipt-note');
    const lang = getLang();

    function setReceipt(type) {
      if (state) state.currentReceipt = type;
      receiptPills.forEach(p => {
        const active = p.dataset.receipt === type;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (receiptNote && RECEIPT_DATA[type]) {
        receiptNote.textContent = RECEIPT_DATA[type][lang] || RECEIPT_DATA[type].en;
      }
      applyReceiptHighlight(type);
    }

    receiptPills.forEach(p => {
      p.addEventListener('click', () => setReceipt(p.dataset.receipt));
    });

    setReceipt('moons');
  }

  function renderNewMoonsTable() {
    if (!els.moonsTableWrap) return;
    const rows = NEW_MOONS_2027.map((nm, idx) => {
      const conv = gregorianToIFC(nm.month, nm.day);
      const cls = conv.isSol ? ' class="is-sol-row"' : '';
      return `<tr${cls}>
        <td>${String(conv.ifcMonthNumber).padStart(2, '0')} · ${conv.ifcMonthName}</td>
        <td><strong>${conv.displayShort}</strong></td>
        <td>${conv.gregMonthShort} ${conv.gregDay}, 2027</td>
        <td>${nm.time}</td>
        <td>#${idx + 1} of 13</td>
      </tr>`;
    }).join('');

    els.moonsTableWrap.innerHTML = `
      <table class="moons-table">
        <thead>
          <tr>
            <th>IFC Month</th>
            <th>IFC Date</th>
            <th>Gregorian Date</th>
            <th>Exact Time</th>
            <th>Cycle</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function wireStorefrontLinks() {
    const cfg = window.SOL2027_CONFIG || {};
    const links = document.querySelectorAll('[data-config-link]');

    links.forEach((el) => {
      const key = el.dataset.configLink;
      const targetUrl = cfg[key] || '#checkout-pending';

      if (targetUrl && targetUrl !== '#checkout-pending') {
        el.setAttribute('href', targetUrl);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      } else {
        el.setAttribute('href', '#checkout-pending');
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openCheckoutPendingModal(key);
        });
      }
    });
  }

  function openCheckoutPendingModal(configKey) {
    const cfg = window.SOL2027_CONFIG || {};
    const item = (cfg.CATALOG && cfg.CATALOG[configKey]) || {
      title: 'Physical Edition Opening Soon',
      price: '$35+',
      provider: 'Archival Print Partner',
      summary:
        'Our physical archival print edition is completing final press proofing. Grab the digital print-ready edition below to print locally today.'
    };

    els.checkoutTitle.textContent = item.title;
    els.checkoutSummary.textContent = item.summary;
    els.checkoutProvider.textContent = item.provider;
    els.checkoutPrice.textContent = item.price;

    if (els.checkoutDigitalCta && cfg.GUMROAD_MASTER_BUNDLE_URL && cfg.GUMROAD_MASTER_BUNDLE_URL !== '#checkout-pending') {
      els.checkoutDigitalCta.setAttribute('href', cfg.GUMROAD_MASTER_BUNDLE_URL);
    }
    if (els.checkoutAlertCta && cfg.GUMROAD_FREE_URL && cfg.GUMROAD_FREE_URL !== '#checkout-pending') {
      els.checkoutAlertCta.setAttribute('href', cfg.GUMROAD_FREE_URL);
    }

    els.checkoutModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function openLightbox(src, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption;
    els.lightboxCaption.textContent = caption;
    els.lightboxModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }


  function renderPrintSheet() {
    const sheet = document.getElementById('print-sheet');
    if (!sheet || sheet.children.length > 0) return;

    const lang = getLang();
    const dict = I18N[lang] || I18N.en;

    let monthsHtml = '';
    for (let m = 0; m < 13; m++) {
      const isSol = m === 6;
      const mNum = String(m + 1).padStart(2, '0');
      const mName = isSol && lang === 'en' ? 'SOL (MID-YEAR)' : dict.ifcMonths[m];
      const mSpan = dict.ifcSpans[m];
      let daysHtml = '';
      for (let d = 1; d <= 28; d++) {
        daysHtml += '<span>' + d + '</span>';
      }
      const wdHeaders = dict.weekdaysShortSun.map((w) => '<span>' + w[0] + '</span>').join('');
      monthsHtml += `
        <div class="sheet-month${isSol ? ' sheet-month-sol' : ''}">
          <div class="sheet-mhead">
            <span class="sheet-mcode">${mNum}</span>
            <span class="sheet-mname">${mName}</span>
            <span class="sheet-mgreg">${mSpan}</span>
          </div>
          <div class="sheet-weekdays">${wdHeaders}</div>
          <div class="sheet-days">${daysHtml}</div>
        </div>
      `;
    }

    const ydDesc = lang === 'de'
      ? 'Außerhalb der 7-Tage-Woche, damit jedes Jahr am Sonntag beginnt.'
      : lang === 'es'
      ? 'Fuera del ciclo semanal de 7 días para reiniciar en domingo siempre.'
      : 'Placed outside the 7-day week so every year and every month restarts on Sunday forever.';

    const ydHtml = `
      <div class="sheet-month sheet-month-yearday">
        <div class="sheet-mhead">
          <span class="sheet-mcode">29</span>
          <span class="sheet-mname">${dict.yearDayName}</span>
          <span class="sheet-mgreg">Gregorian Dec 31</span>
        </div>
        <div class="sheet-yd-content">
          <div class="sheet-yd-badge">INTERCALARY DAY 365</div>
          <p class="sheet-yd-desc">${ydDesc}</p>
        </div>
      </div>
    `;

    sheet.innerHTML = `
      <div class="sheet-masthead">
        <div class="sheet-kicker">SWISS EDITORIAL SYSTEM // 13 MONTHS × 28 DAYS = 364 DAYS + YEAR DAY</div>
        <div class="sheet-title">PROJECT SOL-2027 · INTERNATIONAL FIXED CALENDAR</div>
        <div class="sheet-meta">
          <span>PERPETUAL 28-DAY MONTHS</span>
          <span>·</span>
          <span>EVERY MONTH STARTS ON SUNDAY</span>
          <span>·</span>
          <span>DEC 29 YEAR DAY (GREGORIAN DEC 31)</span>
        </div>
      </div>
      <div class="sheet-grid-13">
        ${monthsHtml}
        ${ydHtml}
      </div>
      <div class="sheet-footer">
        <div>SOL-2027 · https://sol-2027.vercel.app · 13 EQUAL MONTHS · GEORGE EASTMAN KODAK HERITAGE</div>
        <div>PRINT ON US LETTER OR A4 · 100% SCALE</div>
      </div>
    `;
  }

  function openPrintPreview() {
    if (!els.printPreviewModal) return;
    renderPrintSheet();
    els.printPreviewModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    if (els.lightboxModal) els.lightboxModal.hidden = true;
    if (els.checkoutModal) els.checkoutModal.hidden = true;
    if (els.printPreviewModal) els.printPreviewModal.hidden = true;
    document.body.style.overflow = '';
  }

  async function copyToClipboard(text, buttonLabelEl, originalText) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (buttonLabelEl) {
        buttonLabelEl.textContent = 'Copied ✓';
        setTimeout(() => {
          buttonLabelEl.textContent = originalText;
        }, 1800);
      }
      showToast('Copied to clipboard — ready to share!');
    } catch (_) {
      showToast('Press Ctrl/Cmd+C to copy your result.');
    }
  }

  function downloadICS2027() {
    const lang = getLang();
    const currentResult = (state && state.currentResult) || gregorianToIFC(7, 1, lang);
    const icsContent = generateICS2027({ selectedResult: currentResult, lang });
    const filename = (I18N[lang] || I18N.en).icsFilename;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    const bdayTag = currentResult.isYearDay
      ? (lang === 'de' ? 'Jahrestag' : lang === 'es' ? 'Día del Año' : 'Year Day')
      : currentResult.displayDate;
    const toastMsg = lang === 'de'
      ? `33 Termine synchronisiert (inkl. dein ${bdayTag} Geburtstag) — öffnet als ausblendbarer Kalender, berührt deine Termine nie.`
      : lang === 'es'
      ? `33 eventos sincronizados (incl. tu cumpleaños ${bdayTag}) — se abre como calendario superpuesto desactivable, nunca toca tus reuniones.`
      : `33 events synced (incl. your ${bdayTag} birthday) — opens as a toggleable overlay, never touches your meetings.`;
    showToast(toastMsg);
  }

  function updateHolidayRibbonCountdown() {
    const info = getHolidayCutoffCountdown();
    document.querySelectorAll('.holiday-countdown').forEach((el) => {
      if (!info.passed) {
        el.textContent = info.label;
        el.classList.add('is-live');
      } else {
        const copy = el.closest('.holiday-copy');
        if (copy) {
          copy.innerHTML =
            'Shipped cutoff passed · Instant 30+ file 300 DPI digital bundle <strong>$15</strong> prints same-day locally!';
        } else {
          el.textContent = info.label;
        }
      }
    });
  }

  function downloadStoryCard() {
    if (!state.currentResult) return;
    const canvas = renderStoryCardCanvas(state.currentResult, state.storyTheme);
    const slug = state.currentResult.displayDate.replace(/\s+/g, '-').toUpperCase();
    const filename = `SOL-2027-Birthday-${slug}-${state.storyTheme}.png`;

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast(`Downloaded ${filename} (1080×1920)`);
      }, 'image/png');
    } else {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = filename;
      a.click();
      showToast(`Downloaded ${filename} (1080×1920)`);
    }
  }

  function parseInitialDate() {
    try {
      const params = new URLSearchParams(window.location.search);
      const m = parseInt(params.get('m'), 10);
      const d = parseInt(params.get('d'), 10);
      if (m === 2 && d === 29) return { month: 2, day: 29 };
      if (m >= 1 && m <= 12 && d >= 1 && d <= GREG_MONTHS[m - 1].days) {
        return { month: m, day: d };
      }
    } catch (_) {
      // Ignore invalid query strings
    }
    // Iconic default: July 1 -> SOL 14
    return { month: 7, day: 1 };
  }

  function init() {
    els = {
      monthSelect: document.getElementById('greg-month'),
      daySelect: document.getElementById('greg-day'),
      btnFeb29: document.getElementById('btn-feb29'),
      presetChips: document.querySelectorAll('.preset-chips .chip'),
      revealCard: document.getElementById('reveal-card'),
      revealGregTag: document.getElementById('reveal-greg-tag'),
      revealDoyTag: document.getElementById('reveal-doy-tag'),
      revealMonthOrdinal: document.getElementById('reveal-month-ordinal'),
      revealRarityPill: document.getElementById('reveal-rarity-pill'),
      revealMonthSpan: document.getElementById('reveal-month-span'),
      btnToggleCompare: document.getElementById('btn-toggle-compare'),
      comparePanel: document.getElementById('compare-panel'),
      compareMonth: document.getElementById('compare-month'),
      compareDay: document.getElementById('compare-day'),
      compareResult: document.getElementById('compare-result'),
      btnShareCompare: document.getElementById('btn-share-compare'),
      revealDateDisplay: document.getElementById('reveal-date-display'),
      revealSubtitle: document.getElementById('reveal-subtitle'),
      revealRealWd: document.getElementById('reveal-real-wd'),
      revealPerpWd: document.getElementById('reveal-perp-wd'),
      revealMoon: document.getElementById('reveal-moon'),
      revealFactText: document.getElementById('reveal-fact-text'),
      miniMonthTitle: document.getElementById('mini-month-title'),
      miniMonthNote: document.getElementById('mini-month-note'),
      miniMonthGrid: document.getElementById('mini-month-grid'),
      btnDownloadStory: document.getElementById('btn-download-story'),
      btnDownloadIcs: document.getElementById('btn-download-ics'),
      btnMoonsIcs: document.getElementById('btn-moons-ics'),
      storyThemeBtns: document.querySelectorAll('.theme-pill'),
      btnCopyShare: document.getElementById('btn-copy-share'),
      copyShareLabel: document.getElementById('copy-share-label'),
      btnCopyLink: document.getElementById('btn-copy-link'),
      copyLinkLabel: document.getElementById('copy-link-label'),
      btnJumpMatrix: document.getElementById('btn-jump-matrix'),
      modeBtns: document.querySelectorAll('.mode-btn'),
      btnToggleStaircase: document.getElementById('btn-toggle-staircase'),
      inspIfc: document.getElementById('insp-ifc'),
      inspGreg: document.getElementById('insp-greg'),
      inspBadge: document.getElementById('insp-badge'),
      inspDoy: document.getElementById('insp-doy'),
      inspWdPair: document.getElementById('insp-wd-pair'),
      inspAstro: document.getElementById('insp-astro'),
      btnInspSelect: document.getElementById('btn-insp-select'),
      matrix: document.getElementById('calendar-matrix') || document.getElementById('matrix-grid'),
      yearDayBar: document.getElementById('yearday-bar'),
      tabBtns: document.querySelectorAll('.tab-btn'),
      tabPanels: document.querySelectorAll('.tab-panel'),
      moonsTableWrap: document.getElementById('moons-table-wrap'),
      lightboxModal: document.getElementById('lightbox-modal'),
      lightboxImg: document.getElementById('lightbox-img'),
      lightboxCaption: document.getElementById('lightbox-caption'),
      checkoutModal: document.getElementById('checkout-modal'),
      checkoutTitle: document.getElementById('checkout-modal-title'),
      checkoutSummary: document.getElementById('checkout-modal-summary'),
      checkoutProvider: document.getElementById('checkout-modal-provider'),
      checkoutPrice: document.getElementById('checkout-modal-price'),
      checkoutDigitalCta: document.getElementById('checkout-modal-digital-cta'),
      checkoutAlertCta: document.getElementById('checkout-modal-alert-cta'),
      printPreviewModal: document.getElementById('print-preview-modal'),
      btnOpenPrintPreview: document.getElementById('btn-open-print-preview'),
      btnPrintDoPrint: document.getElementById('btn-print-do-print'),
      toast: document.getElementById('toast')
    };

    // Build initial matrix, 13-moons data table, storefront links & countdown
    renderMatrix();
    renderNewMoonsTable();
    wireStorefrontLinks();
    updateHolidayRibbonCountdown();
    wireReceiptStrip();

        // Dropdown for Guides ▾
    const guidesBtn = document.getElementById('guides-menu-btn');
    const guidesMenu = document.getElementById('guides-menu');
    if (guidesBtn && guidesMenu) {
      guidesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const expanded = guidesBtn.getAttribute('aria-expanded') === 'true';
        guidesBtn.setAttribute('aria-expanded', String(!expanded));
        guidesMenu.hidden = expanded;
      });
      document.addEventListener('click', (e) => {
        if (!guidesMenu.hidden && !guidesMenu.contains(e.target) && e.target !== guidesBtn) {
          guidesBtn.setAttribute('aria-expanded', 'false');
          guidesMenu.hidden = true;
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !guidesMenu.hidden) {
          guidesBtn.setAttribute('aria-expanded', 'false');
          guidesMenu.hidden = true;
          guidesBtn.focus();
        }
      });
    }

    // Mobile Navigation Drawer
    const mobileBtn = document.getElementById('btn-mobile-menu');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileCloseBtn = document.getElementById('btn-mobile-drawer-close');
    const closeDrawer = () => {
      if (mobileDrawer) {
        mobileDrawer.hidden = true;
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
      }
    };
    const openDrawer = () => {
      if (mobileDrawer) {
        mobileDrawer.hidden = false;
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'true');
      }
    };

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !mobileDrawer.hidden;
        if (isOpen) closeDrawer(); else openDrawer();
      });
    }
    if (mobileCloseBtn) {
      mobileCloseBtn.addEventListener('click', closeDrawer);
    }
    if (mobileDrawer) {
      mobileDrawer.addEventListener('click', (e) => {
        if (e.target === mobileDrawer) closeDrawer();
      });
      mobileDrawer.querySelectorAll('.drawer-close-on-click, a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer && !mobileDrawer.hidden) {
        closeDrawer();
      }
    });

    // Populate localized month names in els.monthSelect if non-English
    if (els.monthSelect) {
      const lang = getLang();
      if (lang !== 'en') {
        const dict = I18N[lang] || I18N.en;
        const currentVal = els.monthSelect.value;
        els.monthSelect.innerHTML = '';
        dict.gregMonths.forEach((name, idx) => {
          const opt = document.createElement('option');
          opt.value = String(idx + 1);
          opt.textContent = `${String(idx + 1).padStart(2, '0')} · ${name}`;
          if (String(idx + 1) === currentVal) opt.selected = true;
          els.monthSelect.appendChild(opt);
        });
      }
    }

    // Lightbox triggers
    document.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox(btn.dataset.lightbox, btn.dataset.caption || '');
      });
    });

    // Print preview modal triggers
    document.querySelectorAll('[data-open-print-modal]').forEach((btn) => {
      btn.addEventListener('click', openPrintPreview);
    });
    if (els.btnOpenPrintPreview) {
      els.btnOpenPrintPreview.addEventListener('click', openPrintPreview);
    }
    if (els.btnPrintDoPrint) {
      els.btnPrintDoPrint.addEventListener('click', () => {
        window.print();
      });
    }

    // Modal closing
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });
    [els.lightboxModal, els.checkoutModal, els.printPreviewModal].forEach((backdrop) => {
      if (!backdrop) return;
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    // 2. Interactive Converter & Matrix (Only on Pages with #birthday-form)
    if (!document.getElementById('birthday-form')) return;

    renderMatrix();
    renderNewMoonsTable();

    // Load initial date (URL ?m=&d= or July 1 -> SOL 14)
    const initial = parseInitialDate();
    updateReveal(initial.month, initial.day, { skipUrlSync: true });

    // Month/Day select listeners
    if (els.monthSelect) els.monthSelect.addEventListener('change', () => {
      const m = parseInt(els.monthSelect.value, 10);
      const maxD = GREG_MONTHS[m - 1].days;
      const d = Math.min(state.selectedDay, maxD);
      updateReveal(m, d);
    });

    if (els.daySelect) els.daySelect.addEventListener('change', () => {
      const m = parseInt(els.monthSelect.value, 10);
      const d = parseInt(els.daySelect.value, 10);
      updateReveal(m, d);
    });

    // Born Feb 29 special handler
    if (els.btnFeb29) els.btnFeb29.addEventListener('click', () => {
      updateReveal(2, 29);
      showToast('Showing Leap Year rule: Feb 29 → MARCH 4 (and IFC Leap Day is June 29!)');
    });

    // Quick-pick viral preset buttons
    els.presetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        if (chip.dataset.preset === 'today') {
          const now = new Date();
          updateReveal(now.getMonth() + 1, now.getDate());
        } else {
          updateReveal(Number(chip.dataset.month), Number(chip.dataset.day));
        }
      });
    });

    // Story Card Theme Switch & Download
    els.storyThemeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.storyTheme = btn.dataset.storyTheme;
        els.storyThemeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    if (els.btnDownloadStory) els.btnDownloadStory.addEventListener('click', downloadStoryCard);
    if (els.btnDownloadIcs) {
      els.btnDownloadIcs.addEventListener('click', downloadICS2027);
    }
    if (els.btnMoonsIcs) {
      els.btnMoonsIcs.addEventListener('click', downloadICS2027);
    }

    // Copy Share Text
    if (els.btnCopyShare) els.btnCopyShare.addEventListener('click', () => {
      const cfg = window.SOL2027_CONFIG || {};
      const liveOrigin =
        window.location.protocol.startsWith('http') && !window.location.hostname.includes('localhost')
          ? window.location.origin
          : cfg.SITE_URL;
      const shareText = formatShareCopy(state.currentResult, liveOrigin);
      copyToClipboard(shareText, els.copyShareLabel, 'Copy Result to Share');
    });

    // Text a Friend (Smart-Stranger Share)
    async function textAFriend() {
      const lang = getLang();
      const currentResult = (state && state.currentResult) || gregorianToIFC(7, 1, lang);
      const cfg = window.SOL2027_CONFIG || {};
      const liveOrigin =
        window.location.protocol.startsWith('http') && !window.location.hostname.includes('localhost')
          ? window.location.origin
          : (cfg.SITE_URL || 'https://sol-2027.vercel.app');
      const shareText = formatShareCopy(currentResult, liveOrigin, lang);

      if (navigator.share) {
        try {
          await navigator.share({ text: shareText });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const labelEl = els.copyLinkLabel || document.getElementById('btn-copy-link');
      const origText = labelEl ? labelEl.textContent : '';
      const copiedText = lang === 'de' ? 'Kopiert ✓' : lang === 'es' ? 'Copiado ✓' : 'Copied ✓';
      copyToClipboard(shareText, labelEl, origText);
      const toastMsg = lang === 'de' ? 'Text kopiert — bereit zum Verschicken!' : lang === 'es' ? '¡Texto copiado — listo para enviar!' : 'Copied text — ready to text a friend!';
      showToast(toastMsg);
    }

    if (els.btnCopyLink) els.btnCopyLink.addEventListener('click', textAFriend);

    // Wave 25: Inline Friend Comparison Micro-Loop
    function populateCompareDays(m, selectedD) {
      if (!els.compareDay) return;
      const maxD = GREG_MONTHS[m - 1].days;
      const clamped = Math.min(selectedD || 1, maxD);
      els.compareDay.innerHTML = '';
      for (let d = 1; d <= maxD; d++) {
        const opt = document.createElement('option');
        opt.value = String(d);
        opt.textContent = String(d).padStart(2, '0');
        if (d === clamped) opt.selected = true;
        els.compareDay.appendChild(opt);
      }
    }

    function updateCompare() {
      if (!els.compareMonth || !els.compareDay || !els.compareResult) return;
      const lang = getLang();
      const m = parseInt(els.compareMonth.value, 10) || 2;
      const d = parseInt(els.compareDay.value, 10) || 22;
      const friendRes = gregorianToIFC(m, d, lang);
      const solTag = friendRes.isSol ? (lang === 'de' ? ' ★ SOL-Club!' : lang === 'es' ? ' ★ ¡Club SOL!' : ' ★ SOL Club!') : '';
      const prefix = lang === 'de' ? 'Sie/Er:' : lang === 'es' ? 'Su fecha:' : 'Them:';
      els.compareResult.textContent = `${prefix} ${friendRes.displayDate} (${friendRes.perpetualWeekday})${solTag}`;
      return friendRes;
    }

    if (els.compareMonth && els.compareDay) {
      populateCompareDays(2, 22);
      updateCompare();
      els.compareMonth.addEventListener('change', () => {
        const m = parseInt(els.compareMonth.value, 10) || 1;
        const prev = parseInt(els.compareDay.value, 10) || 1;
        populateCompareDays(m, prev);
        updateCompare();
      });
      els.compareDay.addEventListener('change', updateCompare);
    }

    if (els.btnToggleCompare && els.comparePanel) {
      els.btnToggleCompare.addEventListener('click', () => {
        const isOpen = !els.comparePanel.hidden;
        els.comparePanel.hidden = isOpen;
        els.btnToggleCompare.setAttribute('aria-expanded', String(!isOpen));
      });
    }

    if (els.btnShareCompare) {
      els.btnShareCompare.addEventListener('click', async () => {
        const mine = state.currentResult || gregorianToIFC(state.selectedMonth, state.selectedDay);
        const theirs = updateCompare();
        if (!theirs) return;
        const lang = getLang();
        const cfg = window.SOL2027_CONFIG || {};
        const liveOrigin =
          window.location.protocol.startsWith('http') && !window.location.hostname.includes('localhost')
            ? window.location.origin
            : (cfg.SITE_URL || 'https://sol-2027.vercel.app');
        const langPath = lang === 'de' ? '/de' : lang === 'es' ? '/es' : '';
        const link = `${liveOrigin}${langPath}/?m=${mine.gregMonth}&d=${mine.gregDay}`;
        let msg;
        if (lang === 'de') {
          msg = `Im 13-Monate-Kalender von Kodak ist mein Geburtstag ${mine.displayDate} (immer ${mine.perpetualWeekday}) und deiner ${theirs.displayDate} (immer ${theirs.perpetualWeekday}). Matrix & gratis 10-Dateien-Starter-Kit: ${link}`;
        } else if (lang === 'es') {
          msg = `En el calendario de 13 meses de Kodak mi cumpleaños es ${mine.displayDate} (siempre ${mine.perpetualWeekday}) y el tuyo ${theirs.displayDate} (siempre ${theirs.perpetualWeekday}). Matriz y kit gratis de 10 archivos: ${link}`;
        } else {
          msg = `In Kodak's 13-month calendar my birthday is ${mine.displayDate} (always ${mine.perpetualWeekday}) and yours is ${theirs.displayDate} (always ${theirs.perpetualWeekday}). Check the 2027 matrix & free 10-file starter kit: ${link}`;
        }
        if (navigator.share) {
          try {
            await navigator.share({ text: msg });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        copyToClipboard(msg, els.btnShareCompare, els.btnShareCompare.textContent);
        showToast(lang === 'de' ? 'Vergleichstext kopiert!' : lang === 'es' ? '¡Comparación copiada!' : 'Comparison text copied!');
      });
    }

    // Jump to date in matrix
    if (els.btnJumpMatrix) els.btnJumpMatrix.addEventListener('click', () => {
      if (state.currentResult && !state.currentResult.isLeapDayInput) {
        const cell = els.matrix.querySelector(`.mx-cell[data-doy="${state.currentResult.doy}"]`);
        if (cell) {
          setTimeout(() => {
            cell.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }, 260);
        }
      }
    });

    // Matrix Weekday Mode Switch (2027 Real-World vs Perpetual IFC)
    els.modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        if (mode === state.matrixMode) return;
        state.matrixMode = mode;
        els.modeBtns.forEach((b) => {
          const active = b.dataset.mode === mode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderMatrix();
        if (state.currentResult) renderMiniMonth(state.currentResult);
      });
    });

    // Toggle Gregorian 1st Staircase
    if (els.btnToggleStaircase) els.btnToggleStaircase.addEventListener('click', () => {
      state.showStaircase = !state.showStaircase;
      els.btnToggleStaircase.classList.toggle('is-active', state.showStaircase);
      els.btnToggleStaircase.setAttribute('aria-pressed', String(state.showStaircase));
      els.matrix.classList.toggle('staircase-on', state.showStaircase);
    });

    // Matrix Event Delegation (Hover / Focus / Click)
    function resolveCellEvent(e) {
      const cell = e.target.closest('.mx-cell');
      if (!cell) return null;
      return gregorianToIFC(Number(cell.dataset.gregMonth), Number(cell.dataset.gregDay));
    }

    if (els.matrix) els.matrix.addEventListener('mouseover', (e) => {
      const info = resolveCellEvent(e);
      if (info) updateInspector(info);
    });

    if (els.matrix) els.matrix.addEventListener('focusin', (e) => {
      const info = resolveCellEvent(e);
      if (info) updateInspector(info);
    });

    if (els.matrix) els.matrix.addEventListener('click', (e) => {
      const info = resolveCellEvent(e);
      if (!info) return;
      updateReveal(info.gregMonth, info.gregDay);
      showToast(`Selected ${info.displayDate} (${info.gregMonthShort} ${info.gregDay}, 2027)`);
    });

    // Year Day bar interaction
    const selectYearDay = () => {
      updateReveal(12, 31);
      showToast('Selected YEAR DAY (December 29 · Gregorian Dec 31, 2027)');
    };
    if (els.yearDayBar) els.yearDayBar.addEventListener('mouseenter', () => updateInspector(gregorianToIFC(12, 31)));
    if (els.yearDayBar) els.yearDayBar.addEventListener('click', selectYearDay);
    if (els.yearDayBar) els.yearDayBar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectYearDay();
      }
    });

    // Inspector Load in Converter button
    if (els.btnInspSelect) els.btnInspSelect.addEventListener('click', () => {
      if (!state.inspectedResult) return;
      updateReveal(state.inspectedResult.gregMonth, state.inspectedResult.gregDay);
      document.getElementById('converter').scrollIntoView({ behavior: 'smooth' });
    });

    // Why 13x28 Tabs
    els.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = `panel-${btn.dataset.tab}`;
        els.tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        els.tabPanels.forEach((panel) => {
          const active = panel.id === targetId;
          panel.classList.toggle('is-active', active);
          panel.hidden = !active;
        });
      });
    });


  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
