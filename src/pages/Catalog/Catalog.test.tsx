import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { setupStore, type RootState } from '../../store/store';
import type { Product } from '../../types/product';
import Catalog from './Catalog';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 50,
    description: 'Bag description',
    category: 'bags',
    image: 'https://example.com',
  },
  {
    id: 2,
    title: 'Ceramic Mug',
    price: 15,
    description: 'Mug description',
    category: 'kitchen',
    image: 'https://example.com',
  },
];

function renderCatalog(preloadedState?: Partial<RootState>) {
  const testStore = setupStore(preloadedState);

  render(
    <Provider store={testStore}>
      <Catalog />
    </Provider>,
  );

  return { testStore };
}

describe('Catalog', () => {
  it('renders heading and empty list when products slice is empty', () => {
    renderCatalog();

    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('renders product cards from store and updates only the clicked card quantity', async () => {
    const user = userEvent.setup();
    renderCatalog({ products: { items: mockProducts } });

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);

    const [firstItem, secondItem] = items;
    if (!firstItem || !secondItem) {
      throw new Error('Expected two catalog items');
    }

    await user.click(within(firstItem).getByRole('button', { name: 'add to cart' }));

    expect(within(firstItem).getByText('Quantity in cart: 1')).toBeInTheDocument();
    expect(within(secondItem).getByText('Quantity in cart: 0')).toBeInTheDocument();
  });
});
