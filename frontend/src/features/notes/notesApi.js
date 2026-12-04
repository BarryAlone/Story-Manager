import { apiFetch, readJson } from '../../api';

export function isAbortError(error) {
  return error?.name === 'AbortError';
}

export async function notesApiError(response, fallback) {
  const payload = await readJson(response);
  const validationMessage = payload?.errors
    ? Object.values(payload.errors).flat().find(Boolean)
    : null;

  return new Error(validationMessage || payload?.message || fallback);
}

async function jsonRequest(path, options, fallback) {
  const response = await apiFetch(path, options);
  if (!response.ok) throw await notesApiError(response, fallback);
  if (response.status === 204) return null;
  return response.json();
}

export const TASK_REMINDERS_CHANGED_EVENT = 'story-manager:task-reminders-changed';

function notifyTaskRemindersChanged() {
  window.dispatchEvent(new CustomEvent(TASK_REMINDERS_CHANGED_EVENT));
}

export const projectNotesApi = {
  list(projectId, signal) {
    return jsonRequest(
      `/api/projects/${projectId}/notes`,
      { signal },
      'Nie udało się pobrać notatek.',
    );
  },

  show(noteId, signal) {
    return jsonRequest(
      `/api/project-notes/${noteId}`,
      { signal },
      'Nie udało się pobrać notatki.',
    );
  },

  create(projectId, values, signal) {
    return jsonRequest(
      `/api/projects/${projectId}/notes`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal,
      },
      'Nie udało się utworzyć notatki.',
    );
  },

  update(noteId, values, signal) {
    return jsonRequest(
      `/api/project-notes/${noteId}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal,
      },
      'Nie udało się zapisać notatki.',
    );
  },

  remove(noteId, signal) {
    return jsonRequest(
      `/api/project-notes/${noteId}`,
      { method: 'DELETE', signal },
      'Nie udało się usunąć notatki.',
    );
  },
};

export const projectTasksApi = {
  reminders(projectId, signal) {
    return jsonRequest(
      `/api/projects/${projectId}/task-reminders`,
      { signal },
      'Nie udało się pobrać przypomnień.',
    );
  },

  statuses(projectId, signal) {
    return jsonRequest(
      `/api/projects/${projectId}/task-statuses`,
      { signal },
      'Nie udało się pobrać statusów zadań.',
    );
  },

  list(projectId, signal, filters = {}) {
    const parameters = new URLSearchParams({ status: filters.status || 'all' });
    if (filters.projectNoteId !== undefined && filters.projectNoteId !== null) {
      parameters.set('project_note_id', filters.projectNoteId);
    }

    return jsonRequest(
      `/api/projects/${projectId}/tasks?${parameters.toString()}`,
      { signal },
      'Nie udało się pobrać zadań.',
    );
  },

  show(taskId, signal) {
    return jsonRequest(
      `/api/project-tasks/${taskId}`,
      { signal },
      'Nie udało się pobrać zadania.',
    );
  },

  async create(projectId, values, signal) {
    const task = await jsonRequest(
      `/api/projects/${projectId}/tasks`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal,
      },
      'Nie udało się dodać zadania.',
    );
    if (values.reminder_enabled) notifyTaskRemindersChanged();
    return task;
  },

  async update(itemId, values, signal) {
    const task = await jsonRequest(
      `/api/project-tasks/${itemId}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal,
      },
      'Nie udało się zapisać zadania.',
    );
    if (
      Object.hasOwn(values, 'due_date')
      || Object.hasOwn(values, 'reminder_enabled')
      || Object.hasOwn(values, 'project_task_status_id')
    ) notifyTaskRemindersChanged();
    return task;
  },

  async setCompletion(itemId, isCompleted, signal) {
    const task = await jsonRequest(
      `/api/project-tasks/${itemId}/completion`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed: isCompleted }),
        signal,
      },
      'Nie udało się zmienić stanu zadania.',
    );
    notifyTaskRemindersChanged();
    return task;
  },

  reorder(projectId, statusId, itemIds, signal) {
    return jsonRequest(
      `/api/projects/${projectId}/tasks/order`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_task_status_id: statusId, task_ids: itemIds }),
        signal,
      },
      'Nie udało się zmienić kolejności zadań.',
    );
  },

  async remove(itemId, signal) {
    const result = await jsonRequest(
      `/api/project-tasks/${itemId}`,
      { method: 'DELETE', signal },
      'Nie udało się usunąć zadania.',
    );
    notifyTaskRemindersChanged();
    return result;
  },
};
