import { useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';

import { richTextEditorConfig } from '../editors/richTextEditorConfig';
import ProjectPinButton from './ProjectPinButton';
import ProjectTaskReminderButton from './ProjectTaskReminderButton';
import ProjectTaskActionsMenu from './ProjectTaskActionsMenu';
import TaskNoteSelector from './TaskNoteSelector';
import { taskStatusClass } from './taskStatusPresentation';
import useTaskAutosave from './useTaskAutosave';

const TASK_EDITOR_CONTENT_STYLE = `
  body {
    box-sizing: border-box;
    max-width: 900px;
    min-height: 100%;
    margin: 0 auto;
    padding: 28px 22px 80px;
    color: #1f2937;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 16px;
    line-height: 1.65;
  }
  p { margin: 0 0 1em; }
  blockquote {
    margin: 1em 0;
    padding-left: 1em;
    border-left: 3px solid #94a3b8;
    color: #475569;
  }
`;

const TASK_EDITOR_PLUGINS = ['autolink', 'lists', 'link'];
const TASK_EDITOR_TOOLBAR = 'undo redo | blocks | bold italic underline | bullist numlist | blockquote link | removeformat';

function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function TaskEditor({
  compact = false,
  disabled,
  focusTitle,
  notes,
  notesError,
  onBack,
  onDelete,
  onOpenNote,
  onChangeStatus,
  onTogglePin,
  onUpdate,
  registerBeforeNavigation,
  statuses,
  task,
}) {
  const titleRef = useRef(null);
  const editorBodyRef = useRef(null);
  const editorReadyRef = useRef(false);
  const editorReadyFrameRef = useRef(null);
  const {
    draft,
    flush,
    retry,
    saveError,
    saveState,
    setField,
    setFieldAndSave,
  } = useTaskAutosave(task, onUpdate);

  useEffect(() => {
    registerBeforeNavigation(flush);
    return () => registerBeforeNavigation(null);
  }, [flush, registerBeforeNavigation]);

  useEffect(() => {
    if (focusTitle) titleRef.current?.select();
  }, [focusTitle]);

  useEffect(() => () => {
    if (editorReadyFrameRef.current) window.cancelAnimationFrame(editorReadyFrameRef.current);
  }, []);

  useEffect(() => {
    const flushOutsideEditor = (event) => {
      if (editorBodyRef.current?.contains(event.target)) return;
      flush();
    };
    document.addEventListener('pointerdown', flushOutsideEditor, true);
    document.addEventListener('focusin', flushOutsideEditor, true);
    return () => {
      document.removeEventListener('pointerdown', flushOutsideEditor, true);
      document.removeEventListener('focusin', flushOutsideEditor, true);
    };
  }, [flush]);

  const statusLabel = {
    dirty: 'Zmiany oczekują na zapis',
    saving: 'Zapisywanie…',
    saved: 'Zapisano',
    error: 'Błąd zapisu',
  }[saveState];

  const leaveTask = async () => {
    if (await flush()) onBack();
  };

  const changeStatus = async (statusId) => {
    try {
      if (await flush()) await onChangeStatus(statusId);
    } catch {
      // Komunikat prezentuje strona zadania.
    }
  };

  const openNote = async (noteId) => {
    if (await flush()) onOpenNote(noteId);
  };

  const togglePin = async () => {
    try {
      if (await flush()) await onTogglePin();
    } catch {
      // Komunikat prezentuje strona zadania.
    }
  };

  const deleteTask = async () => {
    if (await flush()) onDelete(draft.title);
  };

  return (
    <article className="project-note-document project-task-document" aria-label={`Zadanie ${task.title}`}>
      {!compact && (
        <button type="button" className="project-note-document__back" onClick={leaveTask}>
          ← Zadania
        </button>
      )}

      <header className="project-note-editor__header">
        <input
          ref={titleRef}
          className="project-note-editor__title"
          aria-label="Tytuł zadania"
          value={draft.title}
          maxLength={500}
          onChange={(event) => setField('title', event.target.value)}
        />
        <div className="project-note-editor__actions">
          <ProjectPinButton
            label={`zadanie „${draft.title}”`}
            isPinned={task.is_pinned}
            disabled={disabled}
            onToggle={togglePin}
          />
          <ProjectTaskActionsMenu
            task={{ ...task, title: draft.title }}
            disabled={disabled}
            onDelete={deleteTask}
          />
          <button
            type="button"
            className="project-note-editor__save"
            disabled={disabled || saveState === 'saving' || saveState === 'saved'}
            onClick={() => flush()}
          >
            Zapisz
          </button>
        </div>
      </header>

      <div className="project-note-properties project-task-properties">
        <div className={`project-note-property ${taskStatusClass(task.status)}`}>
          <label htmlFor="task-status">Stan</label>
          <select
            id="task-status"
            value={task.project_task_status_id || ''}
            onChange={(event) => changeStatus(event.target.value)}
            disabled={disabled}
          >
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>{status.name}</option>
            ))}
          </select>
        </div>
        <div className="project-note-property project-task-due-date">
          <label htmlFor="task-due-date">Termin</label>
          <div className="project-task-due-date__controls">
            <input
              id="task-due-date"
              type="date"
              value={draft.due_date}
              onChange={(event) => setField('due_date', event.target.value)}
              disabled={disabled}
            />
            <ProjectTaskReminderButton
              dueDate={draft.due_date}
              isEnabled={draft.reminder_enabled}
              disabled={disabled || saveState === 'saving' || !draft.due_date}
              onToggle={() => setFieldAndSave('reminder_enabled', !draft.reminder_enabled)}
            />
          </div>
        </div>
        <div className="project-note-property">
          <span>Notatki</span>
          <TaskNoteSelector
            currentNotes={task.notes}
            disabled={disabled}
            notes={notes}
            selectedNoteIds={draft.project_note_ids}
            taskTitle={draft.title}
            onChange={(noteIds) => setField('project_note_ids', noteIds)}
            onOpenNote={openNote}
          />
          {notesError && <small className="project-task-property-error">Nie udało się pobrać listy notatek.</small>}
        </div>
        <div className="project-note-property">
          <span>Utworzono</span>
          <time dateTime={task.created_at}>{formatDateTime(task.created_at)}</time>
        </div>
        <div className="project-note-property">
          <span>Wykonano</span>
          <time dateTime={task.completed_at || undefined}>{formatDateTime(task.completed_at)}</time>
        </div>
      </div>

      {saveError && (
        <div className="project-note-editor__error" role="alert">
          <span>{saveError}</span>
          <button type="button" onClick={retry}>Spróbuj ponownie</button>
        </div>
      )}

      <div ref={editorBodyRef} className="project-note-editor__body">
        <span
          className={`project-note-editor__status is-${saveState}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {statusLabel}
        </span>
        <Editor
          key={task.id}
          apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
          initialValue={task.content || ''}
          onInit={() => {
            editorReadyRef.current = false;
            if (editorReadyFrameRef.current) window.cancelAnimationFrame(editorReadyFrameRef.current);
            editorReadyFrameRef.current = window.requestAnimationFrame(() => {
              editorReadyRef.current = true;
            });
          }}
          onEditorChange={(content) => {
            if (!editorReadyRef.current) return;
            setField('content', content);
          }}
          onBlur={() => flush()}
          init={{
            ...richTextEditorConfig({ contentStyle: TASK_EDITOR_CONTENT_STYLE }),
            plugins: TASK_EDITOR_PLUGINS,
            toolbar: TASK_EDITOR_TOOLBAR,
            block_formats: 'Akapit=p; Nagłówek 1=h1; Nagłówek 2=h2; Nagłówek 3=h3',
            statusbar: false,
          }}
        />
      </div>
    </article>
  );
}
