import { useEffect, useReducer, type Dispatch } from 'react';

export function useLocalStorage<T, A>(
  key: string,
  reducer: (state: T, action: A) => T,
  initialValue: T,
): [T, Dispatch<A>] {
  const init = (initial: T): T => {
    try {
      const storedData = localStorage.getItem(key);
      const parseStoredData = storedData === null ? initial : (JSON.parse(storedData) as T);

      if (!Array.isArray(parseStoredData))
        throw new Error(`StoredData in LocalStorage with key=${key} is not Array`);
      return parseStoredData;
    } catch {
      return initial;
    }
  };

  const [state, dispatch] = useReducer(reducer, initialValue, init);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage overflow or lock error
    }
  }, [state, key]);

  return [state, dispatch];
}
