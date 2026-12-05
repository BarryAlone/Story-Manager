import { useCallback } from 'react';

import useDocumentAutosave from './useDocumentAutosave';

function taskDraft(task) {
  return {
    title: task?.title || '',
    content: task?.content || '',
    due_date: task?.due_date || '',
    reminder_enabled: task?.reminder_enabled === true,
    project_note_ids: task?.project_note_ids ? [...task.project_note_ids] : [],
  };
}

function fieldEquals(first, second) {
  return Array.isArray(first)
    ? JSON.stringify(first) === JSON.stringify(second)
    : first === second;
}

function changedFields(draft, saved) {
  const changes = {};
  Object.keys(draft).forEach((field) => {
    if (!fieldEquals(draft[field], saved[field])) {
      changes[field] = field === 'due_date' && draft[field] === '' ? null : draft[field];
    }
  });
  return changes;
}

function acceptSaved(saved, changes) {
  const nextSaved = { ...saved };
  Object.entries(changes).forEach(([field, value]) => {
    nextSaved[field] = field === 'due_date' && value === null ? '' : value;
  });
  return nextSaved;
}

export default function useTaskAutosave(task, onUpdate) {
  const autosave = useDocumentAutosave({
    acceptSaved,
    createDraft: taskDraft,
    document: task,
    errorMessage: 'Nie udało się zapisać zadania.',
    getChanges: changedFields,
    onUpdate,
  });

  const setField = useCallback((field, value) => autosave.changeDraft((current) => {
    if (fieldEquals(current[field], value)) return current;
    const nextDraft = { ...current, [field]: value };
    if (field === 'due_date' && value === '') nextDraft.reminder_enabled = false;
    return nextDraft;
  }), [autosave]);

  const setFieldAndSave = useCallback((field, value) => autosave.changeDraft((current) => (
    fieldEquals(current[field], value) ? current : { ...current, [field]: value }
  ), true), [autosave]);

  return {
    ...autosave,
    setField,
    setFieldAndSave,
  };
}
