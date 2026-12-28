import { expect, test } from '@playwright/test';

const mockProducts = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'Your perfect pack for everyday use.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg',
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: 'Mens Casual T-Shirt',
    price: 22.3,
    description: 'Slim-fitting style.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg',
    rating: { rate: 4.1, count: 259 },
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockProducts),
    });
  });

  await page.goto('/');
});

test('adds products to cart and updates cart summary', async ({ page }) => {
  const firstCard = page.getByRole('article').filter({ hasText: 'Fjallraven Backpack' });
  const secondCard = page.getByRole('article').filter({ hasText: 'Mens Casual T-Shirt' });
  const cartSummary = page.getByRole('link', { name: /items in the cart/iu });

  await expect(cartSummary).toContainText('0 / 0.00 $');

  await firstCard.getByRole('button', { name: 'add to cart' }).click();
  await expect(firstCard.getByText('Quantity in cart: 1')).toBeVisible();
  await expect(cartSummary).toContainText('1 / 109.95 $');

  await secondCard.getByRole('button', { name: 'add to cart' }).click();
  await expect(secondCard.getByText('Quantity in cart: 1')).toBeVisible();
  await expect(cartSummary).toContainText('2 / 132.25 $');
});

test('navigates via CartSummary, updates quantity, removes item, and clears cart', async ({
  page,
}) => {
  const firstCard = page.getByRole('article').filter({ hasText: 'Fjallraven Backpack' });
  const secondCard = page.getByRole('article').filter({ hasText: 'Mens Casual T-Shirt' });

  await firstCard.getByRole('button', { name: 'add to cart' }).click();
  await secondCard.getByRole('button', { name: 'add to cart' }).click();

  await page.getByRole('link', { name: /items in the cart/iu }).click();
  await expect(page).toHaveURL(/\/cart$/u);
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();

  const firstCartItem = page.getByRole('article').filter({ hasText: 'Fjallraven Backpack' });
  await firstCartItem.getByRole('button', { name: 'increase' }).click();
  await expect(firstCartItem.getByText('219.90 $')).toBeVisible();
  await expect(page.getByText('Total price:')).toContainText('242.20 $');

  await firstCartItem.getByRole('button', { name: 'decrease' }).click();
  await expect(firstCartItem.getByText('109.95 $')).toBeVisible();
  await expect(page.getByText('Total price:')).toContainText('132.25 $');

  await firstCartItem.getByRole('button', { name: 'remove item' }).click();
  await expect(firstCartItem).toBeHidden();
  await expect(page.getByText('Total price:')).toContainText('22.30 $');

  await page.getByRole('button', { name: 'clear cart' }).click();
  await expect(page.getByRole('heading', { name: 'The cart is empty' })).toBeVisible();
});

test('persists cart items and CartSummary after page reload', async ({ page }) => {
  const firstCard = page.getByRole('article').filter({ hasText: 'Fjallraven Backpack' });
  await firstCard.getByRole('button', { name: 'add to cart' }).click();

  const cartSummary = page.getByRole('link', { name: /items in the cart/iu });
  await expect(cartSummary).toContainText('1 / 109.95 $');

  await page.reload();

  await expect(cartSummary).toContainText('1 / 109.95 $');
  await expect(
    page
      .getByRole('article')
      .filter({ hasText: 'Fjallraven Backpack' })
      .getByText('Quantity in cart: 1'),
  ).toBeVisible();
});

test('persists cart across navigation and reload on /cart', async ({ page }) => {
  const firstCard = page.getByRole('article').filter({ hasText: 'Fjallraven Backpack' });
  const cartSummary = page.getByRole('link', { name: /items in the cart/iu });

  await firstCard.getByRole('button', { name: 'add to cart' }).click();
  await cartSummary.click();
  await page.reload();

  await expect(page).toHaveURL(/\/cart$/u);
  await expect(firstCard).toBeVisible();
  await expect(cartSummary).toContainText('1 / 109.95 $');

  await page
    .getByRole('link', { name: /catalog/iu })
    .first()
    .click();
  await expect(page).toHaveURL(/\/catalog$/u);
  await expect(firstCard.getByText('Quantity in cart: 1')).toBeVisible();
});

test('toggles theme and persists it across reload', async ({ page }) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});
