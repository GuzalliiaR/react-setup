import { describe, it, expect } from 'vitest';
import { locationsReducer } from './locationsReducer.ts';
import type { WeatherResult } from '../types/api.ts';
import type { SavedLocation } from '../types/weather.ts';

const moscowWeatherResult: WeatherResult = {
  id: '524901',
  name: 'Moscow',
  country: 'Russia',
  latitude: 55.75204,
  longitude: 37.61781,
  time: '2026-12-14T16:30',
  weatherCode: 71,
  weatherParameters: [
    { id: 'temperature', label: 'Temperature', value: -4, unit: '°C' },
    { id: 'humidity', label: 'Relative humidity', value: 92, unit: '%' },
    { id: 'wind speed', label: 'Wind speed', value: 2.48, unit: 'm/sC' },
  ],
  units: 'metric',
  fetchedAt: 1797255720582,
};

const moscowWeatherResultF: WeatherResult = {
  ...moscowWeatherResult,
  weatherParameters: [
    { id: 'temperature', label: 'Temperature', value: 24, unit: '°F' },
    { id: 'humidity', label: 'Relative humidity', value: 92, unit: '%' },
    { id: 'wind speed', label: 'Wind speed', value: 5.6, unit: 'mp/h' },
  ],
  units: 'imperial',
};

const moscowSavedLocation: SavedLocation = {
  id: '524901',
  name: 'Moscow',
  latitude: 55.75204,
  longitude: 37.61781,
  units: 'metric',
  status: 'idle',
  weather: { tempC: -4, code: 71, fetchedAt: 1797255720582 },
};

const moscowSavedLocationF: SavedLocation = {
  ...moscowSavedLocation,
  units: 'imperial',
  weather: { tempC: 24, code: 71, fetchedAt: 1797255720582 },
};

describe('locationsReducer', () => {
  describe('add_location', () => {
    it('добавляет новую локацию в пустой список без мутаций', () => {
      const initialState: SavedLocation[] = [];
      const newState = locationsReducer(initialState, {
        type: 'add_location',
        newLocation: moscowWeatherResult,
      });

      expect(newState).toHaveLength(1);
      expect(newState[0]).toEqual(moscowSavedLocation);
      expect(initialState).toEqual([]);
    });

    it('не добавляет дубликат, если совпадают id и units поля', () => {
      const initialState: SavedLocation[] = [moscowSavedLocation];
      const newState = locationsReducer(initialState, {
        type: 'add_location',
        newLocation: moscowWeatherResult,
      });

      expect(newState).toHaveLength(1);
      expect(newState).toBe(initialState);
    });

    it('можно добавить новую локацию с тем же id, но иным units', () => {
      const initialState: SavedLocation[] = [moscowSavedLocation];
      const newState = locationsReducer(initialState, {
        type: 'add_location',
        newLocation: moscowWeatherResultF,
      });

      expect(newState).toHaveLength(2);
      expect(newState[1]).toEqual(moscowSavedLocationF);
    });
  });

  describe('remove_location', () => {
    it('удаляет только карточку с совпадающим id и units', () => {
      const initialState: SavedLocation[] = [moscowSavedLocation, moscowSavedLocationF];
      const newState = locationsReducer(initialState, {
        type: 'remove_location',
        id: '524901',
        units: 'imperial',
      });

      expect(newState).toHaveLength(1);
      expect(newState[0]).toEqual(moscowSavedLocation);
    });
  });

  describe('refetch_loading', () => {
    it('находит карточку по id и units, делает у нее status=loading и error=undefined', () => {
      const moscowSavedLocationErr: SavedLocation = {
        ...moscowSavedLocation,
        status: 'error',
        error: 'Error message',
      };
      const initialState: SavedLocation[] = [moscowSavedLocationErr, moscowSavedLocationF];
      const snapshot = structuredClone(initialState);
      const newState = locationsReducer(initialState, {
        type: 'refetch_loading',
        id: moscowSavedLocationErr.id,
        units: moscowSavedLocationErr.units,
      });

      expect(newState[0]).toEqual({
        ...moscowSavedLocationErr,
        status: 'loading',
        error: undefined,
      });
      expect(newState[1]).toBe(moscowSavedLocationF);
      expect(initialState).toEqual(snapshot);
    });
  });

  describe('refetch_success', () => {
    it('находит карточку по id и units, и у нее обновляет weather, ставит статус success и очищает error', () => {
      const moscowSavedLocationLoading: SavedLocation = {
        ...moscowSavedLocation,
        status: 'loading',
        error: 'Error message',
      };
      const initialState: SavedLocation[] = [moscowSavedLocationLoading, moscowSavedLocationF];
      const snapshot = structuredClone(initialState);
      const newState = locationsReducer(initialState, {
        type: 'refetch_success',
        newLocation: {
          ...moscowSavedLocationLoading,
          weather: { tempC: -1, code: 3, fetchedAt: 1797259999999 },
        },
      });

      expect(newState[0]).toEqual({
        ...moscowSavedLocationLoading,
        weather: { tempC: -1, code: 3, fetchedAt: 1797259999999 },
        status: 'success',
        error: undefined,
      });
      expect(newState[1]).toBe(moscowSavedLocationF);
      expect(initialState).toEqual(snapshot);
    });
  });

  describe('refetch_error', () => {
    it('находит карточку по id и units, и у нее очищает weather, ставит статус error и записывает текст ошибки', () => {
      const initialState: SavedLocation[] = [moscowSavedLocation, moscowSavedLocationF];
      const snapshot = structuredClone(initialState);
      const newState = locationsReducer(initialState, {
        type: 'refetch_error',
        id: moscowSavedLocationF.id,
        units: moscowSavedLocationF.units,
        error: 'Failed to fetch',
      });

      expect(newState[1]).toEqual({
        ...moscowSavedLocationF,
        weather: undefined,
        status: 'error',
        error: 'Failed to fetch',
      });
      expect(newState[0]).toBe(moscowSavedLocation);
      expect(initialState).toEqual(snapshot);
    });
  });
});
