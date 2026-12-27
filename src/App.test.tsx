import { render, screen } from '@testing-library/react';
import { App } from './App';
import { Provider } from 'react-redux';
import { setupStore } from './store/store';

describe('App', () => {
  it('renders the starting heading', async () => {
    render(
      <Provider store={setupStore()}>
        <App />
      </Provider>,
    );
    expect(await screen.findByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
