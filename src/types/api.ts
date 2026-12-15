import type { Units } from './weather.ts';

export interface GeocodingLocation {
  id: number;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface ResponseGeocoding {
  results?: GeocodingLocation[];
}

export interface ResponseForecast {
  current_units: {
    temperature_2m: string;
    relative_humidity_2m: string;
    wind_speed_10m: string;
  };
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

export interface WeatherParameters {
  id: string;
  label: string;
  value: number;
  unit: string;
}

export interface WeatherResult {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  time: string;
  weatherCode: number;
  weatherParameters: WeatherParameters[];
  units: Units;
  fetchedAt: number;
}
