import NoteActionsMenu from './NoteActionsMenu';
import NoteTaskSummary from './NoteTaskSummary';
import ProjectPinButton from './ProjectPinButton';
import QuickCreate from './QuickCreate';
import SplitOpenButton from './SplitOpenButton';

export default function NoteGallery({ disabled, notes, onDelete, onOpen, onOpenPanel, onQuickCreate, onTogglePin, tasksByNoteId }) {
  return (
    <div className="project-notes-gallery" aria-label="Galeria notatek">
      {notes.map((note) => (
        <article
          key={note.id}
          className="project-note-card"
          onClick={(event) => {
            if (event.target.closest('button, a, input, select, textarea, [role="menu"], .note-task-summary')) return;
            onOpen(note.id);
          }}
        >
          <div className="project-note-card__main">
            <span className="project-note-card__heading">
              <button type="button" className="project-note-card__title" title={note.title} onClick={() => onOpen(note.id)}>{note.title}</button>
            </span>
            <NoteTaskSummary tasks={tasksByNoteId.get(note.id) || []} />
          </div>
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
          <div className="project-note-card__open">
            <SplitOpenButton compact label={note.title} onOpen={() => onOpen(note.id)} onOpenPanel={(opener) => onOpenPanel(note.id, opener)} />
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
