import { getCalendarMonthNames, getReferenceDate } from '../utils/dateUtils';

export const REVENUE_SERIES_BY_TIMEFRAME = {
  '7d': [
    { label: 'Mon', current: 78500, previous: 71200 },
    { label: 'Tue', current: 86400, previous: 76800 },
    { label: 'Wed', current: 82100, previous: 79400 },
    { label: 'Thu', current: 94600, previous: 83100 },
    { label: 'Fri', current: 102400, previous: 89500 },
    { label: 'Sat', current: 96200, previous: 88200 },
    { label: 'Sun', current: 102600, previous: 91400 },
  ],
  '30d': [
    { label: 'Nov 08', current: 285000, previous: 248000 },
    { label: 'Nov 12', current: 312000, previous: 269000 },
    { label: 'Nov 16', current: 298000, previous: 274000 },
    { label: 'Nov 20', current: 346000, previous: 295000 },
    { label: 'Nov 24', current: 382000, previous: 318000 },
    { label: 'Nov 28', current: 410000, previous: 342000 },
    { label: 'Dec 02', current: 452600, previous: 368000 },
  ],
  '90d': [
    { label: 'Sep W1', current: 680000, previous: 590000 },
    { label: 'Sep W3', current: 745000, previous: 625000 },
    { label: 'Oct W1', current: 790000, previous: 670000 },
    { label: 'Oct W3', current: 842000, previous: 715000 },
    { label: 'Nov W1', current: 915000, previous: 760000 },
    { label: 'Nov W3', current: 984000, previous: 810000 },
    { label: 'Dec W1', current: 1068000, previous: 865000 },
  ],
  '12m': [
    { label: 'Jan', current: 1740000, previous: 1410000 },
    { label: 'Mar', current: 1980000, previous: 1580000 },
    { label: 'May', current: 2140000, previous: 1720000 },
    { label: 'Jul', current: 2390000, previous: 1890000 },
    { label: 'Sep', current: 2620000, previous: 2060000 },
    { label: 'Nov', current: 2890000, previous: 2280000 },
    { label: 'Dec', current: 3120000, previous: 2450000 },
  ],
};

/**
 * Build an accurate calendar-month-to-date comparison (e.g., Dec 1–8 vs Nov 1–8)
 * derived from the reference date so calendar comparisons are never misrepresented as rolling 30d.
 */
export function getCalendarMonthComparison(referenceDate = getReferenceDate()) {
  const { currentLabel, previousLabel, currentShort, previousShort, currentDayOfMonth } =
    getCalendarMonthNames(referenceDate);

  const dailyPoints = [
    { day: 'Day 1', current: 112000, previous: 96000 },
    { day: 'Day 2', current: 124500, previous: 104000 },
    { day: 'Day 3', current: 118200, previous: 108500 },
    { day: 'Day 4', current: 136800, previous: 115200 },
    { day: 'Day 5', current: 142400, previous: 121000 },
    { day: 'Day 6', current: 151000, previous: 126400 },
    { day: 'Day 7', current: 148600, previous: 130200 },
    { day: 'Day 8', current: 162500, previous: 134700 },
  ].slice(0, Math.min(Math.max(currentDayOfMonth, 1), 8));

  const currentTotal = dailyPoints.reduce((acc, pt) => acc + pt.current, 0);
  const previousTotal = dailyPoints.reduce((acc, pt) => acc + pt.previous, 0);
  const delta = currentTotal - previousTotal;
  const growthPct = Number(((delta / Math.max(previousTotal, 1)) * 100).toFixed(1));

  return {
    currentLabel: `${currentLabel} (MTD: Days 1–${dailyPoints.length})`,
    previousLabel: `${previousLabel} (Days 1–${dailyPoints.length})`,
    currentShort,
    previousShort,
    currentTotal,
    previousTotal,
    delta,
    growthPct,
    series: dailyPoints.map((pt) => ({
      label: pt.day,
      current: pt.current,
      previous: pt.previous,
    })),
  };
}

export const REVENUE_BY_CHANNEL = [
  { channel: 'NEFT / Enterprise Wire', amount: 1142000, share: 45.9 },
  { channel: 'UPI Autopay', amount: 684000, share: 27.5 },
  { channel: 'Corporate Credit Cards', amount: 412600, share: 16.6 },
  { channel: 'Net Banking', amount: 247000, share: 10.0 },
];
