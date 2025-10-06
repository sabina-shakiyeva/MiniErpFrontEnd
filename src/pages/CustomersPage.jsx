import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageShell, Toolbar, TextInput, Select, PrimaryButton, SecondaryButton, DangerButton, Pagination, useAuthGuard, styles } from "../components/ui";

async function fetchCustomers(qs) {
  const { data } = await api.get(`/api/customers?${qs}`);
  return data;
}
async function createCustomerApi(payload) { const { data } = await api.post("/api/customers", payload); return data; }
async function updateCustomerApi(id, payload) { const { data } = await api.put(`/api/customers/${id}`, payload); return data; }
async function deleteCustomerApi(id) { await api.delete(`/api/customers/${id}`); }

function CustomerForm({ mode, item, onClose, onSubmit }) {
  const [full_name, setName] = useState(item?.full_name || "");
  const [email, setEmail] = useState(item?.email || "");
  const [phone, setPhone] = useState(item?.phone || "");
  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{mode === "create" ? "Create Customer" : `Edit #${item.id}`}</div>
        <div style={styles.grid}>
          <div style={styles.gridFull}>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Full name</label>
            <TextInput value={full_name} onChange={setName} placeholder="Aygün Məmmədova" style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Email</label>
            <TextInput value={email} onChange={setEmail} placeholder="aygun@example.com" style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Phone</label>
            <TextInput value={phone} onChange={setPhone} placeholder="0501234567" style={{ width: "100%" }} />
          </div>
        </div>
        <div style={{ marginTop: 16, display: "flex", justifyContent: "end", gap: 8 }}>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton onClick={() => onSubmit({ full_name, email: email || null, phone: phone || null })}>
            {mode === "create" ? "Create" : "Save"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  useAuthGuard();
  const qc = useQueryClient();
  const [params, setParams] = useState({ page: 1, size: 10, search: "", ordering: "-id" });
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== undefined))).toString();

  const { data, isLoading, error } = useQuery({ queryKey: ["customers", qs], queryFn: () => fetchCustomers(qs) });
  const [showForm, setShowForm] = useState(null);

  const createMut = useMutation({ mutationFn: createCustomerApi, onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); setShowForm(null); } });
  const updateMut = useMutation({
    mutationFn: ({ id, values }) => updateCustomerApi(id, values),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); setShowForm(null); },
  });
  const deleteMut = useMutation({ mutationFn: (id) => deleteCustomerApi(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }) });

  return (
    <PageShell title="Customers">
      <Toolbar>
        <TextInput value={params.search} onChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))} placeholder="Search name/email/phone..." />
        <Select value={params.ordering} onChange={(v) => setParams((p) => ({ ...p, ordering: v }))}>
          <option value="-id">Newest</option>
          <option value="full_name">Name A→Z</option>
          <option value="-full_name">Name Z→A</option>
        </Select>
        <div style={{ marginLeft: "auto" }} />
        <PrimaryButton onClick={() => setShowForm({ mode: "create" })}>+ New Customer</PrimaryButton>
      </Toolbar>

      {isLoading ? <div>Loading...</div> : error ? <div style={{ color: "#e11d48" }}>Failed to load.</div> : (
        <>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th><th style={styles.th}>Name</th><th style={styles.th}>Email</th><th style={styles.th}>Phone</th><th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {data?.results?.map((c) => (
                <tr key={c.id}>
                  <td style={styles.td}>{c.id}</td>
                  <td style={styles.td}>{c.full_name}</td>
                  <td style={styles.td}>{c.email || "—"}</td>
                  <td style={styles.td}>{c.phone || "—"}</td>
                  <td style={{ ...styles.td, textAlign: "right" }}>
                    <SecondaryButton onClick={() => setShowForm({ mode: "edit", item: c })}>Edit</SecondaryButton>{" "}
                    <DangerButton onClick={() => deleteMut.mutate(c.id)}>Delete</DangerButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data?.page || 1} size={data?.size || 10} total={data?.count || 0} onPageChange={(page) => setParams((p) => ({ ...p, page }))} />
        </>
      )}

      {showForm && (
        <CustomerForm
          mode={showForm.mode}
          item={showForm.item}
          onClose={() => setShowForm(null)}
          onSubmit={(values) => {
            if (showForm.mode === "create") createMut.mutate(values);
            else updateMut.mutate({ id: showForm.item.id, values });
          }}
        />
      )}
    </PageShell>
  );
}
