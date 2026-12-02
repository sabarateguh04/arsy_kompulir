const PERIODS = ['harian', 'bulanan', 'semester', 'tahunan'];
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function parseIso(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== day
  ) return null;
  return { year, month, day };
}

function iso(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function lastDay(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function addDays(value, days) {
  const parts = parseIso(value);
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  date.setUTCDate(date.getUTCDate() + days);
  return iso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function longDate(value) {
  const parts = parseIso(value);
  if (!parts) return value || '';
  return `${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}`;
}

function rangeLabel(start, end) {
  if (start === end) return longDate(start);
  const a = parseIso(start);
  const b = parseIso(end);
  if (a.year === b.year && a.month === b.month) {
    return `${a.day}–${b.day} ${MONTHS[a.month - 1]} ${a.year}`;
  }
  if (a.year === b.year) {
    return `${a.day} ${MONTHS[a.month - 1]}–${b.day} ${MONTHS[b.month - 1]} ${a.year}`;
  }
  return `${longDate(start)}–${longDate(end)}`;
}

function periodOf(periode, anchor) {
  const kind = PERIODS.includes(periode) ? periode : 'harian';
  const parts = parseIso(anchor);
  if (!parts) return null;
  const { year, month } = parts;

  if (kind === 'harian') {
    const previous = addDays(anchor, -1);
    return {
      periode: kind,
      start: anchor,
      end: anchor,
      previousStart: previous,
      previousEnd: previous,
      label: longDate(anchor),
      previousLabel: longDate(previous),
    };
  }

  if (kind === 'bulanan') {
    const previousMonth = month === 1 ? 12 : month - 1;
    const previousYear = month === 1 ? year - 1 : year;
    const start = iso(year, month, 1);
    const previousStart = iso(previousYear, previousMonth, 1);
    const previousEnd = iso(previousYear, previousMonth, lastDay(previousYear, previousMonth));
    return {
      periode: kind,
      start,
      end: anchor,
      previousStart,
      previousEnd,
      label: rangeLabel(start, anchor),
      previousLabel: `${MONTHS[previousMonth - 1]} ${previousYear}`,
    };
  }

  if (kind === 'semester') {
    const firstHalf = month <= 6;
    const start = iso(year, firstHalf ? 1 : 7, 1);
    const previousStart = firstHalf ? iso(year - 1, 7, 1) : iso(year, 1, 1);
    const previousEnd = firstHalf ? iso(year - 1, 12, 31) : iso(year, 6, 30);
    return {
      periode: kind,
      start,
      end: anchor,
      previousStart,
      previousEnd,
      label: rangeLabel(start, anchor),
      previousLabel: firstHalf ? `Semester II ${year - 1}` : `Semester I ${year}`,
    };
  }

  const start = iso(year, 1, 1);
  return {
    periode: 'tahunan',
    start,
    end: anchor,
    previousStart: iso(year - 1, 1, 1),
    previousEnd: iso(year - 1, 12, 31),
    label: rangeLabel(start, anchor),
    previousLabel: String(year - 1),
  };
}

function filtersFor(span, extra) {
  return {
    ...extra,
    periode: span.periode,
    mulai: span.start,
    sampai: span.end,
    pembandingMulai: span.previousStart,
    pembandingSampai: span.previousEnd,
    label: span.label,
    pembandingLabel: span.previousLabel,
  };
}

module.exports = { PERIODS, periodOf, filtersFor };
