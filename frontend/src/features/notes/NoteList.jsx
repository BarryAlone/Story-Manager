import { useEffect, useRef, useState } from 'react';

import NoteActionsMenu from './NoteActionsMenu';
import InlineEditableTitle from './InlineEditableTitle';
import NoteListColumnMenu from './NoteListColumnMenu';
import NoteTaskTableCell from './NoteTaskTableCell';
import ProjectPinButton from './ProjectPinButton';
import SelectionToolbar, { SelectionHeaderCheckbox } from './SelectionToolbar';

function formatUpdatedAt(value) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

export default function NoteList({
  activeColumnIds,
  allTasks,
  disabled,
  isTaskLoading,
  notes,
  onAttachTask,
  onDetachTask,
  onDelete,
  onDeleteSelected,
  onOpen,
  onOpenPanel,
  onOpenTask,
  onOpenTaskSelector,
  onQuickCreate,
  onToggleColumn,
  onTogglePin,
  onToggleSelection = () => {},
  onToggleSelectionAll = () => {},
  onUpdateTitle,
  pendingTaskIds,
  selectedIds = new Set(),
  showTaskColumn,
  taskOperationError,
  tasksByNoteId,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState('Nowa notatka');
  const titleRef = useRef(null);

  useEffect(() => {
    if (!isCreating) return;
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.select();
  }, [isCreating]);

  const startCreating = () => {
    setTitle('Nowa notatka');
    setIsCreating(true);
  };

  const cancelCreating = () => {
    if (isSubmitting) return;
    setIsCreating(false);
  };

  const saveDraft = async () => {
    const normalizedTitle = title.trim();
    if (!normalizedTitle || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onQuickCreate(normalizedTitle);
      setIsCreating(false);
    } catch {
      titleRef.current?.focus({ preventScroll: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="project-table-selection-shell project-table-selection-shell--notes">
      <SelectionToolbar
        anchorId="notes-selection-checkbox"
        count={selectedIds.size}
        disabled={disabled}
        onDelete={onDeleteSelected}
      />
      <div
        className={`project-notes-table${showTaskColumn ? ' has-task-column' : ''}`}
        aria-label="Lista notatek"
      >
        <div className="project-notes-table__header">
          <SelectionHeaderCheckbox
            id="notes-selection-checkbox"
            selectedCount={selectedIds.size}
            totalCount={notes.length}
            onToggle={onToggleSelectionAll}
          />
          <span className="project-notes-table__name">Nazwa</span>
          {showTaskColumn && <span className="project-notes-table__tasks">Zadania</span>}
          <span className="project-notes-table__date">Zmieniono</span>
          <span className="project-notes-table__actions">
            <span className="sr-only">Kolumny i akcje</span>
            <NoteListColumnMenu activeColumnIds={activeColumnIds} onToggleColumn={onToggleColumn} />
          </span>
        </div>

        <div>
          {notes.map((note) => (
            <div key={note.id} className={`project-notes-table__row${selectedIds.has(note.id) ? ' is-selected' : ''}`}>
              <label className="project-row-selection" title={`Zaznacz notatkę „${note.title}”`}>
                <span className="sr-only">Zaznacz notatkę „{note.title}”</span>
                <input
                  type="checkbox"
                  checked={selectedIds.has(note.id)}
                  onChange={() => onToggleSelection(note.id)}
                />
              </label>
              <span className="project-notes-table__name">
                <ProjectPinButton
                  label={`notatkę „${note.title}”`}
                  isPinned={note.is_pinned}
                  disabled={disabled}
                  onToggle={() => onTogglePin(note)}
                />
                <InlineEditableTitle
                  label={`Tytuł notatki „${note.title}”`}
                  value={note.title}
                  maxLength={160}
                  disabled={disabled}
                  onSave={(title) => onUpdateTitle(note, title)}
                  onOpen={() => onOpen(note.id)}
                  onOpenPanel={(event) => onOpenPanel(note.id, event)}
                />
              </span>
              {showTaskColumn && (
                <span className="project-notes-table__tasks">
                  <NoteTaskTableCell
                    note={note}
                    tasks={tasksByNoteId.get(note.id) || []}
                    availableTasks={allTasks.filter((task) => !task.project_note_ids.some(
                      (noteId) => Number(noteId) === Number(note.id),
                    ))}
                    disabled={disabled || isTaskLoading}
                    operationError={taskOperationError}
                    pendingIds={pendingTaskIds}
                    onOpenSelector={onOpenTaskSelector}
                    onAttach={onAttachTask}
                    onDetach={onDetachTask}
                    onOpenTask={onOpenTask}
                  />
                </span>
              )}
              <time className="project-notes-table__date" dateTime={note.updated_at}>
                {formatUpdatedAt(note.updated_at)}
              </time>
              <span className="project-notes-table__actions">
                <NoteActionsMenu
                  note={note}
                  disabled={disabled}
                  onTogglePin={() => onTogglePin(note)}
                  onDelete={() => onDelete(note)}
                  showPinAction={false}
                />
              </span>
            </div>
          ))}
          {isCreating && (
            <form
              className="project-notes-table__row project-notes-table__draft"
              onSubmit={(event) => {
                event.preventDefault();
                saveDraft();
              }}
              onBlur={(event) => {
                if (event.currentTarget.contains(event.relatedTarget)) return;
                saveDraft();
              }}
            >
              <span className="project-notes-table__name">
                <span className="project-pin-button-placeholder" aria-hidden="true" />
                <label className="sr-only" htmlFor="new-note-list-title">Tytuł nowej notatki</label>
                <input
                  ref={titleRef}
                  id="new-note-list-title"
                  type="text"
                  value={title}
                  maxLength={160}
                  disabled={disabled || isSubmitting}
                  onChange={(event) => setTitle(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Escape') return;
                    event.preventDefault();
                    cancelCreating();
                  }}
                />
              </span>
              {showTaskColumn && <span className="project-notes-table__tasks" />}
              <span className="project-notes-table__date">Po zapisie</span>
              <span className="project-notes-table__actions" />
            </form>
          )}
        </div>
      </div>
      <button
        type="button"
        className="project-table-create-trigger project-table-create-trigger--notes"
        disabled={disabled || isCreating}
        onClick={startCreating}
      >
        + Nowa notatka
      </button>
    </div>
  );
}
