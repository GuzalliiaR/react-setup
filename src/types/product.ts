export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

export interface CartProduct {
  id: number;
  title: string;
  price: number;
  image: string;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}
