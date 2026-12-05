import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';

import NoteGallery from './NoteGallery';
import NoteList from './NoteList';
import CollectionFilterMenu from './CollectionFilterMenu';
import useNoteListColumns from './useNoteListColumns';
import useProjectNotes from './useProjectNotes';
import useProjectTasks from './useProjectTasks';
import useStoredViewPreference from './useStoredViewPreference';

const NOTE_VIEWS = ['list', 'gallery'];

export default function ProjectNotesPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { openDetailPanel, searchQuery, setSearchQuery } = useOutletContext();
  const [notesView, setNotesView] = useStoredViewPreference(
    'story-manager:notes:view:v1',
    NOTE_VIEWS,
    'list',
  );
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [order, setOrder] = useState('oldest');
  const tasksController = useProjectTasks(projectId);
  const {
    clearMutationError,
    createNote,
    deleteNote,
    isLoading,
    isMutating,
    loadError,
    loadNotes,
    mutationError,
    notes,
    updateNote,
  } = useProjectNotes(projectId);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('pl-PL');
    const matchingNotes = query
      ? notes.filter((note) => note.title.toLocaleLowerCase('pl-PL').includes(query))
      : notes;
    return [...matchingNotes].sort((first, second) => {
      if (first.is_pinned !== second.is_pinned) return first.is_pinned ? -1 : 1;
      const difference = new Date(first.created_at) - new Date(second.created_at);
      return (order === 'oldest' ? difference : -difference)
        || (order === 'oldest' ? first.id - second.id : second.id - first.id);
    });
  }, [notes, order, searchQuery]);

  const tasksByNoteId = useMemo(() => {
    const grouped = new Map();
    tasksController.items.forEach((task) => {
      task.project_note_ids.forEach((noteIdValue) => {
        const noteId = Number(noteIdValue);
        grouped.set(noteId, [...(grouped.get(noteId) || []), task]);
      });
    });
    return grouped;
  }, [tasksController.items]);
  const hasLinkedTasks = notes.some((note) => (tasksByNoteId.get(note.id) || []).length > 0);
  const defaultColumnIds = useMemo(() => (hasLinkedTasks ? ['tasks'] : []), [hasLinkedTasks]);
  const { activeColumnIds, toggleColumn } = useNoteListColumns(projectId, defaultColumnIds);
  const showTaskColumn = activeColumnIds.includes('tasks');

  const visibleSelectedIds = useMemo(() => new Set(
    filteredNotes.filter((note) => selectedIds.has(note.id)).map((note) => note.id),
  ), [filteredNotes, selectedIds]);

  const openNote = (noteId, options) => navigate(`/project/${projectId}/notes/${noteId}`, options);
  const openNotePanel = (noteId, event) => openDetailPanel('note', noteId, event);
  const openTask = (taskId) => navigate(`/project/${projectId}/tasks/${taskId}`);

  const createAndOpenNote = async () => {
    if (isMutating) return;
    try {
      const created = await createNote();
      setSearchQuery('');
      openNote(created.id, { state: { focusTitle: true } });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const quickCreateNote = async (title) => {
    await createNote({ title });
    setSearchQuery('');
  };

  const togglePin = async (note) => {
    try {
      await updateNote(note.id, { is_pinned: !note.is_pinned });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const removeNote = async (note) => {
    if (!window.confirm(`Usunąć notatkę „${note.title}”?`)) return;
    try {
      await deleteNote(note.id);
      await tasksController.loadItems();
      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(note.id);
        return next;
      });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const toggleSelection = (noteId) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(noteId)) next.delete(noteId);
      else next.add(noteId);
      return next;
    });
  };

  const deleteSelected = async () => {
    const selectedNotes = filteredNotes.filter((note) => selectedIds.has(note.id));
    if (!selectedNotes.length || !window.confirm(`Usunąć zaznaczone notatki (${selectedNotes.length})?`)) return;
    try {
      await Promise.all(selectedNotes.map((note) => deleteNote(note.id)));
      await tasksController.loadItems();
      setSelectedIds(new Set());
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const changeView = (nextView) => {
    setSelectedIds(new Set());
    setNotesView(nextView);
  };

  const toggleAllVisible = () => {
    setSelectedIds((current) => {
      const allVisibleSelected = filteredNotes.length > 0
        && filteredNotes.every((note) => current.has(note.id));
      const next = new Set(current);
      filteredNotes.forEach((note) => {
        if (allVisibleSelected) next.delete(note.id);
        else next.add(note.id);
      });
      return next;
    });
  };

  useEffect(() => {
    const visibleIds = new Set(filteredNotes.map((note) => note.id));
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setSelectedIds((current) => {
        const next = new Set([...current].filter((id) => visibleIds.has(id)));
        if (next.size === current.size && [...next].every((id) => current.has(id))) return current;
        return next;
      });
    });
    return () => { cancelled = true; };
  }, [filteredNotes]);

  const attachTaskToNote = (note, task) => tasksController.updateItem(task.id, {
    project_note_ids: [...task.project_note_ids, note.id],
  });

  const detachTaskFromNote = (note, task) => tasksController.updateItem(task.id, {
    project_note_ids: task.project_note_ids.filter((noteId) => Number(noteId) !== Number(note.id)),
  });

  const updateNoteTitle = (note, title) => updateNote(note.id, { title });

  return (
    <>
      <header className="project-collection-header">
        <div className="project-collection-header__title">
          <h1>Notatki</h1>
          <span>{notes.length} {notes.length === 1 ? 'notatka' : 'notatek'}</span>
        </div>
      </header>

      <nav className="project-collection-controls" aria-label="Widok notatek">
        <div className="project-notes-segmented">
          <button type="button" className={notesView === 'list' ? 'is-active' : ''} aria-pressed={notesView === 'list'} onClick={() => changeView('list')}>
            Lista
          </button>
          <button type="button" className={notesView === 'gallery' ? 'is-active' : ''} aria-pressed={notesView === 'gallery'} onClick={() => changeView('gallery')}>
            Galeria
          </button>
        </div>
        <div className="project-collection-controls__actions">
          <CollectionFilterMenu
            activeCount={order === 'newest' ? 1 : 0}
            order={order}
            onOrderChange={setOrder}
            onReset={() => setOrder('oldest')}
          />
          <button type="button" className="project-notes-primary" onClick={createAndOpenNote} disabled={isMutating}>
            {isMutating ? 'Tworzenie…' : '+ Nowa notatka'}
          </button>
        </div>
      </nav>

      {mutationError && (
        <div className="project-notes-page__error" role="alert">
          <span>{mutationError}</span>
          <button type="button" onClick={() => {
            clearMutationError();
            tasksController.clearOperationError();
          }} aria-label="Zamknij komunikat">×</button>
        </div>
      )}

      {isLoading ? (
        <div className="project-notes-state">Ładowanie notatek…</div>
      ) : loadError ? (
        <div className="project-notes-state is-error" role="alert">
          <p>{loadError}</p>
          <button type="button" onClick={loadNotes}>Spróbuj ponownie</button>
        </div>
      ) : (
        <main className="project-notes-collection">
          {filteredNotes.length === 0 && (
            <div className="project-notes-empty project-notes-empty--collection">
              <h2>{searchQuery ? 'Brak wyników' : 'Nie ma jeszcze notatek'}</h2>
              <p>{searchQuery ? 'Zmień wyszukiwaną frazę.' : 'Utwórz pierwszy dokument projektu.'}</p>
            </div>
          )}
          {notesView === 'gallery' ? (
            <NoteGallery
              notes={filteredNotes}
              tasksByNoteId={tasksByNoteId}
              disabled={isMutating}
              onOpen={openNote}
              onOpenPanel={openNotePanel}
              onDelete={removeNote}
              onDeleteSelected={deleteSelected}
              onTogglePin={togglePin}
              onQuickCreate={quickCreateNote}
            />
          ) : (
            <NoteList
              activeColumnIds={activeColumnIds}
              notes={filteredNotes}
              tasksByNoteId={tasksByNoteId}
              showTaskColumn={showTaskColumn}
              allTasks={tasksController.items}
              isTaskLoading={tasksController.isLoading}
              taskOperationError={tasksController.operationError || tasksController.loadError}
              pendingTaskIds={tasksController.pendingIds}
              disabled={isMutating}
              onAttachTask={attachTaskToNote}
              onDetachTask={detachTaskFromNote}
              onOpen={openNote}
              onOpenPanel={openNotePanel}
              onOpenTask={openTask}
              onOpenTaskSelector={tasksController.clearOperationError}
              onDelete={removeNote}
              onTogglePin={togglePin}
              onToggleColumn={toggleColumn}
              onUpdateTitle={updateNoteTitle}
              onToggleSelection={toggleSelection}
              onToggleSelectionAll={toggleAllVisible}
              selectedIds={visibleSelectedIds}
              onQuickCreate={quickCreateNote}
            />
          )}
        </main>
      )}
    </>
  );
}
