import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
  );
}

export default function CollectionFilterMenu({
  activeCount,
  onOrderChange,
  onReset,
  onToggleStatus,
  order,
  selectedStatusIds = new Set(),
  statuses = [],
}) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);

  const close = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const positionPopover = useCallback(() => {
    const button = buttonRef.current;
    const popover = popoverRef.current;
    if (!button || !popover) return;
    const margin = 8;
    const gap = 5;
    const buttonRect = button.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const openAbove = window.innerHeight - buttonRect.bottom < popoverRect.height + gap + margin;
    const top = openAbove ? buttonRect.top - popoverRect.height - gap : buttonRect.bottom + gap;
    popover.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - popoverRect.height - margin))}px`;
    popover.style.left = `${Math.max(margin, Math.min(buttonRect.left, window.innerWidth - popoverRect.width - margin))}px`;
    popover.style.visibility = 'visible';
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    positionPopover();
    popoverRef.current?.querySelector('input')?.focus({ preventScroll: true });
    window.addEventListener('resize', positionPopover);
    window.addEventListener('scroll', positionPopover, true);
    return () => {
      window.removeEventListener('resize', positionPopover);
      window.removeEventListener('scroll', positionPopover, true);
    };
  }, [isOpen, positionPopover]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => {
      if (buttonRef.current?.contains(event.target) || popoverRef.current?.contains(event.target)) return;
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
        className="project-collection-filter-button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <FilterIcon />
        Filtry
        {activeCount > 0 && <span>{activeCount}</span>}
      </button>

      {isOpen && createPortal(
        <section ref={popoverRef} className="project-collection-filter-popover" role="dialog" aria-label="Filtry kolekcji">
          <fieldset>
            <legend>Kolejność</legend>
            <label>
              <input type="radio" name="collection-order" checked={order === 'oldest'} onChange={() => onOrderChange('oldest')} />
              Najstarsze
            </label>
            <label>
              <input type="radio" name="collection-order" checked={order === 'newest'} onChange={() => onOrderChange('newest')} />
              Najnowsze
            </label>
          </fieldset>

          {statuses.length > 0 && (
            <fieldset>
              <legend>Stany zadań</legend>
              {statuses.map((status) => (
                <label key={status.id}>
                  <input
                    type="checkbox"
                    checked={selectedStatusIds.has(status.id)}
                    onChange={() => onToggleStatus(status.id)}
                  />
                  {status.name}
                </label>
              ))}
            </fieldset>
          )}

          {activeCount > 0 && (
            <button type="button" className="project-collection-filter-popover__reset" onClick={onReset}>
              Wyczyść filtry
            </button>
          )}
        </section>,
        document.body,
      )}
    </>
  );
}
