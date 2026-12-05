import { useCallback, useEffect, useRef, useState } from 'react';

const AUTOSAVE_DELAY = 800;

export default function useDocumentAutosave({
  acceptSaved,
  createDraft,
  document,
  errorMessage,
  getChanges,
  onUpdate,
}) {
  const initialDraft = createDraft(document);
  const [draft, setDraft] = useState(initialDraft);
  const [saveState, setSaveState] = useState('saved');
  const [saveError, setSaveError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState(document?.updated_at || null);
  const documentIdRef = useRef(document?.id ?? null);
  const draftRef = useRef(initialDraft);
  const savedRef = useRef(initialDraft);
  const timerRef = useRef(null);
  const savePromiseRef = useRef(null);
  const abortControllerRef = useRef(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      window.clearTimeout(timerRef.current);
      abortControllerRef.current?.abort();
    };
  }, []);

  const saveNow = useCallback(() => {
    window.clearTimeout(timerRef.current);
    if (!documentIdRef.current) return Promise.resolve(true);
    if (savePromiseRef.current) return savePromiseRef.current;

    const savePromise = (async () => {
      while (documentIdRef.current) {
        const documentId = documentIdRef.current;
        const changes = getChanges(draftRef.current, savedRef.current);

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
          const updated = await onUpdate(documentId, changes, controller.signal);
          if (documentIdRef.current !== documentId) return false;
          savedRef.current = acceptSaved(savedRef.current, changes, updated);
          if (mountedRef.current) setLastSavedAt(updated.updated_at || null);
        } catch (error) {
          if (error?.name === 'AbortError') return false;
          if (mountedRef.current && documentIdRef.current === documentId) {
            setSaveState('error');
            setSaveError(error.message || errorMessage);
          }
          return false;
        }
      }

      return false;
    })();

    savePromiseRef.current = savePromise;
    savePromise.finally(() => {
      if (savePromiseRef.current === savePromise) savePromiseRef.current = null;
    });
    return savePromise;
  }, [acceptSaved, errorMessage, getChanges, onUpdate]);

  const changeDraft = useCallback((updater, saveImmediately = false) => {
    const nextDraft = updater(draftRef.current);
    if (nextDraft === draftRef.current) return saveImmediately ? saveNow() : undefined;

    window.clearTimeout(timerRef.current);
    draftRef.current = nextDraft;
    setDraft(nextDraft);
    setSaveState('dirty');
    setSaveError('');

    if (saveImmediately) return saveNow();
    timerRef.current = window.setTimeout(saveNow, AUTOSAVE_DELAY);
    return undefined;
  }, [saveNow]);

  return {
    changeDraft,
    draft,
    flush: saveNow,
    lastSavedAt,
    retry: saveNow,
    saveError,
    saveState,
  };
}
