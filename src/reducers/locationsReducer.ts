import type { SavedLocation, ActionLocation } from '../types/weather';

export function locationsReducer(state: SavedLocation[], action: ActionLocation): SavedLocation[] {
  switch (action.type) {
    case 'add_location': {
      const isAlreadySaved = state.some(
        (item) => item.id === action.newLocation.id && item.units === action.newLocation.units,
      );
      if (isAlreadySaved) return state;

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

    case 'remove_location': {
      const newState = state.filter(
        (item) => !(item.id === action.id && item.units === action.units),
      );
      return newState;
    }
  }
}
