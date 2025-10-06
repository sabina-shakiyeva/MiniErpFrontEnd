
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { loginAdmin, fetchMe } from "../api/auth";   
import { styles, TextInput, PrimaryButton } from "../components/ui";

export default function LoginPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const next = new URLSearchParams(loc.search).get("next") || "/products";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);

  const mut = useMutation({
    mutationFn: ({ email, password }) => loginAdmin(email, password), 
    onSuccess: async (data) => {
      localStorage.setItem("token", data.access_token);
     
      try {
        const me = await fetchMe();
        if (me.role !== "admin") {
          localStorage.removeItem("token");
          setErr("Admin account required");
          return;
        }
      } catch {}
      nav(next, { replace: true });
    },
    onError: (e) => setErr(e?.response?.data?.detail || "Login failed"),
  });

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f5f7fb" }}>
      <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 1px 2px rgba(0,0,0,0.06)", padding: 24, width: "100%", maxWidth: 420 }}>
        <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>Admin Login</div>
        {err && <div style={{ marginBottom: 12, color: "#e11d48", fontSize: 14 }}>{err}</div>}
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Email</label>
            <TextInput value={email} onChange={setEmail} placeholder="admin@example.com" style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Password</label>
            <TextInput type="password" value={password} onChange={setPassword} placeholder="••••••••" style={{ width: "100%" }} />
          </div>
          <PrimaryButton onClick={() => mut.mutate({ email, password })}>
            {mut.isPending ? "Signing in..." : "Sign in"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}


