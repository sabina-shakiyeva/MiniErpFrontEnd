import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { loginUser, fetchMe } from "../api/auth";   

export default function ClientLogin() {
  const nav = useNavigate();
  const loc = useLocation();
  const next = new URLSearchParams(loc.search).get("next") || "/shop";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);

  const mut = useMutation({
    mutationFn: ({ email, password }) => loginUser(email, password), 
    onSuccess: async (data) => {
      localStorage.setItem("token", data.access_token);
      
      try {
        const me = await fetchMe();
        if (me.role !== "user") {
          localStorage.removeItem("token");
          setErr("User account required");
          return;
        }
      } catch {}
      nav(next, { replace: true }); 
    },
    onError: (e) => setErr(e?.response?.data?.detail || "Login failed"),
  });

  const box = { background:"#fff", borderRadius:14, boxShadow:"0 1px 2px rgba(0,0,0,.06)", padding:24, width:"100%", maxWidth:420 };

  return (
    <div style={{ minHeight:"100vh", display:"grid", placeItems:"center", background:"#f5f7fb" }}>
      <div style={box}>
        <div style={{ fontSize:22, fontWeight:600, marginBottom:12 }}>Sign in</div>
        {err && <div style={{ color:"#e11d48", marginBottom:12, fontSize:14 }}>{err}</div>}
        <div style={{ display:"grid", gap:12 }}>
          <div>
            <label style={{ display:"block", fontSize:13, marginBottom:4 }}>Email</label>
            <input style={{ padding:"8px 12px", border:"1px solid #cbd5e1", borderRadius:10, width:"100%" }}
                   value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label style={{ display:"block", fontSize:13, marginBottom:4 }}>Password</label>
            <input type="password" style={{ padding:"8px 12px", border:"1px solid #cbd5e1", borderRadius:10, width:"100%" }}
                   value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button onClick={()=>mut.mutate({ email, password })}
                  style={{ padding:"10px 12px", borderRadius:10, border:"1px solid #1d4ed8", background:"#2563eb", color:"#fff", cursor:"pointer" }}>
            {mut.isPending ? "Signing in..." : "Sign in"}
          </button>
          <div style={{ fontSize:13 }}>
            Don’t have an account? <Link to="/auth/register">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
}




