import React, { useMemo } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

//Admin
import LoginPage from "./pages/LoginPage";
import ProductsPage from "./pages/ProductsPage";
import CustomersPage from "./pages/CustomersPage";
import OrdersPage from "./pages/OrdersPage";

//Client
import ClientLogin from "./pages/ClientLogin";
import ClientRegister from "./pages/ClientRegister";
import ClientProducts from "./pages/ClientProducts";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import CheckOutPage from "./pages/CheckOutPage";
import ClientOrders from "./pages/ClientOrders";

import { CartProvider } from "./shop/cart";
import { fetchMe } from "./api/auth";


function RequireAuth({ children, to = "/auth/login" }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to={to} replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  const { data, isLoading, isError } = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  if (isLoading) return null; 
  if (isError || !data || data.role !== "admin") return <Navigate to="/shop" replace />;
  return <>{children}</>;
}

export default function App() {
  const qc = useMemo(() => new QueryClient(), []);
  return (
    <QueryClientProvider client={qc}>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Admin */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/products" element={<RequireAdmin><ProductsPage /></RequireAdmin>} />
            <Route path="/customers" element={<RequireAdmin><CustomersPage /></RequireAdmin>} />
            <Route path="/orders" element={<RequireAdmin><OrdersPage /></RequireAdmin>} />

            {/* Client */}
            <Route path="/auth/login" element={<ClientLogin />} />
            <Route path="/auth/register" element={<ClientRegister />} />
            <Route path="/shop" element={<RequireAuth to="/auth/login"><ClientProducts /></RequireAuth>} />
            <Route path="/shop/p/:idOrSlug" element={<RequireAuth to="/auth/login"><ProductDetail /></RequireAuth>} />
            <Route path="/shop/cart" element={<RequireAuth to="/auth/login"><CartPage /></RequireAuth>} />
            <Route path="/shop/checkout" element={<RequireAuth to="/auth/login"><CheckOutPage /></RequireAuth>} />
            <Route path="/shop/orders" element={<RequireAuth to="/auth/login"><ClientOrders /></RequireAuth>} />

           
            <Route path="/" element={<Navigate to="/auth/login" replace />} />
            <Route path="*" element={<div style={{ padding: 40 }}>Not found</div>} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </QueryClientProvider>
  );
}









