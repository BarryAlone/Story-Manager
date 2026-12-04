import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import NoteTaskSummary from './NoteTaskSummary';
import { taskStatusClass } from './taskStatusPresentation';

function TaskRow({ actionLabel, disabled, onAction, onOpen, symbol, task }) {
  return (
    <div className={`note-task-cell-popover__task ${taskStatusClass(task.status)}`}>
      <button type="button" className="note-task-cell-popover__open" onClick={() => onOpen(task.id)}>
        <strong>{task.title}</strong>
        <span>{task.status?.name || (task.is_completed ? 'Wykonane' : 'Aktywne')}</span>
      </button>
      <button
        type="button"
        className="note-task-cell-popover__relation"
        aria-label={`${actionLabel} „${task.title}”`}
        title={actionLabel}
        disabled={disabled}
        onClick={() => Promise.resolve(onAction(task)).catch(() => {})}
      >
        {symbol}
      </button>
    </div>
  );
}

export default function NoteTaskTableCell({
  availableTasks,
  disabled,
  emptyLabel,
  note,
  onAttach,
  onDetach,
  onOpenTask,
  onOpenSelector,
  operationError,
  pendingIds,
  tasks,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);

  const close = useCallback((restoreFocus = true) => {
    setIsOpen(false);
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const positionPopover = useCallback(() => {
    const button = buttonRef.current;
    const popover = popoverRef.current;
    if (!button || !popover) return;
    const margin = 10;
    const gap = 6;
    const buttonRect = button.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const openAbove = window.innerHeight - buttonRect.bottom < popoverRect.height + gap + margin;
    const top = openAbove ? buttonRect.top - popoverRect.height - gap : buttonRect.bottom + gap;
    popover.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - popoverRect.height - margin))}px`;
    popover.style.left = `${Math.max(margin, Math.min(buttonRect.left, window.innerWidth - popoverRect.width - margin))}px`;
    popover.style.visibility = 'visible';
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    positionPopover();
    popoverRef.current?.querySelector('button')?.focus({ preventScroll: true });
    window.addEventListener('resize', positionPopover);
    window.addEventListener('scroll', positionPopover, true);
    return () => {
      window.removeEventListener('resize', positionPopover);
      window.removeEventListener('scroll', positionPopover, true);
    };
  }, [isOpen, positionPopover]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => {
      if (buttonRef.current?.contains(event.target) || popoverRef.current?.contains(event.target)) return;
      close();
    };
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape, true);
    };
  }, [close, isOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="note-task-table-cell"
        aria-label={`Zarządzaj zadaniami notatki „${note.title}”`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => {
          if (!isOpen) onOpenSelector?.();
          setIsOpen((current) => !current);
        }}
      >
        {tasks.length === 0 && emptyLabel
          ? <span className="note-task-table-cell__empty">{emptyLabel}</span>
          : <NoteTaskSummary tasks={tasks} />}
      </button>

      {isOpen && createPortal(
        <section
          ref={popoverRef}
          className="note-task-cell-popover"
          role="dialog"
          aria-label={`Zadania notatki „${note.title}”`}
        >
          <div className="note-task-cell-popover__section">
            <h3>WYBRANE</h3>
            {tasks.length === 0 ? (
              <p>Nie wybrano żadnych zadań.</p>
            ) : tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                symbol="−"
                actionLabel="Odłącz zadanie"
                disabled={disabled || pendingIds.has(task.id)}
                onAction={(selectedTask) => onDetach(note, selectedTask)}
                onOpen={onOpenTask}
              />
            ))}
          </div>

          <div className="note-task-cell-popover__section">
            <h3>WYBIERZ WIĘCEJ</h3>
            {availableTasks.length === 0 ? (
              <p>Brak nieprzypisanych zadań.</p>
            ) : availableTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                symbol="+"
                actionLabel="Dodaj zadanie do notatki"
                disabled={disabled || pendingIds.has(task.id)}
                onAction={(selectedTask) => onAttach(note, selectedTask)}
                onOpen={onOpenTask}
              />
            ))}
          </div>

          {operationError && <p className="note-task-cell-popover__error" role="alert">{operationError}</p>}
        </section>,
        document.body,
      )}
    </>
  );
}
