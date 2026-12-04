import { useMemo, useState } from 'react';

export const NOTE_LIST_COLUMNS = [
  { id: 'tasks', label: 'Zadania' },
];

function readPreference(storageKey) {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === null) return null;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return null;
    const allowedIds = new Set(NOTE_LIST_COLUMNS.map((column) => column.id));
    return parsed.filter((columnId) => allowedIds.has(columnId));
  } catch {
    return null;
  }
}

export default function useNoteListColumns(projectId, defaultColumnIds = []) {
  const storageKey = `story-manager:notes:columns:v1:${projectId}`;
  const [storedState, setStoredState] = useState(() => ({
    storageKey,
    preference: readPreference(storageKey),
  }));
  const preference = storedState.storageKey === storageKey
    ? storedState.preference
    : readPreference(storageKey);
  const activeColumnIds = useMemo(
    () => preference ?? defaultColumnIds,
    [defaultColumnIds, preference],
  );

  const toggleColumn = (columnId) => {
    if (!NOTE_LIST_COLUMNS.some((column) => column.id === columnId)) return;
    const next = activeColumnIds.includes(columnId)
      ? activeColumnIds.filter((activeId) => activeId !== columnId)
      : [...activeColumnIds, columnId];

    setStoredState({ storageKey, preference: next });
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Brak dostępu do storage nie blokuje konfiguracji bieżącego widoku.
    }
  };

  return { activeColumnIds, toggleColumn };
}
