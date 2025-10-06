
import { api } from "./client";

export async function loginAdmin(email, password) {
  const { data } = await api.post("/api/auth/login-admin", { email, password });
  return data; 
}

export async function loginUser(email, password) {
  const { data } = await api.post("/api/auth/login-user", { email, password });
  return data; 
}

export async function fetchMe() {
  const { data } = await api.get("/api/auth/me");
  return data; 
}

export async function registerUser(email, password) {
  const { data } = await api.post("/api/auth/register", { email, password, role: "user" });
  return data;
}









// import { api } from "./client";

// export async function loginRequest(email, password) {
//   const { data } = await api.post("/api/auth/login", { email, password });
//   return data; // {access_token, token_type}
// }

// export async function fetchMe() {
//   const { data } = await api.get("/api/auth/me");
//   return data; // {id,email,role,is_active}
// }
// export async function registerUser(email, password) {
  
//   const { data } = await api.post("/api/auth/register", { email, password, role: "user" });
//   return data; 
// }