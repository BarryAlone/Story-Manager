import { useEffect, useMemo, useRef, useState } from 'react';

import ProjectTaskActionsMenu from './ProjectTaskActionsMenu';
import ProjectTaskBoard from './ProjectTaskBoard';
import CollectionFilterMenu from './CollectionFilterMenu';
import InlineEditableTitle from './InlineEditableTitle';
import ProjectPinButton from './ProjectPinButton';
import ProjectTaskReminderButton from './ProjectTaskReminderButton';
import TaskNoteSelector from './TaskNoteSelector';
import SelectionToolbar, { SelectionHeaderCheckbox } from './SelectionToolbar';
import { taskStatusClass } from './taskStatusPresentation';

function todayDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

function sortListItems(items, order) {
  return [...items].sort((first, second) => {
    if (first.is_pinned !== second.is_pinned) return first.is_pinned ? -1 : 1;
    const dateDifference = new Date(first.created_at) - new Date(second.created_at);
    return (order === 'oldest' ? dateDifference : -dateDifference)
      || (order === 'oldest' ? first.id - second.id : second.id - first.id);
  });
}

function ProjectTaskItem({
  canMoveDown,
  canMoveUp,
  item,
  isPending,
  onDelete,
  onDueDateChange,
  onMove,
  onOpenNote,
  onOpenTask,
  onOpenTaskPanel,
  onStatusChange,
  onNotesChange,
  onTogglePin,
  onToggleReminder,
  onToggleSelection,
  onUpdateTitle,
  selected,
  showCompletedColumn,
  showNoteColumn,
  notes,
  statuses,
}) {
  const isOverdue = !item.is_completed && item.due_date && item.due_date < todayDate();

  return (
    <li className={`project-tasks-item ${taskStatusClass(item.status)}${selected ? ' is-selected' : ''}${item.is_completed ? ' is-completed' : ''}${isOverdue ? ' is-overdue' : ''}`}>
      <label className="project-row-selection" title={`Zaznacz zadanie „${item.title}”`}>
        <span className="sr-only">Zaznacz zadanie „{item.title}”</span>
        <input type="checkbox" checked={selected} onChange={() => onToggleSelection(item.id)} />
      </label>
      <span className="project-tasks-item__title">
        <ProjectPinButton
          label={`zadanie „${item.title}”`}
          isPinned={item.is_pinned}
          disabled={isPending}
          onToggle={() => onTogglePin(item)}
        />
        <InlineEditableTitle
          label={`Tytuł zadania „${item.title}”`}
          value={item.title}
          maxLength={500}
          disabled={isPending}
          onSave={(title) => onUpdateTitle(item, title)}
          onOpen={() => onOpenTask(item.id)}
          onOpenPanel={(event) => onOpenTaskPanel(item.id, event)}
        />
        {isOverdue && <span className="project-tasks-item__overdue">Po terminie</span>}
      </span>
      <span className="project-tasks-item__status">
        <label>
          <span className="sr-only">Status zadania „{item.title}”</span>
          <select
            value={item.project_task_status_id || ''}
            onChange={(event) => onStatusChange(item, Number(event.target.value))}
            disabled={isPending}
          >
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>{status.name}</option>
            ))}
          </select>
        </label>
      </span>
      {showNoteColumn && (
        <span className="project-tasks-item__note-cell">
          <TaskNoteSelector
            currentNotes={item.notes}
            disabled={isPending}
            notes={notes}
            selectedNoteIds={item.project_note_ids}
            taskTitle={item.title}
            variant="table"
            onChange={(noteIds) => onNotesChange(item, noteIds)}
            onOpenNote={onOpenNote}
          />
        </span>
      )}
      <span className="project-tasks-item__due-date">
        <ProjectTaskReminderButton
          dueDate={item.due_date}
          isEnabled={item.reminder_enabled}
          disabled={isPending}
          variant="compact"
          onToggle={() => onToggleReminder(item)}
        />
        <label>
          <span className="sr-only">Termin zadania „{item.title}”</span>
          <input
            type="date"
            value={item.due_date || ''}
            disabled={isPending}
            onChange={(event) => onDueDateChange(item, event.target.value)}
          />
        </label>
      </span>
      <time className="project-tasks-item__created-at" dateTime={item.created_at}>
        {formatDateTime(item.created_at)}
      </time>
      {showCompletedColumn && (
        <time className="project-tasks-item__completed-at" dateTime={item.completed_at || undefined}>
          {formatDateTime(item.completed_at)}
        </time>
      )}
      <div className="project-tasks-item__actions">
        <ProjectTaskActionsMenu
          task={item}
          disabled={isPending}
          onToggleReminder={() => onToggleReminder(item)}
          onMoveUp={canMoveUp ? () => onMove(item, -1).catch(() => {}) : null}
          onMoveDown={canMoveDown ? () => onMove(item, 1).catch(() => {}) : null}
          onDelete={() => onDelete(item)}
        />
      </div>
    </li>
  );
}

