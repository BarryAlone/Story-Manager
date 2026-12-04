import NoteActionsMenu from './NoteActionsMenu';
import NoteTaskSummary from './NoteTaskSummary';
import ProjectPinButton from './ProjectPinButton';
import QuickCreate from './QuickCreate';

export default function NoteGallery({ disabled, notes, onDelete, onOpen, onQuickCreate, onTogglePin, tasksByNoteId }) {
  return (
    <div className="project-notes-gallery" aria-label="Galeria notatek">
      {notes.map((note) => (
        <article key={note.id} className="project-note-card">
          <button type="button" className="project-note-card__main" onClick={() => onOpen(note.id)}>
            <span className="project-note-card__heading">
              <span className="project-note-card__title" title={note.title}>{note.title}</span>
            </span>
            <NoteTaskSummary tasks={tasksByNoteId.get(note.id) || []} />
          </button>
          <div className="project-note-card__actions">
            <ProjectPinButton
              label={`notatkę „${note.title}”`}
              isPinned={note.is_pinned}
              disabled={disabled}
              onToggle={() => onTogglePin(note)}
            />
            <NoteActionsMenu
              note={note}
              disabled={disabled}
              showPinAction={false}
              onDelete={() => onDelete(note)}
            />
          </div>
        </article>
      ))}
      <QuickCreate
        buttonLabel="+ Nowa notatka"
        className="quick-create--note-card"
        disabled={disabled}
        inputLabel="Tytuł nowej notatki"
        placeholder="Tytuł notatki…"
        onCreate={onQuickCreate}
      />
    </div>
  );
}
