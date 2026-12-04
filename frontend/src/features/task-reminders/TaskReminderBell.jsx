import { useEffect, useRef } from 'react';

import { calendarDayDifference, formatReminderDate, reminderTimeLabel } from './taskReminderDates';

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </svg>
  );
}

export default function TaskReminderBell({
  error,
  isBannerVisible,
  isOpen,
  onBannerVisibilityChange,
  onOpenChange,
  onOpenTask,
  reminders,
}) {
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const hasOverdue = reminders.some((reminder) => calendarDayDifference(reminder.due_date) < 0);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOutside = (event) => {
      if (wrapperRef.current?.contains(event.target)) return;
      onOpenChange(false);
      buttonRef.current?.focus({ preventScroll: true });
    };
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onOpenChange(false);
      buttonRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape, true);
    };
  }, [isOpen, onOpenChange]);

  const openTask = (taskId) => {
    onOpenChange(false);
    onOpenTask(taskId);
  };

  return (
    <div ref={wrapperRef} className="task-reminder-bell">
      <button
        ref={buttonRef}
        type="button"
        className="task-reminder-bell__button"
        aria-label="Przypomnienia o zadaniach"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => onOpenChange(!isOpen)}
      >
        <BellIcon />
        {reminders.length > 0 && (
          <span className={`task-reminder-bell__count${hasOverdue ? ' is-overdue' : ''}`}>
            {reminders.length > 99 ? '99+' : reminders.length}
          </span>
        )}
      </button>

      {isOpen && (
        <section className="task-reminder-popover" role="dialog" aria-label="Aktywne przypomnienia">
          <header>Przypomnienia</header>
          <label className="task-reminder-popover__banner-option">
            <input
              type="checkbox"
              checked={isBannerVisible}
              onChange={(event) => onBannerVisibilityChange(event.target.checked)}
            />
            <span className="task-reminder-popover__banner-toggle" aria-hidden="true">
              <BellIcon />
            </span>
            <span>Pokazuj przypomnienia u góry strony</span>
          </label>
          {error && <p className="task-reminder-popover__error" role="alert">{error}</p>}
          {!error && reminders.length === 0 && (
            <p className="task-reminder-popover__empty">Brak aktywnych przypomnień</p>
          )}
          {reminders.length > 0 && (
            <ul>
              {reminders.map((reminder) => (
                <li key={reminder.id}>
                  <button type="button" onClick={() => openTask(reminder.id)}>
                    <strong>{reminder.title}</strong>
                    <span className={calendarDayDifference(reminder.due_date) < 0 ? 'is-overdue' : ''}>
                      {reminderTimeLabel(reminder.due_date)} · {formatReminderDate(reminder.due_date)}
                    </span>
                    {reminder.notes.length > 0 && (
                      <small title={reminder.notes.map((note) => note.title).join(', ')}>
                        {reminder.notes.map((note) => note.title).join(', ')}
                      </small>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
