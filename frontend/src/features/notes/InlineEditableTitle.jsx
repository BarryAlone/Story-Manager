import { useEffect, useId, useRef, useState } from 'react';

function OpenIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M9 5h10v10M19 5 8 16M5 9v10h10" />
    </svg>
  );
}

export default function InlineEditableTitle({ disabled, label, maxLength, onOpen, onSave, value }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef(null);
  const inputId = useId();

  useEffect(() => {
    if (!isEditing) return;
    inputRef.current?.focus({ preventScroll: true });
    inputRef.current?.select();
  }, [isEditing]);

  const startEditing = () => {
    if (disabled) return;
    setDraft(value);
    setIsEditing(true);
  };

  const cancel = () => {
    if (isSaving) return;
    setDraft(value);
    setIsEditing(false);
  };

  const save = async () => {
    const normalized = draft.trim();
    if (!normalized || isSaving) return;
    if (normalized === value) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(normalized);
      setIsEditing(false);
    } catch {
      inputRef.current?.focus({ preventScroll: true });
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing) {
    return (
      <span className="inline-title-cell is-editing">
        <label className="sr-only" htmlFor={inputId}>{label}</label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={draft}
          maxLength={maxLength}
          disabled={isSaving}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              save();
            }
            if (event.key === 'Escape') {
              event.preventDefault();
              cancel();
            }
          }}
        />
      </span>
    );
  }

  return (
    <span className="inline-title-cell">
      <button
        type="button"
        className="inline-title-cell__edit"
        onClick={startEditing}
        disabled={disabled}
        title={`${label}: ${value}. Kliknij, aby edytować.`}
      >
        {value}
      </button>
      <button
        type="button"
        className="inline-title-cell__open"
        onClick={onOpen}
        title={`Otwórz: ${value}`}
        aria-label={`Otwórz szczegóły „${value}”`}
      >
        <OpenIcon />
        <span>Otwórz</span>
      </button>
    </span>
  );
}
