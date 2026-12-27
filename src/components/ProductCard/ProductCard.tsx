import { addProductInCart, selectItemQuantityById } from '../../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import type { Product } from '../../types/product';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const quantityInCart = useAppSelector((state) => selectItemQuantityById(state, product.id));

  return (
    <article className={styles.card}>
      <div className={styles['image-wrapper']}>
        <img className={styles.image} src={product.image} alt="" />
      </div>
      <div className={styles.body}>
        <p className={styles.category}>{product.category}</p>
        <h3 className={styles.title}>{product.title}</h3>
        <div className={styles.footer}>
          <p className={styles.price}>{product.price} $</p>
          <p className={styles.quantity}>Quantity in cart: {quantityInCart}</p>
          <button
            type="button"
            className={styles.button}
            aria-label="add to cart"
            onClick={() => dispatch(addProductInCart(product))}
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
