import { useEffect, useMemo, useRef, useState } from 'react';

import { isAbortError } from './notesApi';

export default function useNoteTasks(noteId, tasksController) {
  const [loadState, setLoadState] = useState({ noteId: null, error: '' });
  const [reloadToken, setReloadToken] = useState(0);
  const requestSequenceRef = useRef(0);
  const { loadItemsForNote } = tasksController;

  useEffect(() => {
    const sequence = requestSequenceRef.current + 1;
    const controller = new AbortController();
    requestSequenceRef.current = sequence;

    loadItemsForNote(noteId, controller.signal)
      .then(() => {
        if (sequence !== requestSequenceRef.current) return;
        setLoadState({ noteId, error: '' });
      })
      .catch((error) => {
        if (isAbortError(error) || sequence !== requestSequenceRef.current) return;
        setLoadState({
          noteId,
          error: error.message || 'Nie udało się pobrać zadań notatki.',
        });
      });

    return () => controller.abort();
  }, [loadItemsForNote, noteId, reloadToken]);

  const items = useMemo(
    () => tasksController.items.filter((item) => item.project_note_ids.some(
      (linkedNoteId) => Number(linkedNoteId) === Number(noteId),
    )),
    [noteId, tasksController.items],
  );

  const standaloneItems = useMemo(
    () => tasksController.items.filter((item) => !item.project_note_ids.some(
      (linkedNoteId) => Number(linkedNoteId) === Number(noteId),
    )),
    [noteId, tasksController.items],
  );

  return {
    items,
    standaloneItems,
    isLoading: loadState.noteId !== noteId,
    loadError: loadState.noteId === noteId ? loadState.error : '',
    retry: () => {
      setLoadState({ noteId: null, error: '' });
      setReloadToken((current) => current + 1);
    },
  };
}
