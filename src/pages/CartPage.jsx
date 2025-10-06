import React from "react";
import { Link } from "react-router-dom";
import { PageShell, SecondaryButton, DangerButton, PrimaryButton, styles } from "../components/ui";
import { useCart } from "../shop/cart";

export default function CartPage() {
  const { state, dispatch, subtotal } = useCart();

  return (
    <PageShell title="Cart">
      {state.items.length === 0 ? (
        <div>Cart is empty. <Link to="/shop" style={{...styles.button, textDecoration:"none", marginLeft:8}}>Go shopping</Link></div>
      ) : (
        <>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Product</th><th style={styles.th}>Price</th><th style={styles.th}>Qty</th><th style={styles.th}>Line</th><th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {state.items.map(({product, qty})=>(
                <tr key={product.id}>
                  <td style={styles.td}>{product.name}</td>
                  <td style={styles.td}>{Number(product.price).toFixed(2)}</td>
                  <td style={styles.td}>
                    <div style={{ display:"inline-flex", gap:6, alignItems:"center" }}>
                      <SecondaryButton onClick={()=>dispatch({type:"SET_QTY", productId:product.id, qty: Math.max(1, qty-1)})}>-</SecondaryButton>
                      <span style={{ minWidth:28, textAlign:"center" }}>{qty}</span>
                      <SecondaryButton onClick={()=>dispatch({type:"SET_QTY", productId:product.id, qty: qty+1})}>+</SecondaryButton>
                    </div>
                  </td>
                  <td style={styles.td}>{(Number(product.price)*qty).toFixed(2)}</td>
                  <td style={styles.td}><DangerButton onClick={()=>dispatch({type:"REMOVE", productId:product.id})}>Remove</DangerButton></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ display:"flex", justifyContent:"space-between", marginTop:16 }}>
            <DangerButton onClick={()=>dispatch({type:"CLEAR"})}>Clear cart</DangerButton>
            <div><b>Subtotal:</b> {subtotal.toFixed(2)} <Link to="/shop/checkout" style={{...styles.button, textDecoration:"none", marginLeft:8}}>Checkout →</Link></div>
          </div>
        </>
      )}
    </PageShell>
  );
}
