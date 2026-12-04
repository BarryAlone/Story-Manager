import { useCallback, useEffect, useRef, useState } from 'react';

import { taskStatusClass } from './taskStatusPresentation';

const ITEM_GAP = 4;
const MORE_WIDTH = 32;

function SummaryItem({ task }) {
  return (
    <span
      className={`note-task-summary__item ${taskStatusClass(task.status)}${task.is_completed ? ' is-completed' : ''}`}
      title={task.title}
    >
      <span aria-hidden="true">{task.is_completed ? '✓' : '○'}</span>
      <span>{task.title}</span>
    </span>
  );
}

export default function NoteTaskSummary({ tasks }) {
  const [layout, setLayout] = useState({ availableWidth: 0, itemWidths: [] });
  const containerRef = useRef(null);
  const measureRef = useRef(null);

  const measure = useCallback(() => {
    if (!containerRef.current || !measureRef.current) return;
    setLayout({
      availableWidth: containerRef.current.getBoundingClientRect().width,
      itemWidths: Array.from(measureRef.current.children, (child) => child.getBoundingClientRect().width),
    });
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    const frame = window.requestAnimationFrame(measure);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [measure, tasks]);

  if (tasks.length === 0) return null;

  let visibleCount = tasks.length;
  if (layout.availableWidth > 0) {
    let usedWidth = 0;
    visibleCount = 0;
    for (let index = 0; index < tasks.length; index += 1) {
      const itemWidth = layout.itemWidths[index] || 150;
      const gap = visibleCount > 0 ? ITEM_GAP : 0;
      const reserve = index < tasks.length - 1 ? MORE_WIDTH + ITEM_GAP : 0;
      if (usedWidth + gap + itemWidth + reserve > layout.availableWidth) break;
      usedWidth += gap + itemWidth;
      visibleCount += 1;
    }
  }

  const visibleTasks = tasks.slice(0, visibleCount);
  const remainingCount = tasks.length - visibleTasks.length;

  return (
    <span ref={containerRef} className="note-task-summary" aria-label={`${tasks.length} powiązanych zadań`}>
      <span ref={measureRef} className="note-task-summary__measure" aria-hidden="true">
        {tasks.map((task) => <SummaryItem key={task.id} task={task} />)}
      </span>
      {visibleTasks.map((task) => (
        <SummaryItem key={task.id} task={task} />
      ))}
      {remainingCount > 0 && <span className="note-task-summary__more">+{remainingCount}</span>}
    </span>
  );
}
