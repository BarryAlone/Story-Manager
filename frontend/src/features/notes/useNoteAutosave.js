import { useCallback } from 'react';

import useDocumentAutosave from './useDocumentAutosave';

function noteDraft(note) {
  return {
    title: note?.title || '',
    content: note?.content || '',
  };
}

function changedFields(draft, saved) {
  const changes = {};
  if (draft.title !== saved.title) changes.title = draft.title;
  if (draft.content !== saved.content) changes.content = draft.content;
  return changes;
}

function acceptSaved(saved, changes) {
  return {
    title: 'title' in changes ? changes.title : saved.title,
    content: 'content' in changes ? changes.content : saved.content,
  };
}

export default function useNoteAutosave(note, onUpdate) {
  const autosave = useDocumentAutosave({
    acceptSaved,
    createDraft: noteDraft,
    document: note,
    errorMessage: 'Nie udało się zapisać zmian.',
    getChanges: changedFields,
    onUpdate,
  });

  const setTitle = useCallback((title) => autosave.changeDraft((current) => (
    current.title === title ? current : { ...current, title }
  )), [autosave]);

  const setContent = useCallback((content) => autosave.changeDraft((current) => (
    current.content === content ? current : { ...current, content }
  )), [autosave]);

  return {
    ...autosave,
    setContent,
    setTitle,
  };
}
