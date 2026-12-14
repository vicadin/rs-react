import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

function readStoredValue<T>(key: string, fallback: T, sanitize?: (raw: unknown) => T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const rawItem = window.localStorage.getItem(key);
    if (rawItem === null) {
      return fallback;
    }

    const parsed: unknown = JSON.parse(rawItem);
    return sanitize ? sanitize(parsed) : (parsed as T);
  } catch {
    return fallback;
  }
}

function writeStoredValue<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing write errors so UI state still updates.
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  sanitize?: (raw: unknown) => T,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() =>
    readStoredValue(key, initialValue, sanitize),
  );
  const latestValueRef = useRef(storedValue);
  const optionsRef = useRef({ initialValue, sanitize });

  useEffect(() => {
    latestValueRef.current = storedValue;
    optionsRef.current = { initialValue, sanitize };
  }, [storedValue, initialValue, sanitize]);

  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (valueOrUpdater) => {
      const nextValue =
        typeof valueOrUpdater === 'function'
          ? (valueOrUpdater as (prev: T) => T)(latestValueRef.current)
          : valueOrUpdater;

      latestValueRef.current = nextValue;
      setStoredValue(nextValue);
      writeStoredValue(key, nextValue);
    },
    [key],
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== key) {
        return;
      }

      const { initialValue: fallback, sanitize: guard } = optionsRef.current;
      const nextValue = readStoredValue(key, fallback, guard);
      latestValueRef.current = nextValue;
      setStoredValue(nextValue);
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [key]);

  return [storedValue, setValue] as const;
}
