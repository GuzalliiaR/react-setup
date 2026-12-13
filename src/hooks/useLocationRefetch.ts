import { useEffect, type Dispatch } from 'react';
import { refetchWeather } from '../api/fetchWeather.ts';
import type { SavedLocation, ActionLocation } from '../types/weather.ts';

export function useLocationRefetch(
  savedLocation: SavedLocation,
  dispatch: Dispatch<ActionLocation>,
): void {
  useEffect(() => {
    if (savedLocation.status !== 'loading') return;

    const controller = new AbortController();
    async function loadWeather() {
      try {
        const weatherData = await refetchWeather(savedLocation, controller.signal);
        dispatch({ type: 'refetch_success', newLocation: weatherData });
      } catch (error) {
        if (controller.signal.aborted) return;

        const newErrorMessage = error instanceof Error ? error.message : 'Failed to refresh';
        dispatch({
          type: 'refetch_error',
          id: savedLocation.id,
          units: savedLocation.units,
          error: newErrorMessage,
        });
      }
    }

    loadWeather();

    return () => controller.abort();
  }, [savedLocation, dispatch]);
}
