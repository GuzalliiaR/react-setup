export default function Catalog() {
  const products = [
    {
      id: 1,
      title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
      price: 109.95,
      description:
        'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday',
      category: "men's clothing",
      image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
    },
  ];
  return (
    <section>
      <h2>Catalog</h2>
      <ul>
        {products.map((item) => (
          <li key={item.id}>
            <img src={item.image} alt="" />
            {item.title}
            {item.price} $
          </li>
        ))}
      </ul>
    </section>
  );
}
