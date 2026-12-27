import ItemInCart from '../../components/ItemInCart/ItemInCart';
import styles from './Cart.module.css';

export default function Cart() {
  const products = [
    {
      product: {
        id: 1,
        title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
        price: 109.95,
        image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
      },
      quantity: 1,
    },
  ];

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Cart</h2>
      <div>
        <ul className={styles.list}>
          {products.map((item) => (
            <li key={item.product.id}>
              <ItemInCart item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