export default function ProjectTasks({
  notesController,
  onOpenNote,
  onOpenTask,
  onOpenTaskPanel,
  onSearchReset,
  onViewChange,
  searchQuery,
  tasksController,
  view,
}) {
  const [order, setOrder] = useState('oldest');
  const [selectedStatusIds, setSelectedStatusIds] = useState(() => new Set());
  const [isCreatingRow, setIsCreatingRow] = useState(false);
  const [isSubmittingRow, setIsSubmittingRow] = useState(false);
  const [draftTitle, setDraftTitle] = useState('Nowe zadanie');
  const [draftDueDate, setDraftDueDate] = useState('');
  const [draftStatusId, setDraftStatusId] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const draftTitleRef = useRef(null);
  const {
    createItem,
    deleteItem,
    isLoading,
    items,
    loadError,
    loadItems,
    moveItem,
    operationError,
    pendingIds,
    statuses,
    statusGroups,
    updateItem,
  } = tasksController;
  const { notes } = notesController;

  const visibleItems = useMemo(() => {
    const filteredByStatus = selectedStatusIds.size > 0
      ? items.filter((item) => selectedStatusIds.has(item.project_task_status_id))
      : items;
    const query = searchQuery.trim().toLocaleLowerCase('pl-PL');
    const matchingItems = query
      ? filteredByStatus.filter((item) => item.title.toLocaleLowerCase('pl-PL').includes(query))
      : filteredByStatus;
    return sortListItems(matchingItems, order);
  }, [items, order, searchQuery, selectedStatusIds]);

  const showNoteColumn = notes.length > 0 || items.some((item) => item.notes.length > 0);
  const showCompletedColumn = items.some((item) => item.completed_at !== null);
  const tableColumns = [
    'minmax(220px, 1fr)',
    '154px',
    showNoteColumn ? 'minmax(150px, 0.7fr)' : null,
    '142px',
    '118px',
    showCompletedColumn ? '118px' : null,
    '50px',
  ].filter(Boolean).join(' ');

  useEffect(() => {
    if (!isCreatingRow) return;
    draftTitleRef.current?.focus({ preventScroll: true });
    draftTitleRef.current?.select();
  }, [isCreatingRow]);

  const createAndOpenTask = async () => {
    if (pendingIds.has('create')) return;
    const created = await createItem('Nowe zadanie');
    onSearchReset();
    onOpenTask(created.id, { state: { focusTitle: true } });
  };

  const quickCreateTask = async (title, statusId, values = {}) => {
    await createItem(title, {
      ...values,
      project_task_status_id: Number(statusId),
    });
    onSearchReset();
  };

  const startCreatingRow = () => {
    const initialStatus = selectedStatusIds.size === 1
      ? statuses.find((status) => selectedStatusIds.has(status.id))
      : statuses.find((status) => status.system_key === 'not_started') || statuses[0];
    setDraftTitle('Nowe zadanie');
    setDraftDueDate('');
    setDraftStatusId(initialStatus?.id || '');
    setIsCreatingRow(true);
  };

  const cancelCreatingRow = () => {
    if (isSubmittingRow) return;
    setIsCreatingRow(false);
  };

  const saveDraftRow = async () => {
    const normalizedTitle = draftTitle.trim();
    if (!normalizedTitle || !draftStatusId || isSubmittingRow) return;
    setIsSubmittingRow(true);
    try {
      await quickCreateTask(normalizedTitle, draftStatusId, {
        due_date: draftDueDate || null,
      });
      setIsCreatingRow(false);
    } catch {
      draftTitleRef.current?.focus({ preventScroll: true });
    } finally {
      setIsSubmittingRow(false);
    }
  };

  const changeStatus = async (item, statusId) => {
    if (Number(item.project_task_status_id) === Number(statusId)) return;
    try {
      await updateItem(item.id, { project_task_status_id: statusId });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const updateTitle = (item, title) => updateItem(item.id, { title });

  const changeDueDate = async (item, dueDate) => {
    try {
      await updateItem(item.id, { due_date: dueDate || null });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const changeNotes = async (item, noteIds) => {
    try {
      await updateItem(item.id, { project_note_ids: noteIds });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const togglePin = async (item) => {
    try {
      await updateItem(item.id, { is_pinned: !item.is_pinned });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const toggleReminder = async (item) => {
    if (!item.due_date) return;
    try {
      await updateItem(item.id, { reminder_enabled: !item.reminder_enabled });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const confirmDelete = async (item) => {
    if (!window.confirm(`Usunąć zadanie „${item.title}”?`)) return;
    try {
      await deleteItem(item.id);
      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(item.id);
        return next;
      });
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const toggleSelection = (itemId) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const deleteSelected = async () => {
    const selectedItems = visibleItems.filter((item) => selectedIds.has(item.id));
    if (!selectedItems.length || !window.confirm(`Usunąć zaznaczone zadania (${selectedItems.length})?`)) return;
    try {
      await Promise.all(selectedItems.map((item) => deleteItem(item.id)));
      setSelectedIds(new Set());
    } catch {
      // Komunikat jest prezentowany przez hook.
    }
  };

  const changeView = (nextView) => {
    setSelectedIds(new Set());
    onViewChange(nextView);
  };

  const toggleStatusFilter = (statusId) => {
    setSelectedStatusIds((current) => {
      const next = new Set(current);
      if (next.has(statusId)) next.delete(statusId);
      else next.add(statusId);
      return next;
    });
  };

  const resetFilters = () => {
    setOrder('oldest');
    setSelectedStatusIds(new Set());
  };

  const toggleAllVisible = () => {
    setSelectedIds((current) => {
      const allVisibleSelected = visibleItems.length > 0
        && visibleItems.every((item) => current.has(item.id));
      const next = new Set(current);
      visibleItems.forEach((item) => {
        if (allVisibleSelected) next.delete(item.id);
        else next.add(item.id);
      });
      return next;
    });
  };

  const visibleSelectedIds = new Set(
    visibleItems.filter((item) => selectedIds.has(item.id)).map((item) => item.id),
  );

  useEffect(() => {
    const visibleIds = new Set(visibleItems.map((item) => item.id));
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setSelectedIds((current) => {
        const next = new Set([...current].filter((id) => visibleIds.has(id)));
        if (next.size === current.size && [...next].every((id) => current.has(id))) return current;
        return next;
      });
    });
    return () => { cancelled = true; };
  }, [visibleItems]);

  if (isLoading) return <div className="project-notes-state">Ładowanie zadań…</div>;
  if (loadError) {
    return (
      <div className="project-notes-state is-error" role="alert">
        <p>{loadError}</p>
        <button type="button" onClick={loadItems}>Spróbuj ponownie</button>
      </div>
    );
  }

  return (
    <section className="project-tasks" aria-labelledby="project-tasks-title">
      <header className="project-collection-header project-collection-header--tasks">
        <div className="project-collection-header__title">
          <h1 id="project-tasks-title">Zadania</h1>
          <span>{items.length} {items.length === 1 ? 'zadanie' : 'zadań'}</span>
        </div>
      </header>

      <div className="project-collection-controls project-collection-controls--tasks">
        <div className="project-notes-segmented" aria-label="Widok zadań">
          <button type="button" className={view === 'list' ? 'is-active' : ''} aria-pressed={view === 'list'} onClick={() => changeView('list')}>
            Lista
          </button>
          <button type="button" className={view === 'board' ? 'is-active' : ''} aria-pressed={view === 'board'} onClick={() => changeView('board')}>
            Board
          </button>
        </div>
        <div className="project-collection-controls__actions">
          <CollectionFilterMenu
            activeCount={(order === 'newest' ? 1 : 0) + (selectedStatusIds.size > 0 ? 1 : 0)}
            order={order}
            statuses={statuses}
            selectedStatusIds={selectedStatusIds}
            onOrderChange={setOrder}
            onToggleStatus={toggleStatusFilter}
            onReset={resetFilters}
          />
          <button
            type="button"
            className="project-notes-primary"
            onClick={() => createAndOpenTask().catch(() => {})}
            disabled={pendingIds.has('create')}
          >
            {pendingIds.has('create') ? 'Tworzenie…' : '+ Nowe zadanie'}
          </button>
        </div>
      </div>

      {operationError && <div className="project-tasks__error" role="alert">{operationError}</div>}

      {visibleItems.length === 0 && (
        <div className="project-notes-empty">
          {items.length === 0
            ? 'Dodaj pierwsze zadanie projektu.'
            : searchQuery
              ? 'Brak zadań pasujących do wyszukiwania.'
              : 'Brak zadań w tym widoku.'}
        </div>
      )}

      {view === 'board' ? (
        <ProjectTaskBoard
          items={visibleItems}
          statuses={statuses}
          selectedStatusIds={selectedStatusIds}
          pendingIds={pendingIds}
          onDelete={confirmDelete}
          onOpenNote={onOpenNote}
          onOpenTask={onOpenTask}
          onOpenTaskPanel={onOpenTaskPanel}
          onQuickCreate={quickCreateTask}
          onTogglePin={togglePin}
          onToggleReminder={toggleReminder}
        />
      ) : (
        <>
          <SelectionToolbar
            anchorId="tasks-selection-checkbox"
            count={visibleSelectedIds.size}
            disabled={pendingIds.size > 0}
            onDelete={deleteSelected}
          />
          <div className="project-tasks__table-scroll">
            <div className="project-tasks__table" style={{ '--project-task-columns': tableColumns }}>
              <div className="project-tasks__table-header">
                <SelectionHeaderCheckbox
                  id="tasks-selection-checkbox"
                  selectedCount={visibleSelectedIds.size}
                  totalCount={visibleItems.length}
                  onToggle={toggleAllVisible}
                />
                <span className="project-tasks-item__title">Zadanie</span>
                <span className="project-tasks-item__status">Stan</span>
                {showNoteColumn && <span className="project-tasks-item__note-cell">Notatka</span>}
                <span className="project-tasks-item__due-date">Termin</span>
                <span className="project-tasks-item__created-at">Utworzono</span>
                {showCompletedColumn && <span className="project-tasks-item__completed-at">Wykonano</span>}
                <span className="project-tasks-item__actions"><span className="sr-only">Akcje</span></span>
              </div>
              <ul className="project-tasks__list">
                {visibleItems.map((item) => {
                  const group = statusGroups.get(item.project_task_status_id) || [];
                  const index = group.findIndex((entry) => entry.id === item.id);
                  return (
                    <ProjectTaskItem
                      key={`${item.id}-${item.title}-${item.due_date || ''}-${item.project_task_status_id}`}
                      item={item}
                      statuses={statuses}
                      isPending={pendingIds.has(item.id) || pendingIds.has(`order-${item.id}`)}
                      canMoveUp={index > 0}
                      canMoveDown={index >= 0 && index < group.length - 1}
                      onDelete={confirmDelete}
                      onDueDateChange={changeDueDate}
                      onMove={moveItem}
                      onOpenNote={onOpenNote}
                      onOpenTask={onOpenTask}
                      onOpenTaskPanel={onOpenTaskPanel}
                      onNotesChange={changeNotes}
                      onStatusChange={changeStatus}
                      onTogglePin={togglePin}
                      onToggleReminder={toggleReminder}
                      onToggleSelection={toggleSelection}
                      onUpdateTitle={updateTitle}
                      selected={visibleSelectedIds.has(item.id)}
                      showCompletedColumn={showCompletedColumn}
                      showNoteColumn={showNoteColumn}
                      notes={notes}
                    />
                  );
                })}
                {isCreatingRow && (
                  <li className={`project-tasks-item project-tasks-item--draft ${taskStatusClass(
                    statuses.find((status) => status.id === Number(draftStatusId)),
                  )}`}>
                    <form
                      className="project-tasks-item__draft-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        saveDraftRow();
                      }}
                      onBlur={(event) => {
                        if (event.currentTarget.contains(event.relatedTarget)) return;
                        saveDraftRow();
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== 'Escape') return;
                        event.preventDefault();
                        cancelCreatingRow();
                      }}
                    >
                      <span className="project-tasks-item__title">
                        <span className="project-pin-button-placeholder" aria-hidden="true" />
                        <label className="sr-only" htmlFor="new-task-list-title">Tytuł nowego zadania</label>
                        <input
                          ref={draftTitleRef}
                          id="new-task-list-title"
                          type="text"
                          value={draftTitle}
                          maxLength={500}
                          disabled={isSubmittingRow}
                          onChange={(event) => setDraftTitle(event.target.value)}
                        />
                      </span>
                      <span className="project-tasks-item__status">
                        <label>
                          <span className="sr-only">Status nowego zadania</span>
                          <select
                            value={draftStatusId}
                            disabled={isSubmittingRow}
                            onChange={(event) => setDraftStatusId(Number(event.target.value))}
                          >
                            {statuses.map((status) => (
                              <option key={status.id} value={status.id}>{status.name}</option>
                            ))}
                          </select>
                        </label>
                      </span>
                      {showNoteColumn && <span className="project-tasks-item__note-cell" />}
                      <span className="project-tasks-item__due-date">
                        <label className="sr-only" htmlFor="new-task-list-due-date">Termin nowego zadania</label>
                        <input
                          id="new-task-list-due-date"
                          type="date"
                          value={draftDueDate}
                          disabled={isSubmittingRow}
                          onChange={(event) => setDraftDueDate(event.target.value)}
                        />
                      </span>
                      <span className="project-tasks-item__created-at">Po zapisie</span>
                      {showCompletedColumn && (
                        <span className="project-tasks-item__completed-at">
                          {statuses.find((status) => status.id === Number(draftStatusId))?.category === 'completed'
                            ? 'Po zapisie'
                            : ''}
                        </span>
                      )}
                      <span className="project-tasks-item__actions">
                        <button type="submit" className="sr-only" disabled={!draftTitle.trim() || isSubmittingRow}>
                          Dodaj zadanie
                        </button>
                      </span>
                    </form>
                  </li>
                )}
              </ul>
            </div>
          </div>
          <button
            type="button"
            className="project-table-create-trigger project-table-create-trigger--tasks"
            disabled={pendingIds.has('create') || isCreatingRow}
            onClick={startCreatingRow}
          >
            + Nowe zadanie
          </button>
        </>
      )}
    </section>
  );
}
