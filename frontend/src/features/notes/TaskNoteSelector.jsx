import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function NoteRow({ actionLabel, disabled, note, onAction, onOpen, symbol }) {
  return (
    <div className="task-note-selector__row">
      <button
        type="button"
        className="task-note-selector__open"
        title={`Otwórz notatkę: ${note.title}`}
        onClick={() => onOpen(note.id)}
      >
        {note.title}
      </button>
      <button
        type="button"
        className="task-note-selector__relation"
        aria-label={`${actionLabel} „${note.title}”`}
        title={actionLabel}
        disabled={disabled}
        onClick={() => onAction(note.id)}
      >
        {symbol}
      </button>
    </div>
  );
}

export default function TaskNoteSelector({
  currentNotes,
  disabled,
  notes,
  onChange,
  onOpenNote,
  selectedNoteIds,
  taskTitle = '',
  variant = 'property',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);
  const searchRef = useRef(null);
  const selectedIds = useMemo(
    () => new Set(selectedNoteIds.map(Number)),
    [selectedNoteIds],
  );
  const selectedNotes = useMemo(() => {
    const notesById = new Map([...currentNotes, ...notes].map((note) => [Number(note.id), note]));
    return selectedNoteIds.map((noteId) => notesById.get(Number(noteId))).filter(Boolean);
  }, [currentNotes, notes, selectedNoteIds]);
  const visibleNotes = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pl-PL');
    const allNotes = [...currentNotes, ...notes].filter((note, index, collection) => (
      collection.findIndex((entry) => Number(entry.id) === Number(note.id)) === index
    ));
    if (!normalized) return allNotes;
    return allNotes.filter((note) => note.title.toLocaleLowerCase('pl-PL').includes(normalized));
  }, [currentNotes, notes, query]);
  const visibleSelectedNotes = visibleNotes.filter((note) => selectedIds.has(Number(note.id)));
  const availableNotes = visibleNotes.filter((note) => !selectedIds.has(Number(note.id)));

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const toggleNote = (noteId) => {
    const numericId = Number(noteId);
    onChange(selectedIds.has(numericId)
      ? selectedNoteIds.filter((selectedId) => Number(selectedId) !== numericId)
      : [...selectedNoteIds, numericId]);
  };

  const openNote = (noteId) => {
    setIsOpen(false);
    setQuery('');
    onOpenNote(noteId);
  };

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
    searchRef.current?.focus({ preventScroll: true });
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
      {variant === 'table' ? (
        <button
          ref={buttonRef}
          type="button"
          className="task-notes-table-cell"
          disabled={disabled}
          aria-label={`Zarządzaj notatkami zadania „${taskTitle}”`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          {selectedNotes.length === 0 ? (
            <span className="task-notes-table-cell__empty">Wybierz notatki</span>
          ) : (
            <>
              <span>{selectedNotes[0].title}</span>
              {selectedNotes.length > 1 && <small>+{selectedNotes.length - 1}</small>}
            </>
          )}
        </button>
      ) : (
        <button
          ref={buttonRef}
          type="button"
          className="task-note-property"
          disabled={disabled}
          aria-label={`Zarządzaj notatkami zadania${taskTitle ? ` „${taskTitle}”` : ''}`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span className="task-note-property__links">
            {selectedNotes.length === 0 ? (
              <span className="task-note-property__empty">Wybierz notatki</span>
            ) : selectedNotes.map((note) => (
              <span key={note.id} className="task-note-property__link" title={note.title}>
                {note.title}
              </span>
            ))}
          </span>
        </button>
      )}

      {isOpen && createPortal(
        <section ref={popoverRef} className="task-note-selector" role="dialog" aria-label="Wybierz notatki">
          <label>
            <span className="sr-only">Szukaj notatki</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Szukaj notatki…"
            />
          </label>
          <div className="task-note-selector__list">
            <section className="task-note-selector__section">
              <h3>Wybrane</h3>
              {visibleSelectedNotes.length === 0 ? (
                <p>{query ? 'Brak pasujących wybranych notatek.' : 'Nie wybrano żadnych notatek.'}</p>
              ) : visibleSelectedNotes.map((note) => (
                <NoteRow
                  key={note.id}
                  note={note}
                  symbol="−"
                  actionLabel="Odłącz notatkę"
                  disabled={disabled}
                  onAction={toggleNote}
                  onOpen={openNote}
                />
              ))}
            </section>
            <section className="task-note-selector__section">
              <h3>Wybierz więcej</h3>
              {availableNotes.length === 0 ? (
                <p>{query ? 'Brak pasujących notatek.' : 'Brak kolejnych notatek.'}</p>
              ) : availableNotes.map((note) => (
                <NoteRow
                  key={note.id}
                  note={note}
                  symbol="+"
                  actionLabel="Dodaj notatkę"
                  disabled={disabled}
                  onAction={toggleNote}
                  onOpen={openNote}
                />
              ))}
            </section>
          </div>
        </section>,
        document.body,
      )}
    </>
  );
}
