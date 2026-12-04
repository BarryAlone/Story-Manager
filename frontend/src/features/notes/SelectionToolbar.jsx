import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
    </svg>
  );
}

export function SelectionHeaderCheckbox({ id, selectedCount, totalCount, onToggle }) {
  const checkboxRef = useRef(null);
  const allSelected = totalCount > 0 && selectedCount === totalCount;
  const partiallySelected = selectedCount > 0 && !allSelected;

  useEffect(() => {
    if (checkboxRef.current) checkboxRef.current.indeterminate = partiallySelected;
  }, [partiallySelected]);

  return (
    <span className={`project-selection-header${selectedCount === 0 ? ' is-hidden' : ''}`}>
      {selectedCount > 0 && (
        <input
          id={id}
          ref={checkboxRef}
          type="checkbox"
          checked={allSelected}
          aria-label={allSelected ? 'Odznacz wszystkie widoczne wiersze' : 'Zaznacz wszystkie widoczne wiersze'}
          onChange={onToggle}
        />
      )}
    </span>
  );
}

export default function SelectionToolbar({ anchorId, count, disabled = false, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef(null);
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);

  const positionPopover = useCallback(() => {
    const anchor = document.getElementById(anchorId);
    const popover = popoverRef.current;
    if (!anchor || !popover) return;
    const margin = 8;
    const gap = 6;
    const anchorRect = anchor.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const preferredTop = anchorRect.top - popoverRect.height - gap;
    popover.style.top = `${Math.max(margin, Math.min(preferredTop, window.innerHeight - popoverRect.height - margin))}px`;
    popover.style.left = `${Math.max(margin, Math.min(anchorRect.left, window.innerWidth - popoverRect.width - margin))}px`;
    popover.style.visibility = 'visible';
  }, [anchorId]);

  useLayoutEffect(() => {
    if (count === 0) return undefined;
    positionPopover();
    window.addEventListener('resize', positionPopover);
    window.addEventListener('scroll', positionPopover, true);
    return () => {
      window.removeEventListener('resize', positionPopover);
      window.removeEventListener('scroll', positionPopover, true);
    };
  }, [count, positionPopover]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOutside = (event) => {
      if (menuButtonRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) return;
      setIsOpen(false);
      menuButtonRef.current?.focus({ preventScroll: true });
    };
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      menuButtonRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape, true);
    };
  }, [isOpen]);

  const runDelete = () => {
    setIsOpen(false);
    onDelete();
    window.requestAnimationFrame(() => menuButtonRef.current?.focus({ preventScroll: true }));
  };

  if (count === 0) return null;

  return createPortal(
    <div ref={popoverRef} className="project-selection-toolbar" role="toolbar" aria-label="Akcje dla zaznaczonych wierszy">
      <span className="project-selection-toolbar__count">Zaznaczone: {count}</span>
      <button
        type="button"
        className="project-selection-toolbar__delete"
        disabled={disabled}
        onClick={onDelete}
      >
        <TrashIcon />
      </button>
      <span className="project-selection-toolbar__menu-wrap">
        <button
          ref={menuButtonRef}
          type="button"
          className="project-selection-toolbar__more"
          aria-label="Więcej akcji dla zaznaczonych wierszy"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          disabled={disabled}
          onClick={() => setIsOpen((current) => !current)}
        >
          …
        </button>
        {isOpen && (
          <span ref={menuRef} className="project-selection-toolbar__menu" role="menu">
            <button type="button" role="menuitem" onClick={runDelete}>
              <TrashIcon />
              Usuń
            </button>
          </span>
        )}
      </span>
    </div>,
    document.body,
  );
}
