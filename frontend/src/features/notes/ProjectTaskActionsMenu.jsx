import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { TaskReminderIcon } from './ProjectTaskReminderButton';
import { taskReminderLabel } from './taskReminderPresentation';

export default function ProjectTaskActionsMenu({
  disabled,
  onDelete,
  onMoveDown,
  onMoveUp,
  onToggleReminder,
  task,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);

  const positionMenu = useCallback(() => {
    const button = buttonRef.current;
    const popover = popoverRef.current;
    if (!button || !popover) return;

    const margin = 8;
    const gap = 5;
    const buttonRect = button.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const openAbove = window.innerHeight - buttonRect.bottom < popoverRect.height + gap + margin
      && buttonRect.top >= popoverRect.height + gap + margin;
    const preferredTop = openAbove
      ? buttonRect.top - popoverRect.height - gap
      : buttonRect.bottom + gap;

    popover.style.top = `${Math.max(margin, Math.min(preferredTop, window.innerHeight - popoverRect.height - margin))}px`;
    popover.style.left = `${Math.max(margin, Math.min(buttonRect.right - popoverRect.width, window.innerWidth - popoverRect.width - margin))}px`;
    popover.style.visibility = 'visible';
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    positionMenu();
    popoverRef.current?.querySelector('[role="menuitem"]:not(:disabled)')?.focus({ preventScroll: true });
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
    };
  }, [isOpen, positionMenu]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => {
      if (buttonRef.current?.contains(event.target) || popoverRef.current?.contains(event.target)) return;
      setIsOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
    };
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape, true);
    };
  }, [isOpen]);

  const runAction = (action) => {
    setIsOpen(false);
    action();
    window.requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="project-task-menu-button"
        aria-label={`Menu zadania: ${task.title}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((current) => !current)}
      >
        …
      </button>
      {isOpen && createPortal(
        <div ref={popoverRef} className="project-note-menu-popover" role="menu">
          {onMoveUp && (
            <button type="button" role="menuitem" onClick={() => runAction(onMoveUp)}>
              Przesuń w górę
            </button>
          )}
          {onMoveDown && (
            <button type="button" role="menuitem" onClick={() => runAction(onMoveDown)}>
              Przesuń w dół
            </button>
          )}
          {onToggleReminder && (
            <button
              type="button"
              role="menuitem"
              className={`project-task-menu-reminder${task.reminder_enabled ? ' is-active' : ''}`}
              disabled={disabled || !task.due_date}
              title={taskReminderLabel(task.due_date, task.reminder_enabled)}
              onClick={() => runAction(onToggleReminder)}
            >
              <TaskReminderIcon />
              {taskReminderLabel(task.due_date, task.reminder_enabled)}
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            className="project-note-menu-popover__delete"
            onClick={() => runAction(onDelete)}
          >
            Usuń
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}
