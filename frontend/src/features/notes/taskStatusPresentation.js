export function taskStatusClass(status) {
  switch (status?.system_key) {
    case 'next':
      return 'task-status-tone--next';
    case 'in_progress':
      return 'task-status-tone--in-progress';
    case 'completed':
      return 'task-status-tone--completed';
    default:
      return 'task-status-tone--not-started';
  }
}
