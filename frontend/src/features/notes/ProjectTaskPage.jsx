import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';

import { isAbortError, projectTasksApi } from './notesApi';
import TaskEditor from './TaskEditor';
import useProjectNotes from './useProjectNotes';

export default function ProjectTaskPage() {
  const { projectId, taskId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { registerBeforeNavigation } = useOutletContext();
  const requestKey = `${projectId}:${taskId}`;
  const [state, setState] = useState({ key: null, task: null, statuses: [], error: '' });
  const [mutationError, setMutationError] = useState('');
  const [isMutating, setIsMutating] = useState(false);
  const notesController = useProjectNotes(projectId);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      projectTasksApi.show(taskId, controller.signal),
      projectTasksApi.statuses(projectId, controller.signal),
    ])
      .then(([task, statuses]) => {
        if (Number(task.project_id) !== Number(projectId)) {
          setState({ key: requestKey, task: null, statuses: [], error: 'Nie znaleziono zadania w tym projekcie.' });
          return;
        }
        setState({ key: requestKey, task, statuses, error: '' });
      })
      .catch((error) => {
        if (isAbortError(error)) return;
        setState({
          key: requestKey,
          task: null,
          statuses: [],
          error: error.message || 'Nie udało się pobrać zadania.',
        });
      });
    return () => controller.abort();
  }, [projectId, requestKey, taskId]);

  const updateTask = useCallback(async (currentTaskId, values, signal) => {
    setMutationError('');
    return projectTasksApi.update(currentTaskId, values, signal);
  }, []);

  const changeStatus = async (statusId) => {
    if (!state.task || isMutating) return;
    setIsMutating(true);
    setMutationError('');
    try {
      const updated = await projectTasksApi.update(state.task.id, {
        project_task_status_id: Number(statusId),
      });
      setState((current) => current.key === requestKey ? { ...current, task: updated } : current);
    } catch (error) {
      setMutationError(error.message || 'Nie udało się zmienić statusu zadania.');
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const togglePin = async () => {
    if (!state.task || isMutating) return;
    setIsMutating(true);
    setMutationError('');
    try {
      const updated = await projectTasksApi.update(state.task.id, {
        is_pinned: !state.task.is_pinned,
      });
      setState((current) => current.key === requestKey ? { ...current, task: updated } : current);
    } catch (error) {
      setMutationError(error.message || 'Nie udało się zmienić przypięcia zadania.');
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const deleteTask = async (currentTitle) => {
    if (!state.task || isMutating || !window.confirm(`Usunąć zadanie „${currentTitle || state.task.title}”?`)) return;
    setIsMutating(true);
    setMutationError('');
    try {
      await projectTasksApi.remove(state.task.id);
      navigate(`/project/${projectId}/tasks`, { replace: true });
    } catch (error) {
      setMutationError(error.message || 'Nie udało się usunąć zadania.');
      setIsMutating(false);
    }
  };

  if (state.key !== requestKey) {
    return <div className="project-notes-state">Ładowanie zadania…</div>;
  }

  if (state.error || !state.task) {
    return (
      <div className="project-notes-state is-error" role="alert">
        <p>{state.error || 'Nie znaleziono zadania.'}</p>
        <button type="button" onClick={() => navigate(`/project/${projectId}/tasks`)}>Wróć do zadań</button>
      </div>
    );
  }

  return (
    <main className="project-notes-page--document">
      {mutationError && <div className="project-notes-page__error" role="alert">{mutationError}</div>}
      <TaskEditor
        task={state.task}
        statuses={state.statuses}
        notes={notesController.notes}
        notesError={notesController.loadError}
        disabled={isMutating}
        focusTitle={location.state?.focusTitle === true}
        registerBeforeNavigation={registerBeforeNavigation}
        onBack={() => navigate(`/project/${projectId}/tasks`)}
        onDelete={deleteTask}
        onOpenNote={(noteId) => navigate(`/project/${projectId}/notes/${noteId}`)}
        onChangeStatus={changeStatus}
        onTogglePin={togglePin}
        onUpdate={updateTask}
      />
    </main>
  );
}
