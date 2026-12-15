import { describe, it, vi, expect, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App.tsx';
import type { ResponseForecast, ResponseGeocoding } from './types/api.ts';
import type { SavedLocation } from './types/weather.ts';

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

const mockSavedLocation: SavedLocation = {
  id: '524901',
  name: 'Moscow',
  latitude: 55.75204,
  longitude: 37.61781,
  units: 'metric',
  status: 'idle',
  weather: { tempC: -10, code: 1, fetchedAt: 1797255720582 },
};

function createMockResponse(
  data: ResponseGeocoding | ResponseForecast | null,
  ok = true,
  status = 200,
): Response {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ищет по названию города информацию о погоде и отображает результат поиска', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createMockResponse(mockGeocodingResponse))
      .mockResolvedValueOnce(createMockResponse(mockForecastResponse));

    render(<App />);

    const searchInput = screen.getByLabelText(/Input query/iu);
    const searchButton = screen.getByRole('button', { name: /Search/iu });

    await user.type(searchInput, 'Moscow');
    await user.click(searchButton);

    expect(await screen.findByRole('heading', { name: /Moscow/iu })).toBeInTheDocument();
    expect(screen.getByText('-4')).toBeInTheDocument();
  });

  it('если город не найден отображает сообщение "City not found"', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createMockResponse({ results: [] }));

    render(<App />);

    const searchInput = screen.getByLabelText(/Input query/iu);
    const searchButton = screen.getByRole('button', { name: /Search/iu });

    await user.type(searchInput, 'Rejrjlkvdl');
    await user.click(searchButton);

    expect(await screen.findByText(/City not found/iu)).toBeInTheDocument();
  });

  it('сохраняет найденную локацию в SavedLocations и в localStorage', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createMockResponse(mockGeocodingResponse))
      .mockResolvedValueOnce(createMockResponse(mockForecastResponse));

    render(<App />);

    const searchInput = screen.getByLabelText(/Input query/iu);
    const searchButton = screen.getByRole('button', { name: /Search/iu });

    await user.type(searchInput, 'Moscow');
    await user.click(searchButton);

    const saveButton = await screen.findByRole('button', { name: /Save location/iu });
    await user.click(saveButton);

    const savedLocations = JSON.parse(localStorage.getItem('saved_locations') || '[]');
    expect(savedLocations).toHaveLength(1);
    expect(savedLocations[0].name).toBe('Moscow');
    expect(savedLocations[0].weather.tempC).toBe(-4);

    expect(screen.getByRole('button', { name: /Remove location/iu })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Update information/iu })).toBeInTheDocument();
  });

  it('загружает список сохраненных локаций из localStorage при первом рендере страницы и удаляет карточки при клике на кнопку "Remove location"', async () => {
    const user = userEvent.setup();
    localStorage.setItem('saved_locations', JSON.stringify([mockSavedLocation]));
    render(<App />);

    expect(screen.getByText(/Moscow/iu)).toBeInTheDocument();

    const removeButton = screen.getByRole('button', { name: /Remove location/iu });
    await user.click(removeButton);

    const savedLocations = JSON.parse(localStorage.getItem('saved_locations') || '[]');
    expect(savedLocations).toEqual([]);
    expect(screen.queryByText(/Moscow/iu)).not.toBeInTheDocument();
  });

  it('обновляет информацию о погоде на сохраненной локации при клике на кнопку "Update information"', async () => {
    const user = userEvent.setup();
    localStorage.setItem('saved_locations', JSON.stringify([mockSavedLocation]));

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createMockResponse(mockForecastResponse));

    render(<App />);

    const updateButton = screen.getByRole('button', { name: /Update information/iu });
    await user.click(updateButton);

    expect(await screen.findByText(/-4/iu)).toBeInTheDocument();
    expect(screen.queryByText(/-10/iu)).not.toBeInTheDocument();
  });
});
