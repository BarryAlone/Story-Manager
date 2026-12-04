import { taskReminderLabel } from './taskReminderPresentation';

export function TaskReminderIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </svg>
  );
}

export default function ProjectTaskReminderButton({
  disabled = false,
  dueDate,
  isEnabled,
  onToggle,
  variant = 'default',
}) {
  const label = taskReminderLabel(dueDate, isEnabled);

  return (
    <button
      type="button"
      className={`project-task-reminder-toggle${isEnabled ? ' is-active' : ''}${variant === 'compact' ? ' is-compact' : ''}`}
      aria-label={label}
      title={label}
      aria-pressed={isEnabled}
      disabled={disabled || !dueDate}
      onClick={onToggle}
    >
      <TaskReminderIcon />
    </button>
  );
}
