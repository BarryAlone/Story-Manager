import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { isAbortError, projectTasksApi } from './notesApi';

function sortItems(items) {
  return [...items].sort((first, second) => {
    if (first.is_pinned !== second.is_pinned) return first.is_pinned ? -1 : 1;

    const statusDifference = (first.status?.sort_order ?? Number.MAX_SAFE_INTEGER)
      - (second.status?.sort_order ?? Number.MAX_SAFE_INTEGER);
    if (statusDifference !== 0) return statusDifference;
    return first.sort_order - second.sort_order || first.id - second.id;
  });
}

export default function useProjectTasks(projectId) {
  const [items, setItems] = useState([]);
  const [itemsProjectId, setItemsProjectId] = useState(projectId);
  const [statuses, setStatuses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const currentProjectIdRef = useRef(projectId);
  const loadControllerRef = useRef(null);
  const sequenceRef = useRef(0);

  useLayoutEffect(() => {
    currentProjectIdRef.current = projectId;
  }, [projectId]);

  const loadItems = useCallback(async () => {
    const requestedProjectId = projectId;
    const sequence = sequenceRef.current + 1;
    const controller = new AbortController();
    sequenceRef.current = sequence;
    loadControllerRef.current?.abort();
    loadControllerRef.current = controller;
    setIsLoading(true);
    setLoadError('');
    setItems([]);
    setStatuses([]);
    setItemsProjectId(requestedProjectId);

    try {
      const [loadedItems, loadedStatuses] = await Promise.all([
        projectTasksApi.list(requestedProjectId, controller.signal),
        projectTasksApi.statuses(requestedProjectId, controller.signal),
      ]);
      if (sequence !== sequenceRef.current || currentProjectIdRef.current !== requestedProjectId) return;
      setItems(sortItems(loadedItems));
      setStatuses(loadedStatuses);
    } catch (error) {
      if (isAbortError(error) || sequence !== sequenceRef.current) return;
      setLoadError(error.message || 'Nie udało się pobrać zadań.');
    } finally {
      if (sequence === sequenceRef.current) setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) loadItems();
    });
    return () => {
      cancelled = true;
      loadControllerRef.current?.abort();
    };
  }, [loadItems]);

  const runOperation = useCallback(async (key, operation) => {
    setPendingIds((current) => new Set(current).add(key));
    setOperationError('');
    try {
      return await operation();
    } catch (error) {
      if (!isAbortError(error)) setOperationError(error.message || 'Operacja nie powiodła się.');
      throw error;
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
    }
  }, []);

  const mergeItems = useCallback((loadedItems, requestedProjectId) => {
    if (currentProjectIdRef.current !== requestedProjectId) return;
    setItemsProjectId(requestedProjectId);
    setItems((current) => {
      const merged = new Map(current.map((item) => [item.id, item]));
      loadedItems.forEach((item) => merged.set(item.id, item));
      return sortItems([...merged.values()]);
    });
  }, []);

  const loadItemsForNote = useCallback(async (noteId, signal) => {
    const requestedProjectId = projectId;
    const loadedItems = await projectTasksApi.list(requestedProjectId, signal, {
      projectNoteId: noteId,
    });
    if (currentProjectIdRef.current !== requestedProjectId) {
      throw new DOMException('Żądanie anulowane.', 'AbortError');
    }
    mergeItems(loadedItems, requestedProjectId);
    return loadedItems;
  }, [mergeItems, projectId]);

  const createItem = useCallback((title, values = {}) => runOperation('create', async () => {
    const requestedProjectId = projectId;
    const created = await projectTasksApi.create(requestedProjectId, { title, ...values });
    if (currentProjectIdRef.current === requestedProjectId) {
      setItems((current) => sortItems([...current, created]));
    }
    return created;
  }), [projectId, runOperation]);

  const updateItem = useCallback((itemId, values) => runOperation(itemId, async () => {
    const requestedProjectId = projectId;
    const updated = await projectTasksApi.update(itemId, values);
    if (currentProjectIdRef.current === requestedProjectId) {
      setItems((current) => sortItems(current.map((item) => item.id === itemId ? updated : item)));
    }
    return updated;
  }), [projectId, runOperation]);

  const toggleItem = useCallback((item) => runOperation(item.id, async () => {
    const requestedProjectId = projectId;
    const updated = await projectTasksApi.setCompletion(item.id, !item.is_completed);
    if (currentProjectIdRef.current === requestedProjectId) {
      setItems((current) => sortItems(current.map((entry) => entry.id === item.id ? updated : entry)));
    }
    return updated;
  }), [projectId, runOperation]);

  const deleteItem = useCallback((itemId) => runOperation(itemId, async () => {
    const requestedProjectId = projectId;
    await projectTasksApi.remove(itemId);
    if (currentProjectIdRef.current === requestedProjectId) {
      setItems((current) => current.filter((item) => item.id !== itemId));
    }
  }), [projectId, runOperation]);

  const moveItem = useCallback((item, direction) => runOperation(`order-${item.id}`, async () => {
    const requestedProjectId = projectId;
    const statusId = item.project_task_status_id;
    const group = items.filter((entry) => entry.project_task_status_id === statusId);
    const currentIndex = group.findIndex((entry) => entry.id === item.id);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= group.length) return;

    const reordered = [...group];
    [reordered[currentIndex], reordered[targetIndex]] = [reordered[targetIndex], reordered[currentIndex]];
    const updatedGroup = await projectTasksApi.reorder(
      requestedProjectId,
      statusId,
      reordered.map((entry) => entry.id),
    );

    if (currentProjectIdRef.current === requestedProjectId) {
      setItems((current) => sortItems([
        ...current.filter((entry) => entry.project_task_status_id !== statusId),
        ...updatedGroup,
      ]));
    }
  }), [items, projectId, runOperation]);

  const visibleItems = useMemo(
    () => (itemsProjectId === projectId ? items : []),
    [items, itemsProjectId, projectId],
  );
  const groups = useMemo(() => ({
    active: visibleItems.filter((item) => !item.is_completed),
    completed: visibleItems.filter((item) => item.is_completed),
  }), [visibleItems]);
  const statusGroups = useMemo(() => new Map(
    statuses.map((status) => [
      status.id,
      visibleItems.filter((item) => item.project_task_status_id === status.id),
    ]),
  ), [statuses, visibleItems]);

  const updateNoteReference = useCallback((note) => {
    setItems((current) => current.map((item) => (
      item.project_note_ids.some((noteId) => Number(noteId) === Number(note.id))
        ? {
            ...item,
            notes: item.notes.map((linkedNote) => (
              Number(linkedNote.id) === Number(note.id)
                ? { id: note.id, title: note.title }
                : linkedNote
            )),
          }
        : item
    )));
  }, []);

  return {
    items: visibleItems,
    groups,
    statuses,
    statusGroups,
    isLoading,
    loadError,
    operationError,
    pendingIds,
    loadItems,
    loadItemsForNote,
    createItem,
    updateItem,
    toggleItem,
    deleteItem,
    moveItem,
    updateNoteReference,
    clearOperationError: () => setOperationError(''),
  };
}
