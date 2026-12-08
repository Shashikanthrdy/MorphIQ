/**
 * Centralized date & calendar-period utilities for MorphIQ.
 * Ensures UI headers, intent period filters, and sample data use one consistent date source.
 */

export function getReferenceDate() {
  return new Date();
}

export function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRelativeDateParts(daysAgo = 0, timeStr = '12:00', referenceDate = getReferenceDate()) {
  const d = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - daysAgo
  );
  const dateKey = formatDateKey(d);
  return {
    date: `${dateKey} ${timeStr}`,
    isoDate: `${dateKey}T${timeStr}:00`,
  };
}

export function getCalendarMonthNames(referenceDate = getReferenceDate()) {
  const currentMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
  const previousMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - 1, 1);
  const formatter = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });
  const shortFormatter = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' });

  return {
    currentLabel: formatter.format(currentMonth),
    previousLabel: formatter.format(previousMonth),
    currentShort: shortFormatter.format(currentMonth),
    previousShort: shortFormatter.format(previousMonth),
    currentDayOfMonth: referenceDate.getDate(),
  };
}

export const PERIOD_LABELS = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  last_30_days: 'Last 30 Days',
  last_90_days: 'Last 90 Days',
};

export function getTimeGreeting(date = getReferenceDate()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getWelcomeHeading(date = getReferenceDate()) {
  return `${getTimeGreeting(date)}, Welcome to MorphIQ.`;
}
