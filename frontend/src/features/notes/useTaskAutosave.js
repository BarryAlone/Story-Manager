import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const AUTOSAVE_DELAY = 800;

function taskDraft(task) {
  return {
    title: task?.title || '',
    content: task?.content || '',
    due_date: task?.due_date || '',
    reminder_enabled: task?.reminder_enabled === true,
    project_note_ids: task?.project_note_ids ? [...task.project_note_ids] : [],
  };
}

function changedFields(draft, saved) {
  const changes = {};
  Object.keys(draft).forEach((field) => {
    const changed = Array.isArray(draft[field])
      ? JSON.stringify(draft[field]) !== JSON.stringify(saved[field])
      : draft[field] !== saved[field];
    if (changed) {
      changes[field] = field === 'due_date' && draft[field] === '' ? null : draft[field];
    }
  });
  return changes;
}

export default function useTaskAutosave(task, onUpdate) {
  const [draft, setDraft] = useState(() => taskDraft(task));
  const [saveState, setSaveState] = useState('saved');
  const [saveError, setSaveError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState(task?.updated_at || null);
  const draftRef = useRef(draft);
  const savedRef = useRef(taskDraft(task));
  const taskIdRef = useRef(task?.id ?? null);
  const timerRef = useRef(null);
  const savePromiseRef = useRef(null);
  const abortControllerRef = useRef(null);
  const mountedRef = useRef(true);

  useLayoutEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => () => {
    mountedRef.current = false;
    clearTimeout(timerRef.current);
    abortControllerRef.current?.abort();
  }, []);

  useEffect(() => {
    clearTimeout(timerRef.current);
    abortControllerRef.current?.abort();
    savePromiseRef.current = null;
    taskIdRef.current = task?.id ?? null;
    const nextDraft = taskDraft(task);
    draftRef.current = nextDraft;
    savedRef.current = nextDraft;

    Promise.resolve().then(() => {
      if (!mountedRef.current) return;
      setDraft(nextDraft);
      setSaveState('saved');
      setSaveError('');
      setLastSavedAt(task?.updated_at || null);
    });
  }, [task]);

  const saveNow = useCallback(() => {
    clearTimeout(timerRef.current);
    if (!taskIdRef.current) return Promise.resolve(true);
    if (savePromiseRef.current) return savePromiseRef.current;

    const drain = (async () => {
      while (taskIdRef.current) {
        const taskId = taskIdRef.current;
        const changes = changedFields(draftRef.current, savedRef.current);
        if (Object.keys(changes).length === 0) {
          if (mountedRef.current) setSaveState('saved');
          return true;
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;
        if (mountedRef.current) {
          setSaveState('saving');
          setSaveError('');
        }

        try {
          const updated = await onUpdate(taskId, changes, controller.signal);
          if (taskIdRef.current !== taskId) return false;
          const updatedDraft = taskDraft(updated);
          savedRef.current = updatedDraft;
          if (mountedRef.current) setLastSavedAt(updated.updated_at || null);

          const nextDraft = { ...draftRef.current };
          Object.keys(changes).forEach((field) => {
            const submittedValue = changes[field] ?? (field === 'due_date' ? '' : null);
            if (nextDraft[field] === submittedValue || (field === 'due_date' && nextDraft[field] === '')) {
              nextDraft[field] = updatedDraft[field];
            }
          });
          draftRef.current = nextDraft;
          if (mountedRef.current) setDraft(nextDraft);
        } catch (error) {
          if (error?.name === 'AbortError') return false;
          if (mountedRef.current && taskIdRef.current === taskId) {
            setSaveState('error');
            setSaveError(error.message || 'Nie udało się zapisać zadania.');
          }
          return false;
        }
      }
      return false;
    })();

    savePromiseRef.current = drain;
    drain.finally(() => {
      if (savePromiseRef.current === drain) savePromiseRef.current = null;
    });
    return drain;
  }, [onUpdate]);

  const scheduleSave = useCallback(() => {
    clearTimeout(timerRef.current);
    setSaveState('dirty');
    setSaveError('');
    timerRef.current = window.setTimeout(saveNow, AUTOSAVE_DELAY);
  }, [saveNow]);

  const setField = useCallback((field, value) => {
    const nextDraft = { ...draftRef.current, [field]: value };
    if (field === 'due_date' && value === '') nextDraft.reminder_enabled = false;
    draftRef.current = nextDraft;
    setDraft(nextDraft);
    scheduleSave();
  }, [scheduleSave]);

  const setFieldAndSave = useCallback((field, value) => {
    clearTimeout(timerRef.current);
    const nextDraft = { ...draftRef.current, [field]: value };
    draftRef.current = nextDraft;
    setDraft(nextDraft);
    setSaveState('dirty');
    setSaveError('');
    return saveNow();
  }, [saveNow]);

  return {
    draft,
    flush: saveNow,
    lastSavedAt,
    retry: saveNow,
    saveError,
    saveState,
    setField,
    setFieldAndSave,
  };
}
