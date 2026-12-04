export function taskReminderLabel(dueDate, isEnabled) {
  if (!dueDate) return 'Najpierw ustaw termin';
  return isEnabled ? 'Wyłącz przypomnienie' : 'Włącz przypomnienie';
}
