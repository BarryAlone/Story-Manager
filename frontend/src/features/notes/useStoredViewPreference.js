import { useState } from 'react';

export default function useStoredViewPreference(storageKey, allowedValues, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const storedValue = window.localStorage.getItem(storageKey);
      return allowedValues.includes(storedValue) ? storedValue : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const updateValue = (nextValue) => {
    if (!allowedValues.includes(nextValue)) return;
    setValue(nextValue);
    try {
      window.localStorage.setItem(storageKey, nextValue);
    } catch {
      // Brak dostępu do storage nie blokuje korzystania z modułu.
    }
  };

  return [value, updateValue];
}
