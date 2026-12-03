import NoteActionsMenu from './NoteActionsMenu';
import NoteTaskSummary from './NoteTaskSummary';
import QuickCreate from './QuickCreate';

function formatUpdatedAt(value) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export default function NoteGallery({ disabled, notes, onDelete, onOpen, onQuickCreate, onTogglePin, tasksByNoteId }) {
  return (
    <div className="project-notes-gallery" aria-label="Galeria notatek">
      {notes.map((note) => (
        <article key={note.id} className="project-note-card">
          <button type="button" className="project-note-card__main" onClick={() => onOpen(note.id)}>
            <span className="project-note-card__heading">
              <span className="project-note-card__title" title={note.title}>{note.title}</span>
              {note.is_pinned && <span className="project-note-card__pin" title="Przypięta">●</span>}
            </span>
            <NoteTaskSummary limit={3} tasks={tasksByNoteId.get(note.id) || []} />
            <time className="project-note-card__date" dateTime={note.updated_at}>
              Zmieniono {formatUpdatedAt(note.updated_at)}
            </time>
          </button>
          <NoteActionsMenu
            note={note}
            disabled={disabled}
            onTogglePin={() => onTogglePin(note)}
            onDelete={() => onDelete(note)}
          />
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
