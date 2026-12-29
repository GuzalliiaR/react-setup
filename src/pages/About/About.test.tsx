import { render, screen } from '@testing-library/react';
import { About } from './About';

describe('About', () => {
  it('отображает информацию об авторе и учебной программе с внешними ссылками', () => {
    render(<About />);

    expect(
      screen.getByRole('heading', { name: /information about the author/iu }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /information about the training program/iu }),
    ).toBeInTheDocument();

    const githubLink = screen.getByRole('link', { name: 'GitHub' });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/GuzalliiaR');
    expect(githubLink).toHaveAttribute('target', '_blank');

    const courseLink = screen.getByRole('link', { name: 'React Course' });
    expect(courseLink).toHaveAttribute('href', 'https://rs.school/ru/courses/reactjs');
    expect(courseLink).toHaveAttribute('target', '_blank');
  });
});
