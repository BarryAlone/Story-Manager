import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function OpenIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M9 5h10v10M19 5 8 16M5 9v10h10" />
    </svg>
  );
}

function PanelIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M14 4v16" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}

export default function SplitOpenButton({ compact = false, label, onOpen, onOpenPanel }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);

  const positionMenu = useCallback(() => {
    const toggle = toggleRef.current;
    const menu = menuRef.current;
    if (!toggle || !menu) return;
    const margin = 8;
    const gap = 6;
    const toggleRect = toggle.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    menu.style.top = `${toggleRect.bottom + gap}px`;
    menu.style.left = `${Math.max(margin, Math.min(toggleRect.right - menuRect.width, window.innerWidth - menuRect.width - margin))}px`;
    menu.style.visibility = 'visible';
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    positionMenu();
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
      if (rootRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) return;
      setIsOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
    };
    const closeWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setIsOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape, true);
    window.requestAnimationFrame(() => menuRef.current?.querySelector('[role="menuitem"]')?.focus());
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape, true);
    };
  }, [isOpen]);

  const run = (action) => {
    setIsOpen(false);
    action();
  };

  const moveFocus = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]')];
    const current = items.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0
      : event.key === 'End' ? items.length - 1
        : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <span ref={rootRef} className={`split-open${compact ? ' is-compact' : ''}`} onClick={(event) => event.stopPropagation()}>
      <button type="button" className="split-open__main" onClick={onOpen} aria-label={`Otwórz na pełnej stronie: ${label}`}>
        <OpenIcon />
        <span>Otwórz</span>
      </button>
      <button
        ref={toggleRef}
        type="button"
        className="split-open__toggle"
        aria-label={`Wybierz sposób otwarcia: ${label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={(event) => {
          if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
          event.preventDefault();
          setIsOpen(true);
        }}
      >
        <ChevronDownIcon />
      </button>
      {isOpen && createPortal(
        <div
          ref={menuRef}
          className="split-open__menu"
          role="menu"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={moveFocus}
        >
          <button type="button" role="menuitem" onClick={() => run(onOpen)}><OpenIcon /> Otwórz na pełnej stronie</button>
          <button type="button" role="menuitem" onClick={() => run(() => onOpenPanel(toggleRef.current))}><PanelIcon /> Otwórz w panelu bocznym</button>
        </div>,
        document.body,
      )}
    </span>
  );
}
