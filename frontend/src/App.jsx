import { useEffect, useState } from 'react';

const API = '/api/products';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      setProducts(await response.json());
    } catch (err) {
      setError(`${err.message}. Check that the backend and database are healthy.`);
    } finally {
      setLoading(false);
    }
  }

  async function addProduct(event) {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, price: Number(price), stock: Number(stock) })
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `API returned ${response.status}`);
      }
      setName('');
      setPrice('');
      setStock('');
      await loadProducts();
    } catch (err) {
      setError(`Could not save product: ${err.message}`);
    }
  }

  useEffect(() => { loadProducts(); }, []);

  return (
    <main className="shell">
      <header className="header">
        <div>
          <p className="eyebrow">DOCKER COMPOSE PRACTICE</p>
          <h1>E-commerce inventory</h1>
          <p className="sub">React · Nginx · Spring Boot · MySQL · Redis</p>
        </div>
        <button className="refresh" onClick={loadProducts}>Refresh</button>
      </header>

      <section className="panel">
        <h2>Add a product</h2>
        <form onSubmit={addProduct} className="form">
          <label>Product name
            <input value={name} onChange={e => setName(e.target.value)} required maxLength="255" placeholder="Wireless keyboard" />
          </label>
          <label>Price
            <input type="number" min="0" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required placeholder="1499.00" />
          </label>
          <label>Stock
            <input type="number" min="0" step="1" value={stock} onChange={e => setStock(e.target.value)} required placeholder="20" />
          </label>
          <button className="primary" type="submit">Save product</button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Products</h2>
          <span className="count">{products.length} items</span>
        </div>
        {error && <p className="error">{error}</p>}
        {loading ? <p className="muted">Loading products…</p> :
          products.length === 0 ? <p className="muted">No products yet. Add your first one above.</p> :
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Product</th><th>Price</th><th>Stock</th></tr></thead>
              <tbody>{products.map(p => (
                <tr key={p.id}>
                  <td>#{p.id}</td><td>{p.name}</td>
                  <td>₹{Number(p.price).toFixed(2)}</td><td>{p.stock}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        }
      </section>
      <footer>Requests enter through Nginx and reach the Spring Boot API over a private Docker network.</footer>
    </main>
  );
}
