import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders);
    } catch (err) {
      console.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <p className="p-6 text-gray-500">Loading orders...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-indigo-600 mb-6">My Orders</h2>
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl shadow p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500">
                  Order #{order.id.slice(-6)}
                </span>
                <span
                  className={`text-sm px-2 py-1 rounded-full ${
                    order.status === "confirmed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <div className="text-sm text-gray-600 mb-2">
                {order.items.map((item, i) => (
                  <p key={i}>
                    Product: {item.product_id.slice(-6)} × {item.quantity}
                  </p>
                ))}
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">
                  {order.created_at}
                </span>
                <span className="font-bold text-indigo-600">
                  £{order.total_price}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
