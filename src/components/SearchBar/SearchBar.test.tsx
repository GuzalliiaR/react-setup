import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar.tsx';

function setupSearchBarTests() {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  const onClear = vi.fn();

  render(<SearchBar onSubmit={onSubmit} onClear={onClear} />);

  const searchInput = screen.getByLabelText(/Input query/iu);
  const searchButton = screen.getByRole('button', { name: /Search/iu });
  const unitSelect = screen.getByLabelText(/Units/iu);

  return {
    user,
    onSubmit,
    onClear,
    searchInput,
    searchButton,
    unitSelect,
  };
}

describe('SearchBar', () => {
  it('при отправке пустой формы или строки пробелов, под input отображается ошибка валидации, вызывается функция onClear, а onSubmit - нет', async () => {
    const { user, onSubmit, onClear, searchInput, searchButton } = setupSearchBarTests();

    await user.click(searchButton);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the location name');

    await user.type(searchInput, '     ');
    await user.click(searchButton);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onClear).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the location name');
  });

  it('после отправки невалидной формы, отправка корректного запроса сбрасывает состояние ошибки и выполняет запрос onSubmit с обрезанным query', async () => {
    const { user, onSubmit, searchInput, searchButton } = setupSearchBarTests();

    await user.click(searchButton);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(searchInput, '    Moscow       ');
    await user.click(searchButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ query: 'Moscow', unit: 'metric' });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('в SelectUnits можно переключить единицы измерения на imperial, а SearchBar передает их при отправке формы', async () => {
    const { user, onSubmit, searchInput, searchButton, unitSelect } = setupSearchBarTests();

    await user.selectOptions(unitSelect, 'imperial');
    await user.type(searchInput, 'New York');
    await user.click(searchButton);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ query: 'New York', unit: 'imperial' });
  });
});
