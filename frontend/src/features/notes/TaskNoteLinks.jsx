export default function TaskNoteLinks({ notes, onOpenNote }) {
  if (notes.length === 0) return null;

  const visibleNotes = notes.slice(0, 2);
  const remainingCount = notes.length - visibleNotes.length;
  const hasMultipleVisibleNotes = visibleNotes.length > 1;

  return (
    <span
      className={`task-note-links${hasMultipleVisibleNotes ? ' has-multiple' : ''}`}
      aria-label={`${notes.length} powiązanych notatek`}
    >
      {visibleNotes.map((note) => (
        <button
          key={note.id}
          type="button"
          className="project-tasks-item__note"
          onClick={() => onOpenNote(note.id)}
          title={`Otwórz notatkę: ${note.title}`}
        >
          {note.title}
        </button>
      ))}
      {remainingCount > 0 && <span title={`${remainingCount} kolejnych notatek`}>+{remainingCount}</span>}
    </span>
  );
}
