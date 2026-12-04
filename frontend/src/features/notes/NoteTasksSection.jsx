import NoteTaskTableCell from './NoteTaskTableCell';
import useNoteTasks from './useNoteTasks';

export default function NoteTasksSection({ note, onOpenTask, tasksController }) {
  const { isLoading, items, loadError, retry, standaloneItems } = useNoteTasks(note.id, tasksController);
  const completedCount = items.filter((item) => item.is_completed).length;

  const attachTask = (task) => tasksController.updateItem(task.id, {
    project_note_ids: [...task.project_note_ids, note.id],
  });
  const detachTask = (task) => tasksController.updateItem(task.id, {
    project_note_ids: task.project_note_ids.filter((linkedNoteId) => Number(linkedNoteId) !== Number(note.id)),
  }).catch(() => {});

  return (
    <section className="note-task-relations" aria-label="Zadania powiązane z notatką">
      <span className="note-task-relations__label">Zadania</span>
      {!isLoading && !loadError && items.length > 0 && (
        <span className="note-task-relations__count" aria-label={`${completedCount} z ${items.length} wykonane`}>
          {completedCount}/{items.length}
        </span>
      )}

      <div className="note-task-relations__picker">
        <NoteTaskTableCell
          note={note}
          tasks={items}
          availableTasks={standaloneItems}
          disabled={isLoading}
          emptyLabel={isLoading ? 'Ładowanie…' : 'Wybierz zadania'}
          operationError={tasksController.operationError || loadError}
          pendingIds={tasksController.pendingIds}
          onOpenSelector={() => {
            tasksController.clearOperationError();
            if (loadError) retry();
          }}
          onAttach={(_, task) => attachTask(task)}
          onDetach={(_, task) => detachTask(task)}
          onOpenTask={onOpenTask}
        />
      </div>
    </section>
  );
}
