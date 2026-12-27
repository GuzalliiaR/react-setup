import { addProductInCart, selectItemQuantityById } from '../../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import type { Product } from '../../types/product';

export default function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const quantityInCart = useAppSelector((state) => selectItemQuantityById(state, product.id));

  return (
    <article>
      <img src={product.image} alt="" />
      {product.title}
      {product.price} $<p>Quantity in cart: {quantityInCart}</p>
      <button
        type="button"
        aria-label="add to cart"
        onClick={() => dispatch(addProductInCart(product))}
      >
        Add to cart
      </button>
    </article>
  );
}
