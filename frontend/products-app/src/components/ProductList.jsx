import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000";

export default function ProductList() {
  const [products, setProducts] = useState([]);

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

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-indigo-600 mb-6">Products</h2>
      <div className="grid grid-cols-3 gap-4">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-2xl shadow p-4">
            <h3 className="font-bold text-gray-800">{product.name}</h3>
            <p className="text-gray-500 text-sm mb-2">{product.description}</p>
            <p className="text-indigo-600 font-bold">£{product.price}</p>
            <p className="text-sm text-gray-500">Stock: {product.stock}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
