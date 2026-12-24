import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounceValue, setDebounceValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebounceValue(value), delayMs);

    return () => clearTimeout(timerId);
  }, [value, delayMs]);

  return debounceValue;
}
