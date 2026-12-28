import type { Product } from '../types/product';

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch('https://fakestoreapi.com/products', { signal });

  if (response.status === 404) {
    throw new Response('No products found.', { status: 404 });
  }

  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status}`);
  }

  const products: Product[] = await response.json();
  return products;
}
