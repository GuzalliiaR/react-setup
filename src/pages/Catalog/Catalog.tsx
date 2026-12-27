import ProductCard from '../../components/ProductCard/ProductCard';
import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/productsSlice';
import styles from './Catalog.module.css';

export default function Catalog() {
  const products = useAppSelector(selectProducts);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Catalog</h2>
      <ul className={styles.grid}>
        {products.map((item) => (
          <li key={item.id} className={styles.item}>
            <ProductCard product={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
