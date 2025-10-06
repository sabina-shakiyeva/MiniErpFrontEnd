import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { styles, Toolbar, TextInput, Select, PrimaryButton, Pagination, PageShell } from "../components/ui";
import { useCart } from "../shop/cart.jsx";               
import { Link, useNavigate } from "react-router-dom";   

export default function ClientProducts() {
  const [params, setParams] = useState({ page: 1, size: 12, search: "", ordering: "-id" });
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== undefined))).toString();
  const { data, isLoading, error } = useQuery({ queryKey: ["shop_products", qs], queryFn: () => api.get(`/api/products?${qs}`).then(r => r.data) });
  const { dispatch } = useCart();
  const nav = useNavigate();                             

  const addAndGo = (p) => {
    dispatch({ type: "ADD", product: p, qty: 1 });
    nav("/shop/cart");                                    
  };

  return (
    <PageShell title="Products">
    
      {isLoading ? <div>Loading...</div> : error ? <div style={{ color: "#e11d48" }}>Failed to load.</div> : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 16 }}>
            {data.results.map(p => (
              <div key={p.id} style={{ ...styles.card, display: "flex", flexDirection: "column", gap: 8 }}>
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt=""
                    style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, border: "1px solid #e2e8f0" }}
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                ) : (
                  <div style={{ height: 120, background: "#f1f5f9", borderRadius: 8, display: "grid", placeItems: "center", color: "#94a3b8", fontSize: 12 }}>No image</div>
                )}
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div style={{ color: "#64748b", fontSize: 13 }}>{p.sku}</div>

                <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div><b>{Number(p.price).toFixed(2)}</b> • stock: {p.qty_in_stock}</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Link to={`/shop/p/${p.slug || p.id}`} style={{ ...styles.button, textDecoration: "none" }}>Details</Link>
                    <PrimaryButton onClick={() => addAndGo(p)}>Add</PrimaryButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={data.page} size={data.size} total={data.count} onPageChange={(page) => setParams(p => ({ ...p, page }))} />
        </>
      )}
    </PageShell>
  );
}


