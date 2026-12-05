import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import NoteEditor from './NoteEditor';
import TaskEditor from './TaskEditor';
import { isAbortError, projectNotesApi, projectTasksApi } from './notesApi';
import useProjectNotes from './useProjectNotes';
import useProjectTasks from './useProjectTasks';

export default function DetailPanel({ itemId, onClose, onOpenFullPage, registerBeforeNavigation, type }) {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const requestKey = `${projectId}:${type}:${itemId}`;
  const isValidRequest = ['note', 'task'].includes(type) && /^\d+$/.test(String(itemId || ''));
  const [state, setState] = useState({ key: null, item: null, statuses: [], error: '' });
  const [mutationError, setMutationError] = useState('');
  const [isMutating, setIsMutating] = useState(false);
  const notesController = useProjectNotes(projectId);
  const tasksController = useProjectTasks(projectId);

  useEffect(() => {
    if (!isValidRequest) return undefined;
    const controller = new AbortController();
    const itemRequest = type === 'note'
      ? projectNotesApi.show(itemId, controller.signal)
      : projectTasksApi.show(itemId, controller.signal);
    const statusesRequest = type === 'task'
      ? projectTasksApi.statuses(projectId, controller.signal)
      : Promise.resolve([]);
    Promise.all([itemRequest, statusesRequest]).then(([item, statuses]) => {
      if (Number(item.project_id) !== Number(projectId)) {
        setState({ key: requestKey, item: null, statuses: [], error: `Nie znaleziono ${type === 'note' ? 'notatki' : 'zadania'} w tym projekcie.` });
        return;
      }
      setState({ key: requestKey, item, statuses, error: '' });
      window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    }).catch((error) => {
      if (isAbortError(error)) return;
      setState({ key: requestKey, item: null, statuses: [], error: error.message || 'Nie udało się pobrać szczegółów.' });
    });
    return () => controller.abort();
  }, [isValidRequest, itemId, projectId, requestKey, type]);

  const updateNoteReference = tasksController.updateNoteReference;
  const updateItem = useCallback(async (currentId, values, signal) => {
    setMutationError('');
    const updated = type === 'note'
      ? await projectNotesApi.update(currentId, values, signal)
      : await projectTasksApi.update(currentId, values, signal);
    if (type === 'note') updateNoteReference(updated);
    return updated;
  }, [type, updateNoteReference]);

  const mutate = async (values, message) => {
    if (!state.item || isMutating) return;
    setIsMutating(true);
    setMutationError('');
    try {
      const updated = type === 'note'
        ? await projectNotesApi.update(state.item.id, values)
        : await projectTasksApi.update(state.item.id, values);
      setState((current) => current.key === requestKey ? { ...current, item: updated } : current);
    } catch (error) {
      setMutationError(error.message || message);
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const remove = async (title) => {
    const noun = type === 'note' ? 'notatkę' : 'zadanie';
    if (!state.item || isMutating || !window.confirm(`Usunąć ${noun} „${title || state.item.title}”?`)) return;
    setIsMutating(true);
    try {
      if (type === 'note') await projectNotesApi.remove(state.item.id);
      else await projectTasksApi.remove(state.item.id);
      onClose();
    } catch (error) {
      setMutationError(error.message || `Nie udało się usunąć ${noun}.`);
      setIsMutating(false);
    }
  };

  return (
    <aside className="detail-panel" aria-labelledby="detail-panel-title">
      <header className="detail-panel__header">
        <h2 id="detail-panel-title" ref={headingRef} tabIndex="-1">{type === 'note' ? 'Szczegóły notatki' : 'Szczegóły zadania'}</h2>
        <div>
          {isValidRequest && <button type="button" onClick={onOpenFullPage} aria-label="Otwórz na pełnej stronie" title="Otwórz na pełnej stronie">↗</button>}
          <button type="button" onClick={onClose} aria-label="Zamknij panel" title="Zamknij panel">×</button>
        </div>
      </header>
      <div className="detail-panel__body">
        {!isValidRequest ? (
          <div className="project-notes-state is-error" role="alert"><p>Nieprawidłowy adres elementu w panelu.</p><button type="button" onClick={onClose}>Zamknij panel</button></div>
        ) : state.key !== requestKey ? (
          <div className="project-notes-state">Ładowanie…</div>
        ) : state.error || !state.item ? (
          <div className="project-notes-state is-error" role="alert"><p>{state.error || 'Nie znaleziono elementu.'}</p><button type="button" onClick={onClose}>Zamknij panel</button></div>
        ) : (
          <>
            {mutationError && <div className="project-notes-page__error" role="alert">{mutationError}</div>}
            {type === 'note' ? (
              <NoteEditor
                compact
                note={state.item}
                disabled={isMutating}
                tasksController={tasksController}
                registerBeforeNavigation={registerBeforeNavigation}
                onBack={onClose}
                onOpenTask={(id) => navigate(`/project/${projectId}/tasks/${id}`)}
                onTogglePin={() => mutate({ is_pinned: !state.item.is_pinned }, 'Nie udało się zmienić przypięcia notatki.')}
                onDelete={remove}
                onUpdate={updateItem}
              />
            ) : (
              <TaskEditor
                compact
                task={state.item}
                statuses={state.statuses}
                notes={notesController.notes}
                notesError={notesController.loadError}
                disabled={isMutating}
                registerBeforeNavigation={registerBeforeNavigation}
                onBack={onClose}
                onDelete={remove}
                onOpenNote={(id) => navigate(`/project/${projectId}/notes/${id}`)}
                onChangeStatus={(statusId) => mutate({ project_task_status_id: Number(statusId) }, 'Nie udało się zmienić statusu zadania.')}
                onTogglePin={() => mutate({ is_pinned: !state.item.is_pinned }, 'Nie udało się zmienić przypięcia zadania.')}
                onUpdate={updateItem}
              />
            )}
          </>
        )}
      </div>
    </aside>
  );
}
