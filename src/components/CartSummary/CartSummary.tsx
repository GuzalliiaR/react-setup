import { Link } from 'react-router';
import { selectCartTotalCount, selectCartTotalPrice } from '../../store/cartSlice';
import { useAppSelector } from '../../store/hooks';
import styles from './CartSummary.module.css';

export default function CartSummary() {
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const totalCount = useAppSelector(selectCartTotalCount);
  return (
    <Link to="/cart" className={styles['summary-content']}>
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        width="28"
        height="28"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-label={`${totalCount} items in the cart, with a total value of $${totalPrice}`}
      >
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 7H6" />
      </svg>
      <span className={styles.badge}>
        {totalCount} / {totalPrice.toFixed(2)} $
      </span>
    </Link>
  );
}
