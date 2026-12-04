export function parseCalendarDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function calendarDayDifference(value, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parseCalendarDate(value) - today) / 86_400_000);
}

export function reminderTimeLabel(value, now = new Date()) {
  const difference = calendarDayDifference(value, now);
  if (difference === 0) return 'Termin dzisiaj';
  if (difference === 1) return 'Termin jutro';
  if (difference > 1) return `Termin za ${difference} dni`;
  if (difference === -1) return '1 dzień po terminie';
  return `${Math.abs(difference)} dni po terminie`;
}

export function formatReminderDate(value) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parseCalendarDate(value));
}
