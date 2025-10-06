import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMe } from "../api/auth";

export const styles = {
  app: { minHeight: "100vh", background: "#f5f7fb", color: "#0f172a", fontFamily: "Inter, system-ui, Arial, sans-serif" },
  layout: { display: "flex" },
  sidebar: { width: 240, minHeight: "100vh", background: "#fff", borderRight: "1px solid #e2e8f0", padding: 16, display: "flex", flexDirection: "column", gap: 12 },
  brand: { fontSize: 18, fontWeight: 700 },
  brandSub: { fontSize: 12, color: "#64748b" },
  navLink: { padding: "10px 12px", borderRadius: 10, textDecoration: "none", color: "inherit", display: "block" },
  navHover: { background: "#f1f5f9" },
  main: { flex: 1, padding: 24 },
  title: { fontSize: 22, fontWeight: 600, marginBottom: 16 },
  card: { background: "#fff", borderRadius: 14, boxShadow: "0 1px 2px rgba(0,0,0,0.06)", padding: 16 },
  toolbar: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 16 },
  input: { padding: "8px 12px", borderRadius: 10, border: "1px solid #cbd5e1", outline: "none" },
  select: { padding: "8px 12px", borderRadius: 10, border: "1px solid #cbd5e1" },
  button: { padding: "8px 12px", borderRadius: 10, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" },
  buttonPrimary: { padding: "8px 12px", borderRadius: 10, background: "#2563eb", color: "#fff", border: "1px solid #1d4ed8", cursor: "pointer" },
  buttonDanger: { padding: "8px 12px", borderRadius: 10, background: "#e11d48", color: "#fff", border: "1px solid #be123c", cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: { textAlign: "left", padding: "10px 8px", borderBottom: "1px solid #e2e8f0", color: "#475569" },
  td: { padding: "10px 8px", borderBottom: "1px solid #e2e8f0" },
  pagination: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16 },
  dimText: { color: "#64748b", fontSize: 13 },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "grid", placeItems: "center", padding: 16 },
  modal: { background: "#fff", borderRadius: 14, width: "100%", maxWidth: 560, padding: 16, boxShadow: "0 10px 30px rgba(0,0,0,0.2)" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  gridFull: { gridColumn: "1 / -1" },
};
function useIsAdminRoute() {
  const { pathname } = useLocation();
 
  return (
    pathname.startsWith("/products") ||
    pathname.startsWith("/customers") ||
    pathname.startsWith("/orders")
  );
}

export function useAuthGuard() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const token = localStorage.getItem("token");

  const q = useQuery({ queryKey: ["me"], queryFn: fetchMe, enabled: !!token, retry: false });

  useEffect(() => {
    if (!token) nav("/login?next=" + encodeURIComponent(pathname), { replace: true });
  }, [token, pathname]);

  return q;
}

export function PageShell({ title, children }) {
  const isAdmin = useIsAdminRoute();
  return (
    <div style={styles.app}>
      <div style={styles.layout}>
        {isAdmin ? <Sidebar /> : null}
        <main style={styles.main}>
          <h1 style={styles.title}>{title}</h1>
          <div style={styles.card}>{children}</div>
        </main>
      </div>
    </div>
  );
}

function Sidebar() {
  const nav = useNavigate();
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false, enabled: !!localStorage.getItem("token") });
  const [hover, setHover] = React.useState(null);
  const link = (to, label) => (
    <Link
      to={to}
      onMouseEnter={() => setHover(to)}
      onMouseLeave={() => setHover(null)}
      style={{ ...styles.navLink, ...(hover === to ? styles.navHover : {}) }}
    >
      {label}
    </Link>
  );

  return (
    <aside style={styles.sidebar}>
      <div>
        <div style={styles.brand}>MiniERP Admin</div>
        <div style={styles.brandSub}>{me?.email ?? "(guest)"}</div>
      </div>
      <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {link("/products", "Products")}
        {link("/customers", "Customers")}
        {link("/orders", "Orders")}
      </nav>
      <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
        <button style={styles.buttonPrimary} onClick={() => nav("/products")}>Dashboard</button>
        <button style={styles.button} onClick={() => { localStorage.removeItem("token"); window.location.href = "/login"; }}>Logout</button>
      </div>
    </aside>
  );
}

export function Toolbar({ children }) { return <div style={styles.toolbar}>{children}</div>; }
export function TextInput({ value, onChange, placeholder, type = "text", style }) {
  return <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ ...styles.input, ...(style || {}) }} />;
}
export function Select({ value, onChange, children, style }) {
  return <select value={value} onChange={e => onChange(e.target.value)} style={{ ...styles.select, ...(style || {}) }}>{children}</select>;
}
export function PrimaryButton({ children, onClick, type = "button", style }) {
  return <button type={type} style={{ ...styles.buttonPrimary, ...(style || {}) }} onClick={onClick}>{children}</button>;
}
export function SecondaryButton({ children, onClick, style }) {
  return <button style={{ ...styles.button, ...(style || {}) }} onClick={onClick}>{children}</button>;
}
export function DangerButton({ children, onClick, style }) {
  return <button style={{ ...styles.buttonDanger, ...(style || {}) }} onClick={onClick}>{children}</button>;
}

export function Pagination({ page, size, total, onPageChange }) {
  const pages = Math.max(1, Math.ceil(total / size));
  return (
    <div style={styles.pagination}>
      <div style={styles.dimText}>Page {page} of {pages} • {total} items</div>
      <div style={{ display: "flex", gap: 8 }}>
        <SecondaryButton onClick={() => onPageChange(Math.max(1, page - 1))}>Prev</SecondaryButton>
        <SecondaryButton onClick={() => onPageChange(Math.min(pages, page + 1))}>Next</SecondaryButton>
      </div>
    </div>
  );
}

export function useTableParams(defaults) {
  const [params, setParams] = React.useState({ page: 1, size: 10, ordering: "id", search: "", ...defaults });
  const queryString = React.useMemo(
    () => new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))).toString(),
    [params]
  );
  return { params, setParams, queryString };
}
