function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m9 4 6 6M8 9l7 7M14.5 3.5l6 6-3 1-4.5 4.5-2 5-1.5-1.5L8 17l5-2 4.5-4.5zM8 17l-4 4" />
    </svg>
  );
}

export default function ProjectPinButton({ disabled, isPinned, label, onToggle }) {
  return (
    <button
      type="button"
      className={`project-pin-button${isPinned ? ' is-active' : ''}`}
      aria-label={`${isPinned ? 'Odepnij' : 'Przypnij'} ${label}`}
      aria-pressed={isPinned}
      title={isPinned ? 'Odepnij' : 'Przypnij'}
      disabled={disabled}
      onClick={onToggle}
    >
      <PinIcon />
    </button>
  );
}
