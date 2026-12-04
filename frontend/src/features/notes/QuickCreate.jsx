import { useEffect, useId, useRef, useState } from 'react';

export default function QuickCreate({
  buttonLabel,
  className = '',
  closeAfterCreate = false,
  disabled = false,
  inputLabel,
  onCreate,
  placeholder,
  saveOnBlur = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef(null);
  const submissionRef = useRef(false);
  const inputId = useId();

  useEffect(() => {
    if (isEditing) inputRef.current?.focus({ preventScroll: true });
  }, [isEditing]);

  const cancel = () => {
    if (isSubmitting) return;
    setTitle('');
    setIsEditing(false);
  };

  const commit = async () => {
    const normalizedTitle = title.trim();
    if (!normalizedTitle) {
      if (saveOnBlur) cancel();
      return;
    }
    if (submissionRef.current) return;
    submissionRef.current = true;
    setIsSubmitting(true);
    try {
      await onCreate(normalizedTitle);
      setTitle('');
      if (closeAfterCreate) setIsEditing(false);
      else inputRef.current?.focus({ preventScroll: true });
    } catch {
      // Komunikat prezentuje kontroler kolekcji.
    } finally {
      submissionRef.current = false;
      setIsSubmitting(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    commit();
  };

  return (
    <div className={`quick-create${className ? ` ${className}` : ''}`}>
      {isEditing ? (
        <form
          onSubmit={submit}
          onBlur={(event) => {
            if (!saveOnBlur || event.currentTarget.contains(event.relatedTarget)) return;
            commit();
          }}
        >
          <label className="sr-only" htmlFor={inputId}>{inputLabel}</label>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={title}
            maxLength={500}
            placeholder={placeholder}
            disabled={disabled || isSubmitting}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              event.preventDefault();
              cancel();
            }}
          />
          <button type="submit" className="sr-only" disabled={!title.trim() || disabled || isSubmitting}>
            Dodaj
          </button>
        </form>
      ) : (
        <button type="button" onClick={() => setIsEditing(true)} disabled={disabled}>
          {buttonLabel}
        </button>
      )}
    </div>
  );
}
