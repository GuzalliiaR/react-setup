import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage.ts';

type TestAction = { type: 'add'; payload: string } | { type: 'clear' };

function testReducer(state: string[], action: TestAction): string[] {
  switch (action.type) {
    case 'add':
      return [...state, action.payload];
    case 'clear':
      return [];
    default:
      return state;
  }
}

const STORAGE_KEY = 'test-locations';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage - чтение и запись', () => {
  it('использует initialValue, если в localStorage пусто, и записывает его при монтировании', () => {
    const initialValue = ['Moscow'];

    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, testReducer, initialValue));

    const [state] = result.current;
    expect(state).toEqual(['Moscow']);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(['Moscow']));
  });

  it('читает и парсит существующий массив из localStorage при инициализации', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(['Paris', 'London']));

    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, testReducer, []));

    const [state] = result.current;
    expect(state).toEqual(['Paris', 'London']);
  });

  it('обновляет состояние и синхронизирует изменения с localStorage при вызове dispatch', () => {
    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, testReducer, ['Moscow']));

    act(() => {
      const [, dispatch] = result.current;
      dispatch({ type: 'add', payload: 'Berlin' });
    });

    expect(result.current[0]).toEqual(['Moscow', 'Berlin']);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(['Moscow', 'Berlin']));
  });
});

describe('useLocalStorage - обработка ошибок хранилища', () => {
  it('возвращает initialValue, если в localStorage лежит битый (невалидный) JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{ broken json [');
    const initialValue = ['DefaultCity'];

    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, testReducer, initialValue));

    expect(result.current[0]).toEqual(['DefaultCity']);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(['DefaultCity']));
  });

  it('возвращает initialValue, если в localStorage лежит валидный JSON, но не массив (объект, строка, число)', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ city: 'Moscow' }));
    const initialValue = ['FallbackCity'];

    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, testReducer, initialValue));

    expect(result.current[0]).toEqual(['FallbackCity']);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(['FallbackCity']));
  });

  it('не падает с ошибкой, если localStorage.setItem выбрасывает исключение (например, QuotaExceededError)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, testReducer, ['Moscow']));

    expect(() => {
      act(() => {
        const [, dispatch] = result.current;
        dispatch({ type: 'add', payload: 'Tokyo' });
      });
    }).not.toThrow();

    const [state] = result.current;
    expect(state).toEqual(['Moscow', 'Tokyo']);
  });
});
