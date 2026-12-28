import {
  decreaseProductInCart,
  increaseProductInCart,
  removeProductInCart,
} from '../../store/cartSlice';
import { useAppDispatch } from '../../store/hooks';
import type { CartItem } from '../../types/product';
import styles from './ItemInCart.module.css';

export default function ItemInCart({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();

  return (
    <article className={styles.card}>
      <div className={styles['image-wrapper']}>
        <img className={styles.image} src={item.product.image} alt="" />
      </div>
      <h3 className={styles.title}>{item.product.title}</h3>
      <div className={styles['quantity-controls']}>
        <button
          type="button"
          className={styles['quantity-button']}
          aria-label="decrease"
          onClick={() => dispatch(decreaseProductInCart(item.product.id))}
          disabled={item.quantity <= 1}
        >
          -
        </button>
        <span className={styles.quantity}>{item.quantity}</span>
        <button
          type="button"
          className={styles['quantity-button']}
          aria-label="increase"
          onClick={() => dispatch(increaseProductInCart(item.product.id))}
        >
          +
        </button>
      </div>
      <output className={styles.subtotal}>
        {(item.product.price * item.quantity).toFixed(2)} $
      </output>
      <button
        type="button"
        className={styles['remove-button']}
        aria-label="remove item"
        onClick={() => dispatch(removeProductInCart(item.product.id))}
      >
        ✕
      </button>
    </article>
  );
}
