import React, { createContext, useReducer, useContext, useEffect } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "cart1";

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { items: [] }; }
  catch { return { items: [] }; }
}
function save(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function reducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const { product, qty } = action;
      const idx = state.items.findIndex(i => i.product.id === product.id);
      const items = [...state.items];
      if (idx >= 0) items[idx] = { ...items[idx], qty: items[idx].qty + qty };
      else items.push({ product, qty });
      return { items };
    }
    case "SET_QTY": {
      const { productId, qty } = action;
      const items = state.items
        .map(i => i.product.id === productId ? { ...i, qty } : i)
        .filter(i => i.qty > 0);
      return { items };
    }
    case "REMOVE":
      return { items: state.items.filter(i => i.product.id !== action.productId) };
    case "CLEAR":
      return { items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => save(state), [state]);
  const subtotal = state.items.reduce((s, i) => s + Number(i.product.price) * i.qty, 0);
  return (
    <CartContext.Provider value={{ state, dispatch, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}

