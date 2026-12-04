import { reminderTimeLabel } from './taskReminderDates';

export default function TaskReminderBanner({ onOpenAll, onOpenTask, reminders }) {
  if (reminders.length === 0) return null;

  const [mostUrgent] = reminders;
  const remainingCount = reminders.length - 1;

  return (
    <aside className="task-reminder-banner" aria-label="Najpilniejsze przypomnienie">
      <button type="button" onClick={() => onOpenTask(mostUrgent.id)}>
        „{mostUrgent.title}”
      </button>
      <span>— {reminderTimeLabel(mostUrgent.due_date)}</span>
      {remainingCount > 0 && (
        <>
          <span aria-hidden="true">·</span>
          <button type="button" onClick={onOpenAll}>
            {remainingCount} {remainingCount === 1 ? 'inne przypomnienie' : 'inne przypomnienia'}
          </button>
        </>
      )}
    </aside>
  );
}
