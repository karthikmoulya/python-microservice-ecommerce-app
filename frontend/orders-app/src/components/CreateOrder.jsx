import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000";

export default function CreateOrder({ onOrderCreated }) {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const token = localStorage.getItem("token");
    const res = await axios.get(`${API}/api/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setProducts(res.data.products);
  }

  function addItem() {
    setItems([...items, { product_id: "", quantity: 1 }]);
  }

  function updateItem(index, field, value) {
    const updated = [...items];
    updated[index][field] = field === "quantity" ? parseInt(value) : value;
    setItems(updated);
  }

  function removeItem(index) {
    setItems(items.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    try {
      setError("");
      const token = localStorage.getItem("token");
      await axios.post(
        `${API}/api/orders`,
        { items },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess("Order placed successfully!");
      setItems([{ product_id: "", quantity: 1 }]);
      onOrderCreated();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to place order");
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 mb-6">
      <h2 className="text-xl font-bold text-indigo-600 mb-4">Place Order</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {success && <p className="text-green-500 mb-2">{success}</p>}

      {items.map((item, index) => (
        <div key={index} className="flex gap-2 mb-3">
          <select
            value={item.product_id}
            onChange={(e) => updateItem(index, "product_id", e.target.value)}
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Select product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} - £{p.price} (stock: {p.stock})
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) => updateItem(index, "quantity", e.target.value)}
            className="w-20 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          {items.length > 1 && (
            <button
              onClick={() => removeItem(index)}
              className="text-red-500 hover:text-red-700 px-2"
            >
              ✕
            </button>
          )}
        </div>
      ))}

      <div className="flex gap-2 mt-4">
        <button
          onClick={addItem}
          className="flex-1 border border-indigo-600 text-indigo-600 py-2 rounded-lg hover:bg-indigo-50"
        >
          + Add Item
        </button>
        <button
          onClick={handleSubmit}
          className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
        >
          Place Order
        </button>
      </div>
    </div>
  );
}
