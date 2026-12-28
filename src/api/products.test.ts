import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../types/product';
import { getProducts } from './products';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
    price: 109.95,
    description:
      'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
  },
];

describe('getProducts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed products and forwards AbortSignal', async () => {
    const controller = new AbortController();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockProducts), { status: 200 }));

    const result = await getProducts(controller.signal);

    expect(result).toEqual(mockProducts);
    expect(fetchSpy).toHaveBeenCalledWith('https://fakestoreapi.com/products', {
      signal: controller.signal,
    });
  });

  it('throws Response with status 404 when endpoint returns 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    try {
      await getProducts();
      expect.unreachable('Expected getProducts to throw a 404 Response');
    } catch (error) {
      expect(error).toBeInstanceOf(Response);
      if (error instanceof Response) {
        expect(error.status).toBe(404);
      }
    }
  });

  it('throws Error with HTTP status on other non-ok responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));

    await expect(getProducts()).rejects.toThrow('Error HTTP: 500');
  });
});
