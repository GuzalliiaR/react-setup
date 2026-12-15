import type { SavedLocation, SearchInput, Units } from '../types/weather.ts';
import type {
  GeocodingLocation,
  ResponseGeocoding,
  ResponseForecast,
  WeatherResult,
} from '../types/api.ts';

async function fetchLocation(query: string, signal?: AbortSignal): Promise<GeocodingLocation> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=1&language=en&format=json`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Geocoding error: ${response.status}`);
  }

  const data: ResponseGeocoding = await response.json();
  const location = data.results?.[0];

  if (!location) {
    throw new Error('City not found');
  }

  return location;
}

async function fetchForecast(
  unit: Units,
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
) {
  const temperatureUnit = unit === 'metric' ? 'celsius' : 'fahrenheit';
  const windSpeedUnit = unit === 'metric' ? 'ms' : 'mph';

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=${temperatureUnit}&wind_speed_unit=${windSpeedUnit}&timezone=auto`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Forecast error: ${response.status}`);
  }

  const data: ResponseForecast = await response.json();

  return data;
}

export async function fetchWeather(
  searchInput: SearchInput,
  signal?: AbortSignal,
): Promise<WeatherResult> {
  const { query, unit } = searchInput;

  const location = await fetchLocation(query, signal);
  const forecast = await fetchForecast(unit, location.latitude, location.longitude, signal);

  return {
    id: String(location.id),
    name: location.name,
    country: location.country,
    latitude: location.latitude,
    longitude: location.longitude,
    time: forecast.current.time,
    weatherCode: forecast.current.weather_code,
    weatherParameters: [
      {
        id: 'temperature',
        label: 'Temperature',
        value: Math.round(forecast.current.temperature_2m),
        unit: forecast.current_units.temperature_2m,
      },
      {
        id: 'humidity',
        label: 'Relative humidity',
        value: forecast.current.relative_humidity_2m,
        unit: forecast.current_units.relative_humidity_2m,
      },
      {
        id: 'wind speed',
        label: 'Wind speed',
        value: forecast.current.wind_speed_10m,
        unit: forecast.current_units.wind_speed_10m,
      },
    ],
    units: unit,
    fetchedAt: Date.now(),
  };
}

export async function refetchWeather(
  savedLocation: SavedLocation,
  signal?: AbortSignal,
): Promise<SavedLocation> {
  const { latitude, longitude, units } = savedLocation;

  const forecast = await fetchForecast(units, latitude, longitude, signal);

  return {
    ...savedLocation,
    status: 'success',
    error: undefined,
    weather: {
      tempC: Math.round(forecast.current.temperature_2m),
      code: forecast.current.weather_code,
      fetchedAt: Date.now(),
    },
  };
}
