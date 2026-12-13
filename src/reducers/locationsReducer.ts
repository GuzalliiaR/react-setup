import type { SavedLocation, ActionLocation, Units } from '../types/weather';

function createNewState(state: SavedLocation[], action: ActionLocation): SavedLocation[] {
  if (action.type !== 'add_location') return state;

  const tempParameter = action.newLocation.weatherParameters.find(
    (param) => param.id === 'temperature',
  );

  return [
    ...state,
    {
      id: action.newLocation.id,
      name: action.newLocation.name,
      latitude: action.newLocation.latitude,
      longitude: action.newLocation.longitude,
      units: action.newLocation.units,
      weather: {
        tempC: tempParameter?.value ?? 0,
        code: action.newLocation.weatherCode,
        fetchedAt: action.newLocation.fetchedAt,
      },
      status: 'idle',
    },
  ];
}

function updateLocation(
  state: SavedLocation[],
  id: string,
  units: Units,
  updater: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  const newState = state.map((item): SavedLocation =>
    item.id === id && item.units === units ? updater(item) : item,
  );
  return newState;
}

export function locationsReducer(state: SavedLocation[], action: ActionLocation): SavedLocation[] {
  switch (action.type) {
    case 'add_location': {
      const isAlreadySaved = state.some(
        (item) => item.id === action.newLocation.id && item.units === action.newLocation.units,
      );
      if (isAlreadySaved) return state;

      const newState = createNewState(state, action);
      return newState;
    }

    case 'remove_location': {
      const newState = state.filter(
        (item) => !(item.id === action.id && item.units === action.units),
      );
      return newState;
    }

    case 'refetch_loading': {
      return updateLocation(state, action.id, action.units, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));
    }

    case 'refetch_success': {
      return updateLocation(state, action.newLocation.id, action.newLocation.units, (item) => ({
        ...item,
        weather: action.newLocation.weather,
        status: 'success',
        error: undefined,
      }));
    }

    case 'refetch_error': {
      return updateLocation(state, action.id, action.units, (item) => ({
        ...item,
        weather: undefined,
        status: 'error',
        error: action.error,
      }));
    }
  }
}
