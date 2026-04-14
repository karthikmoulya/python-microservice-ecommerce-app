import { useState, useEffect, Suspense, lazy } from "react";

const Login = lazy(() => import("auth/Login"));
const Register = lazy(() => import("auth/Register"));
const ProductList = lazy(() => import("products/ProductList"));
const ProductForm = lazy(() => import("products/ProductForm"));
const OrderList = lazy(() => import("orders/OrderList"));
const CreateOrder = lazy(() => import("orders/CreateOrder"));

function Loader() {
  return (
    <div className="flex items-center justify-center h-40 text-indigo-500">
      Loading...
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [page, setPage] = useState("products");
  const [authPage, setAuthPage] = useState("login");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const onAuth = (e) => {
      setToken(e.detail.token);
      setPage("products");
    };
    window.addEventListener("auth:login", onAuth);
    return () => window.removeEventListener("auth:login", onAuth);
  }, []);

  function handleLogin(t) {
    setToken(t);
    setPage("products");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center gap-4 pt-8">
          <button
            onClick={() => setAuthPage("login")}
            className={`px-4 py-2 rounded-lg ${authPage === "login" ? "bg-indigo-600 text-white" : "text-indigo-600 border border-indigo-600"}`}
          >
            Login
          </button>
          <button
            onClick={() => setAuthPage("register")}
            className={`px-4 py-2 rounded-lg ${authPage === "register" ? "bg-indigo-600 text-white" : "text-indigo-600 border border-indigo-600"}`}
          >
            Register
          </button>
        </div>
        <Suspense fallback={<Loader />}>
          {authPage === "login" ? (
            <Login onLogin={handleLogin} />
          ) : (
            <Register onRegister={() => setAuthPage("login")} />
          )}
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600">🛒 E-Commerce</h1>
        <div className="flex gap-4">
          <button
            onClick={() => setPage("products")}
            className={`px-4 py-2 rounded-lg ${page === "products" ? "bg-indigo-600 text-white" : "text-indigo-600"}`}
          >
            Products
          </button>
          <button
            onClick={() => setPage("orders")}
            className={`px-4 py-2 rounded-lg ${page === "orders" ? "bg-indigo-600 text-white" : "text-indigo-600"}`}
          >
            Orders
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg text-red-500 hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-5xl mx-auto py-8 px-4">
        <Suspense fallback={<Loader />}>
          {page === "products" && (
            <>
              <ProductForm onProductCreated={refresh} />
              <ProductList key={refreshKey} />
            </>
          )}
          {page === "orders" && (
            <>
              <CreateOrder onOrderCreated={refresh} />
              <OrderList key={refreshKey} />
            </>
          )}
        </Suspense>
      </div>
    </div>
  );
}
