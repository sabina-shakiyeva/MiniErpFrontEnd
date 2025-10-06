import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageShell, PrimaryButton, SecondaryButton, styles } from "../components/ui";
import { useCart } from "../shop/cart";
import { useNavigate } from "react-router-dom";
async function fetchOne(idOrSlug) {
  const { data } = await api.get(`/api/products/${idOrSlug}`);
  return data;
}

export default function ProductDetail() {
  const { idOrSlug } = useParams();
  const { data: p, isLoading, error } = useQuery({ queryKey:["product", idOrSlug], queryFn:()=>fetchOne(idOrSlug) });
  const [qty, setQty] = useState(1);
  const { dispatch } = useCart();
   const nav = useNavigate();
     const handleAdd = () => {
    dispatch({ type: "ADD", product: p, qty });
    nav("/shop/cart"); 
  };

  if (isLoading) return <PageShell title="Product"><div>Loading...</div></PageShell>;
  if (error) return <PageShell title="Product"><div style={{color:"#e11d48"}}>Not found</div></PageShell>;

  return (
    <PageShell title={p.name}>
      <div style={{ display:"grid", gap:16 }}>
        <div style={{ color:"#64748b" }}>SKU: {p.sku}</div>
        <div style={{ fontSize:18 }}><b>{Number(p.price).toFixed(2)}</b></div>
        <div>In stock: {p.qty_in_stock}</div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <SecondaryButton onClick={()=>setQty(q=>Math.max(1,q-1))}>-</SecondaryButton>
          <span style={{ minWidth:32, textAlign:"center" }}>{qty}</span>
          <SecondaryButton onClick={()=>setQty(q=>q+1)}>+</SecondaryButton>
        </div>
        <PrimaryButton onClick={handleAdd}>Add to cart</PrimaryButton>
      </div>
    </PageShell>
  );
}
