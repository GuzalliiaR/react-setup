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
    <section>
      <h2>Cart</h2>
      <div>
        <ul>
          {products.map((item) => (
            <li key={item.product.id}>
              <article>
                <img src={item.product.image} alt="" />
                <h3>{item.product.title}</h3>
                <div className="change-quantity">
                  <button type="button" aria-label="decrease">
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button type="button" aria-label="increase">
                    +
                  </button>
                </div>
                <output>{item.product.price * item.quantity} $</output>
                <button type="button" aria-label="remove item">
                  ✕
                </button>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
