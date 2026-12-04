import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import {
  isAbortError,
  projectTasksApi,
  TASK_REMINDERS_CHANGED_EVENT,
} from '../notes/notesApi';

export default function useTaskReminders(projectId) {
  const [state, setState] = useState({ projectId, reminders: [], error: '' });
  const projectIdRef = useRef(projectId);
  const requestRef = useRef({ controller: null, sequence: 0 });

  useLayoutEffect(() => {
    projectIdRef.current = projectId;
  }, [projectId]);

  const refresh = useCallback(async () => {
    const requestedProjectId = projectId;
    const sequence = requestRef.current.sequence + 1;
    const controller = new AbortController();
    requestRef.current.controller?.abort();
    requestRef.current = { controller, sequence };

    try {
      const loaded = await projectTasksApi.reminders(requestedProjectId, controller.signal);
      if (
        requestRef.current.sequence !== sequence
        || projectIdRef.current !== requestedProjectId
      ) return;
      setState({ projectId: requestedProjectId, reminders: loaded, error: '' });
    } catch (requestError) {
      if (isAbortError(requestError) || requestRef.current.sequence !== sequence) return;
      setState({
        projectId: requestedProjectId,
        reminders: [],
        error: requestError.message || 'Nie udało się pobrać przypomnień.',
      });
    }
  }, [projectId]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) refresh();
    });

    const refreshOnFocus = () => refresh();
    const refreshAfterMutation = () => refresh();
    window.addEventListener('focus', refreshOnFocus);
    window.addEventListener(TASK_REMINDERS_CHANGED_EVENT, refreshAfterMutation);

    return () => {
      cancelled = true;
      requestRef.current.controller?.abort();
      window.removeEventListener('focus', refreshOnFocus);
      window.removeEventListener(TASK_REMINDERS_CHANGED_EVENT, refreshAfterMutation);
    };
  }, [refresh]);

  return state.projectId === projectId
    ? { reminders: state.reminders, error: state.error, refresh }
    : { reminders: [], error: '', refresh };
}
