import { Link } from 'react-router';
import ItemInCart from '../../components/ItemInCart/ItemInCart';
import { clearCart, selectCartItems, selectCartTotalPrice } from '../../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import styles from './Cart.module.css';

export default function Cart() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectCartItems);
  const totalPrice = useAppSelector(selectCartTotalPrice);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Cart</h2>
      {products.length === 0 ? (
        <div className={styles['empty-card']}>
          <div>
            <h3 className={styles['empty-title']}>The cart is empty</h3>
            <p className={styles['empty-description']}>
              Now is the perfect time to pick something out in our store
            </p>
          </div>
          <Link to="/" className="link">
            Go to “Catalog”
          </Link>
        </div>
      ) : (
        <>
          <div>
            <ul className={styles.list}>
              {products.map((item) => (
                <li key={item.product.id}>
                  <ItemInCart item={item} />
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.summary}>
            <p className={styles['total-label']}>
              Total price:
              <strong className={styles['total-value']}>{totalPrice.toFixed(2)} $</strong>
            </p>
            <button
              type="button"
              className={styles['clear-button']}
              aria-label="clear cart"
              onClick={() => dispatch(clearCart())}
            >
              Clear cart
            </button>
          </div>
        </>
      )}
    </section>
  );
}
