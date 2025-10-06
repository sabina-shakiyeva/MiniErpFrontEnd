
import React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageShell, PrimaryButton, styles } from "../components/ui";
import { useCart } from "../shop/cart";

async function createOrder(payload) {
  
  const { data } = await api.post("/api/orders", payload);
  return data;
}

export default function CheckOutPage() {
  const nav = useNavigate();
  const { state, dispatch, subtotal } = useCart();

  const mut = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      dispatch({ type: "CLEAR" });
    
      nav("/shop/orders?ok=" + order.id, { replace: true });
    },
    onError: (e) => {
      alert(e?.response?.data?.detail || "Checkout failed");
    },
  });

  const handlePlace = () => {
   
    if (!localStorage.getItem("token")) {
      nav("/auth/login?next=/shop/checkout", { replace: true });
      return;
    }
    if (state.items.length === 0) {
      alert("Cart boşdur.");
      return;
    }
    const items = state.items.map(i => ({ product_id: i.product.id, qty: i.qty }));
   
    mut.mutate({ items });
  };

  return (
    <PageShell title="Checkout">
      <div style={{ display: "grid", gap: 12 }}>
    
        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Product</th>
                <th style={styles.th}>Qty</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Line</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map(i => (
                <tr key={i.product.id}>
                  <td style={styles.td}>{i.product.name}</td>
                  <td style={styles.td}>{i.qty}</td>
                  <td style={styles.td}>{Number(i.product.price).toFixed(2)}</td>
                  <td style={styles.td}>{(Number(i.product.price) * i.qty).toFixed(2)}</td>
                </tr>
              ))}
              <tr>
                <td style={styles.td} colSpan={3}><b>Subtotal</b></td>
                <td style={styles.td}><b>{subtotal.toFixed(2)}</b></td>
              </tr>
            </tbody>
          </table>
        </div>

        <PrimaryButton
          onClick={handlePlace}
          style={{ width: 200, opacity: mut.isPending ? 0.7 : 1, pointerEvents: mut.isPending ? "none" : "auto" }}
        >
          {mut.isPending ? "Placing..." : "Place Order"}
        </PrimaryButton>
      </div>
    </PageShell>
  );
}







