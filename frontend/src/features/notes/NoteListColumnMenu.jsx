import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { NOTE_LIST_COLUMNS } from './useNoteListColumns';

export default function NoteListColumnMenu({ activeColumnIds, onToggleColumn }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const close = useCallback((restoreFocus = true) => {
    setIsOpen(false);
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const positionMenu = useCallback(() => {
    const button = buttonRef.current;
    const menu = menuRef.current;
    if (!button || !menu) return;

    const margin = 10;
    const gap = 6;
    const buttonRect = button.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const openAbove = window.innerHeight - buttonRect.bottom < menuRect.height + gap + margin;
    const top = openAbove ? buttonRect.top - menuRect.height - gap : buttonRect.bottom + gap;
    menu.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - menuRect.height - margin))}px`;
    menu.style.left = `${Math.max(margin, Math.min(buttonRect.right - menuRect.width, window.innerWidth - menuRect.width - margin))}px`;
    menu.style.visibility = 'visible';
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    positionMenu();
    menuRef.current?.querySelector('button')?.focus({ preventScroll: true });
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
    };
  }, [isOpen, positionMenu]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => {
      if (buttonRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) return;
      close();
    };
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape, true);
    };
  }, [close, isOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="note-list-column-menu__trigger"
        aria-label="Dodaj kolumnę"
        title="Dodaj kolumnę"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        +
      </button>
      {isOpen && createPortal(
        <div ref={menuRef} className="note-list-column-menu" role="menu" aria-label="Kolumny listy notatek">
          <span>Dodaj kolumnę</span>
          {NOTE_LIST_COLUMNS.map((column) => {
            const active = activeColumnIds.includes(column.id);
            return (
              <button
                key={column.id}
                type="button"
                role="menuitemcheckbox"
                aria-checked={active}
                onClick={() => {
                  onToggleColumn(column.id);
                  close();
                }}
              >
                <span aria-hidden="true">{active ? '✓' : '+'}</span>
                {column.label}
              </button>
            );
          })}
        </div>,
        document.body,
      )}
    </>
  );
}
