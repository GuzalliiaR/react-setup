import type { WeatherResult } from './api';

export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SearchInput {
  query: string;
  unit: Units;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export type ActionLocation =
  | { type: 'add_location'; newLocation: WeatherResult }
  | { type: 'remove_location'; id: string; units: Units }
  | { type: 'refetch_loading'; id: string; units: Units }
  | { type: 'refetch_success'; newLocation: SavedLocation }
  | { type: 'refetch_error'; id: string; units: Units; error: string };
