
import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMe } from "../api/auth";

export function RequireAuth({ children, to="/auth/login" }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to={to} replace />;
  return children;
}

export function RequireAdmin({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  const { data, isLoading, error } = useQuery({ queryKey:["me"], queryFn: fetchMe, retry:false });
  if (isLoading) return null;
  if (error || !data || data.role !== "admin") return <Navigate to="/shop" replace />;
  return children;
}
