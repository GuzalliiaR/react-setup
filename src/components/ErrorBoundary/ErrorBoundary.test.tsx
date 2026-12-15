import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorBoundary from './ErrorBoundary.tsx';
import { ErrorTrigger } from '../Button/ErrorTrigger.tsx';

function setupErrorBoundaryTests() {
  const user = userEvent.setup();
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  render(
    <ErrorBoundary>
      <div>Child content</div>
      <ErrorTrigger />
    </ErrorBoundary>,
  );

  const errorTriggerBtn = screen.getByRole('button', { name: /Test ErrorBoundary/iu });

  return {
    user,
    consoleErrorSpy,
    errorTriggerBtn,
  };
}

describe('ErrorBoundary and ErrorTrigger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ErrorBoundary отображает вложенный контент и кнопку ErrorTrigger, когда ошибки нет, а интерфейс ошибки из ErrorBoundary не отображается', () => {
    const { errorTriggerBtn } = setupErrorBoundaryTests();

    expect(screen.getByText('Child content')).toBeInTheDocument();
    expect(errorTriggerBtn).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('ErrorBoundary перехватывает ошибку при клике на кнопку ErrorTrigger, дочерний компонент заменяется на fallback-интерфейс и логирует в console.error', async () => {
    const { user, consoleErrorSpy, errorTriggerBtn } = setupErrorBoundaryTests();

    await user.click(errorTriggerBtn);

    expect(screen.queryByText('Child content')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: /Try again/iu })).toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error in component',
      expect.objectContaining({ message: 'Button "Test ErrorBoundary" is pressed' }),
    );
  });

  it('при нажатии кнопки Try again в ErrorBoundary, восстановление исходного дочернего компонента', async () => {
    const { user, errorTriggerBtn } = setupErrorBoundaryTests();

    await user.click(errorTriggerBtn);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    const tryAgainBtn = screen.getByRole('button', { name: /Try again/iu });
    await user.click(tryAgainBtn);

    expect(screen.getByText('Child content')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
