import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';

import NoteEditor from './NoteEditor';
import { isAbortError, projectNotesApi } from './notesApi';
import useProjectTasks from './useProjectTasks';
import './projectNotes.css';

export default function ProjectNotePage() {
  const { noteId, projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { registerBeforeNavigation } = useOutletContext();
  const requestKey = `${projectId}:${noteId}`;
  const [state, setState] = useState({ key: null, note: null, error: '' });
  const [mutationError, setMutationError] = useState('');
  const [isMutating, setIsMutating] = useState(false);
  const tasksController = useProjectTasks(projectId);
  const { updateNoteReference } = tasksController;

  useEffect(() => {
    const controller = new AbortController();
    projectNotesApi.show(noteId, controller.signal)
      .then((note) => {
        if (Number(note.project_id) !== Number(projectId)) {
          setState({ key: requestKey, note: null, error: 'Nie znaleziono notatki w tym projekcie.' });
          return;
        }
        setState({ key: requestKey, note, error: '' });
      })
      .catch((error) => {
        if (isAbortError(error)) return;
        setState({
          key: requestKey,
          note: null,
          error: error.message || 'Nie udało się pobrać notatki.',
        });
      });
    return () => controller.abort();
  }, [noteId, projectId, requestKey]);

  const updateNote = useCallback(async (currentNoteId, values, signal) => {
    setMutationError('');
    const updated = await projectNotesApi.update(currentNoteId, values, signal);
    updateNoteReference(updated);
    return updated;
  }, [updateNoteReference]);

  const togglePin = async () => {
    if (!state.note || isMutating) return;
    setIsMutating(true);
    setMutationError('');
    try {
      const updated = await projectNotesApi.update(state.note.id, { is_pinned: !state.note.is_pinned });
      setState((current) => current.key === requestKey ? { ...current, note: updated } : current);
    } catch (error) {
      setMutationError(error.message || 'Nie udało się zmienić przypięcia notatki.');
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const deleteNote = async (currentTitle) => {
    if (!state.note || isMutating || !window.confirm(`Usunąć notatkę „${currentTitle || state.note.title}”?`)) return;
    setIsMutating(true);
    setMutationError('');
    try {
      await projectNotesApi.remove(state.note.id);
      navigate(`/project/${projectId}/notes`, { replace: true });
    } catch (error) {
      setMutationError(error.message || 'Nie udało się usunąć notatki.');
      setIsMutating(false);
    }
  };

  if (state.key !== requestKey) {
    return <div className="project-notes-state">Ładowanie notatki…</div>;
  }

  if (state.error || !state.note) {
    return (
      <div className="project-notes-state is-error" role="alert">
        <p>{state.error || 'Nie znaleziono notatki.'}</p>
        <button type="button" onClick={() => navigate(`/project/${projectId}/notes`)}>Wróć do notatek</button>
      </div>
    );
  }

  return (
    <main className="project-notes-page--document">
      {mutationError && <div className="project-notes-page__error" role="alert">{mutationError}</div>}
      <NoteEditor
        note={state.note}
        disabled={isMutating}
        focusTitle={location.state?.focusTitle === true}
        tasksController={tasksController}
        registerBeforeNavigation={registerBeforeNavigation}
        onBack={() => navigate(`/project/${projectId}/notes`)}
        onOpenTask={(taskId) => navigate(`/project/${projectId}/tasks/${taskId}`)}
        onTogglePin={togglePin}
        onDelete={deleteNote}
        onUpdate={updateNote}
      />
    </main>
  );
}
