import ProjectTaskActionsMenu from './ProjectTaskActionsMenu';
import ProjectPinButton from './ProjectPinButton';
import ProjectTaskReminderButton from './ProjectTaskReminderButton';
import QuickCreate from './QuickCreate';
import TaskNoteLinks from './TaskNoteLinks';
import { taskStatusClass } from './taskStatusPresentation';
import SplitOpenButton from './SplitOpenButton';

function formatDueDate(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}

function TaskCard({ item, isPending, onDelete, onOpenNote, onOpenTask, onOpenTaskPanel, onTogglePin, onToggleReminder }) {
  return (
    <article
      className={`project-task-card ${taskStatusClass(item.status)}${item.is_completed ? ' is-completed' : ''}`}
      onClick={(event) => {
        if (event.target.closest('button, a, input, select, textarea, [role="menu"]')) return;
        onOpenTask(item.id);
      }}
    >
      <div className="project-task-card__heading">
        <button type="button" className="project-task-card__title" onClick={() => onOpenTask(item.id)}>
          {item.title}
        </button>
        <div className="project-task-card__actions">
          <ProjectTaskReminderButton
            dueDate={item.due_date}
            isEnabled={item.reminder_enabled}
            disabled={isPending}
            onToggle={() => onToggleReminder(item)}
          />
          <ProjectPinButton
            label={`zadanie „${item.title}”`}
            isPinned={item.is_pinned}
            disabled={isPending}
            onToggle={() => onTogglePin(item)}
          />
          <ProjectTaskActionsMenu
            task={item}
            disabled={isPending}
            onDelete={() => onDelete(item)}
          />
        </div>
      </div>
      <div className="project-task-card__dates">
        {item.due_date && <time dateTime={item.due_date}>Termin {formatDueDate(item.due_date)}</time>}
      </div>
      {item.notes.length > 0 && (
        <div className="project-task-card__relations">
          <TaskNoteLinks notes={item.notes} onOpenNote={onOpenNote} />
        </div>
      )}
      <div className="project-task-card__open">
        <SplitOpenButton compact label={item.title} onOpen={() => onOpenTask(item.id)} onOpenPanel={(opener) => onOpenTaskPanel(item.id, opener)} />
      </div>
    </article>
  );
}

function BoardColumn({ items, onQuickCreate, status, ...cardProps }) {
  return (
    <section className={`project-task-board__column ${taskStatusClass(status)}`} aria-label={`${status.name}: ${items.length}`}>
      <header>
        <h3>{status.name}</h3>
        <span>{items.length}</span>
      </header>
      <div className="project-task-board__cards">
        {items.length === 0 ? (
          <p>Brak zadań.</p>
        ) : items.map((item) => (
          <TaskCard
            key={item.id}
            item={item}
            isPending={cardProps.pendingIds.has(item.id)}
            {...cardProps}
          />
        ))}
        <QuickCreate
          buttonLabel="+ Nowe zadanie"
          className="quick-create--task-card"
          closeAfterCreate
          disabled={cardProps.pendingIds.has('create')}
          inputLabel={`Nowe zadanie w kolumnie ${status.name}`}
          placeholder="Tytuł zadania…"
          saveOnBlur
          onCreate={(title) => onQuickCreate(title, status.id)}
        />
      </div>
    </section>
  );
}

export default function ProjectTaskBoard({ items, onQuickCreate, pendingIds, selectedStatusIds, statuses, ...cardProps }) {
  const visibleStatuses = selectedStatusIds.size > 0
    ? statuses.filter((status) => selectedStatusIds.has(status.id))
    : statuses;

  return (
    <div className="project-task-board">
      {visibleStatuses.map((status) => (
        <BoardColumn
          key={status.id}
          status={status}
          items={items.filter((item) => item.project_task_status_id === status.id)}
          onQuickCreate={onQuickCreate}
          pendingIds={pendingIds}
          {...cardProps}
        />
      ))}
    </div>
  );
}
