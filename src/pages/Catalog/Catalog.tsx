import ProductCard from '../../components/ProductCard/ProductCard';
import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/productsSlice';

export default function Catalog() {
  const products = useAppSelector(selectProducts);

  return (
    <section>
      <h2>Catalog</h2>
      <ul>
        {products.map((item) => (
          <li key={item.id}>
            <ProductCard product={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
