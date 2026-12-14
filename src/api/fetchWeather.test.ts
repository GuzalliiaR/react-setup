import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchWeather, refetchWeather } from './fetchWeather.ts';
import type { ResponseForecast, ResponseGeocoding } from '../types/api.ts';
import type { SavedLocation } from '../types/weather.ts';

const mockGeocodingResponse: ResponseGeocoding = {
  results: [
    {
      id: 524901,
      name: 'Moscow',
      country: 'Russia',
      latitude: 55.75204,
      longitude: 37.61781,
    },
  ],
};

const mockForecastResponse: ResponseForecast = {
  current_units: {
    temperature_2m: '°C',
    relative_humidity_2m: '%',
    wind_speed_10m: 'm/s',
  },
  current: {
    time: '2026-12-14T16:30',
    temperature_2m: -4.4,
    relative_humidity_2m: 92,
    wind_speed_10m: 2.48,
    weather_code: 71,
  },
};

const mockForecastResponseF: ResponseForecast = {
  current_units: {
    temperature_2m: '°F',
    relative_humidity_2m: '%',
    wind_speed_10m: 'mp/h',
  },
  current: {
    time: '2026-12-14T16:30',
    temperature_2m: 24,
    relative_humidity_2m: 92,
    wind_speed_10m: 5.6,
    weather_code: 71,
  },
};

const mockSavedLocation: SavedLocation = {
  id: '524901',
  name: 'Moscow',
  latitude: 55.75204,
  longitude: 37.61781,
  units: 'metric',
  status: 'idle',
  weather: { tempC: -10, code: 1, fetchedAt: 1000000 },
};

function createMockResponse(
  data: ResponseGeocoding | ResponseForecast | null,
  ok = true,
  status = 200,
): Response {
  return {
    ok,
    status,
    json: vi.fn().mockReturnValue(data),
  } as unknown as Response;
}

describe('weatherApi (fetchWeather, refetchWeather)', () => {
  const fixedTimestamp = 1797255720582;

  beforeEach(() => {
    vi.spyOn(Date, 'now').mockReturnValue(fixedTimestamp);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchWeather', () => {
    it('успешно запрашивает геокодинг и прогноз, формирует точные URL и собирает WeatherResult', async () => {
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(mockGeocodingResponse))
        .mockResolvedValueOnce(createMockResponse(mockForecastResponse));

      const resultWeather = await fetchWeather({ query: '  Moscow  ', unit: 'metric' });

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(fetchSpy).toHaveBeenNthCalledWith(
        1,
        'https://geocoding-api.open-meteo.com/v1/search?name=Moscow&count=1&language=en&format=json',
        { signal: undefined },
      );
      expect(fetchSpy).toHaveBeenNthCalledWith(
        2,
        'https://api.open-meteo.com/v1/forecast?latitude=55.75204&longitude=37.61781&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=celsius&wind_speed_unit=ms&timezone=auto',
        { signal: undefined },
      );
      expect(resultWeather).toEqual({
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
          { id: 'wind speed', label: 'Wind speed', value: 2.48, unit: 'm/s' },
        ],
        units: 'metric',
        fetchedAt: fixedTimestamp,
      });
    });

    it('при выборе unit: "imperial" в запросе погоды передает "fahrenheit" и "mph"', async () => {
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(mockGeocodingResponse))
        .mockResolvedValueOnce(createMockResponse(mockForecastResponseF));

      const resultWeather = await fetchWeather({ query: 'Moscow  ', unit: 'imperial' });

      expect(fetchSpy).toHaveBeenNthCalledWith(
        2,
        `https://api.open-meteo.com/v1/forecast?latitude=55.75204&longitude=37.61781&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`,
        { signal: undefined },
      );
      expect(resultWeather).toEqual({
        id: '524901',
        name: 'Moscow',
        country: 'Russia',
        latitude: 55.75204,
        longitude: 37.61781,
        time: '2026-12-14T16:30',
        weatherCode: 71,
        weatherParameters: [
          { id: 'temperature', label: 'Temperature', value: 24, unit: '°F' },
          { id: 'humidity', label: 'Relative humidity', value: 92, unit: '%' },
          { id: 'wind speed', label: 'Wind speed', value: 5.6, unit: 'mp/h' },
        ],
        units: 'imperial',
        fetchedAt: fixedTimestamp,
      });
    });

    it('передача AbortSignal в оба сетевых запроса', async () => {
      const controller = new AbortController();
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(mockGeocodingResponse))
        .mockResolvedValueOnce(createMockResponse(mockForecastResponse));

      await fetchWeather({ query: 'Moscow', unit: 'metric' }, controller.signal);

      expect(fetchSpy).toHaveBeenNthCalledWith(1, expect.any(String), {
        signal: controller.signal,
      });
      expect(fetchSpy).toHaveBeenNthCalledWith(2, expect.any(String), {
        signal: controller.signal,
      });
    });

    it('выбрасывает ошибку HTTP при падении ответа в fetchLocation', async () => {
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(null, false, 500));
      const promise = fetchWeather({ query: 'Moscow', unit: 'metric' });

      await expect(promise).rejects.toThrow('Geocoding error: 500');
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it('выбрасывает ошибку "City not found" если в ответе fetchLocation отсутствует поле results', async () => {
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse({ results: [] }));
      const promise = fetchWeather({ query: 'koklcrew', unit: 'metric' });

      await expect(promise).rejects.toThrow('City not found');
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it('выбрасывает ошибку HTTP при падении ответа в fetchForecast', async () => {
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(mockGeocodingResponse))
        .mockResolvedValueOnce(createMockResponse(null, false, 500));
      const promise = fetchWeather({ query: 'Moscow', unit: 'metric' });

      await expect(promise).rejects.toThrow('Forecast error: 500');
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('refetchWeather', () => {
    it('успешно обновляет weather для локации, ставит status: success, очищает error и пробрасывает signal', async () => {
      const controller = new AbortController();
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(mockForecastResponse));

      const updatedWeather = await refetchWeather(mockSavedLocation, controller.signal);

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(fetchSpy).toHaveBeenCalledWith(
        'https://api.open-meteo.com/v1/forecast?latitude=55.75204&longitude=37.61781&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=celsius&wind_speed_unit=ms&timezone=auto',
        { signal: controller.signal },
      );

      expect(updatedWeather).toEqual({
        ...mockSavedLocation,
        status: 'success',
        error: undefined,
        weather: {
          tempC: -4,
          code: 71,
          fetchedAt: fixedTimestamp,
        },
      });
    });

    it('выбрасывает ошибку HTTP при падении ответа в fetchForecast', async () => {
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(createMockResponse(null, false, 503));
      const promise = refetchWeather(mockSavedLocation);

      await expect(promise).rejects.toThrow('Forecast error: 503');
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });
  });
});
