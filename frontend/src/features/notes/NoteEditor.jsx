import { useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';

import { richTextEditorConfig } from '../editors/richTextEditorConfig';
import NoteActionsMenu from './NoteActionsMenu';
import NoteTasksSection from './NoteTasksSection';
import ProjectPinButton from './ProjectPinButton';
import useNoteAutosave from './useNoteAutosave';

const NOTE_EDITOR_CONTENT_STYLE = `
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

const NOTE_EDITOR_PLUGINS = ['autolink', 'lists', 'link'];
const NOTE_EDITOR_TOOLBAR = 'undo redo | blocks | bold italic underline | bullist numlist | blockquote link | removeformat';

function formatUpdatedAt(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function NoteEditor({
  compact = false,
  disabled,
  focusTitle,
  note,
  onBack,
  onDelete,
  onOpenTask,
  onTogglePin,
  onUpdate,
  registerBeforeNavigation,
  tasksController,
}) {
  const titleRef = useRef(null);
  const editorBodyRef = useRef(null);
  const editorReadyRef = useRef(false);
  const editorReadyFrameRef = useRef(null);
  const {
    draft,
    flush,
    lastSavedAt,
    retry,
    saveError,
    saveState,
    setContent,
    setTitle,
  } = useNoteAutosave(note, onUpdate);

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

  const leaveNote = async () => {
    if (await flush()) onBack();
  };

  const togglePin = async () => {
    try {
      if (await flush()) await onTogglePin();
    } catch {
      // Komunikat jest prezentowany przez stronę notatki.
    }
  };

  const openTask = async (taskId) => {
    if (await flush()) onOpenTask(taskId);
  };

  const deleteNote = async () => {
    if (await flush()) onDelete(draft.title);
  };

  return (
    <article className="project-note-document" aria-label={`Notatka ${note.title}`}>
      {!compact && (
        <button type="button" className="project-note-document__back" onClick={leaveNote}>
          ← Notatki
        </button>
      )}

      <header className="project-note-editor__header">
        <input
          ref={titleRef}
          className="project-note-editor__title"
          aria-label="Tytuł notatki"
          value={draft.title}
          maxLength={160}
          onChange={(event) => setTitle(event.target.value)}
        />
        <div className="project-note-editor__actions">
          <ProjectPinButton
            label={`notatkę „${draft.title}”`}
            isPinned={note.is_pinned}
            disabled={disabled}
            onToggle={togglePin}
          />
          <NoteActionsMenu
            note={{ ...note, title: draft.title }}
            disabled={disabled}
            showPinAction={false}
            onDelete={deleteNote}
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

      <div className="project-note-properties">
        <NoteTasksSection
          note={{ ...note, title: draft.title }}
          onOpenTask={openTask}
          tasksController={tasksController}
        />
        <div className="project-note-property">
          <span>Zmieniono</span>
          <time dateTime={lastSavedAt || undefined}>{formatUpdatedAt(lastSavedAt)}</time>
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
          key={note.id}
          apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
          initialValue={note.content || ''}
          onInit={() => {
            editorReadyRef.current = false;
            if (editorReadyFrameRef.current) window.cancelAnimationFrame(editorReadyFrameRef.current);
            editorReadyFrameRef.current = window.requestAnimationFrame(() => {
              editorReadyRef.current = true;
            });
          }}
          onEditorChange={(content) => {
            if (!editorReadyRef.current) return;
            setContent(content);
          }}
          onBlur={() => flush()}
          init={{
            ...richTextEditorConfig({ contentStyle: NOTE_EDITOR_CONTENT_STYLE }),
            plugins: NOTE_EDITOR_PLUGINS,
            toolbar: NOTE_EDITOR_TOOLBAR,
            block_formats: 'Akapit=p; Nagłówek 1=h1; Nagłówek 2=h2; Nagłówek 3=h3',
            statusbar: false,
          }}
        />
      </div>
    </article>
  );
}
