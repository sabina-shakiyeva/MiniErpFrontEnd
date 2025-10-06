import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageShell, Toolbar, Select, PrimaryButton, Pagination, useAuthGuard, styles } from "../components/ui";

async function fetchOrders(qs) {
  const { data } = await api.get(`/api/orders?${qs}`);
  return data;
}
async function payOrderApi(id) { const { data } = await api.post(`/api/orders/${id}/pay`); return data; }

export default function OrdersPage() {
  useAuthGuard();
  const qc = useQueryClient();
  const [params, setParams] = useState({ page: 1, size: 10, ordering: "-created_at", status: "" });
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== undefined))).toString();

  const { data, isLoading, error } = useQuery({ queryKey: ["orders", qs], queryFn: () => fetchOrders(qs) });
  const payMut = useMutation({ mutationFn: (id) => payOrderApi(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }) });

  return (
    <PageShell title="Orders">
      <Toolbar>
        <Select value={params.status} onChange={(v) => setParams((p) => ({ ...p, status: v, page: 1 }))}>
          <option value="">All statuses</option>
          <option value="NEW">NEW</option>
          <option value="PAID">PAID</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="CANCELED">CANCELED</option>
        </Select>
        <Select value={params.ordering} onChange={(v) => setParams((p) => ({ ...p, ordering: v }))}>
          <option value="-created_at">Newest</option>
          <option value="created_at">Oldest</option>
          <option value="-total">Total ↓</option>
          <option value="total">Total ↑</option>
        </Select>
      </Toolbar>

      {isLoading ? <div>Loading...</div> : error ? <div style={{ color: "#e11d48" }}>Failed to load.</div> : (
        <>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Created</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {data?.results?.map((o) => (
                <tr key={o.id}>
                  <td style={styles.td}>{o.id}</td>
                  <td style={styles.td}>#{o.customer_id}</td>
                  <td style={styles.td}>{o.status}</td>
                  <td style={styles.td}>{Number(o.total).toFixed(2)}</td>
                  <td style={styles.td}>{new Date(o.created_at ?? Date.now()).toLocaleString()}</td>
                  <td style={{ ...styles.td, textAlign: "right" }}>
                    {o.status === "NEW" ? <PrimaryButton onClick={() => payMut.mutate(o.id)}>Pay</PrimaryButton> : <span style={styles.dimText}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data?.page || 1} size={data?.size || 10} total={data?.count || 0} onPageChange={(page) => setParams((p) => ({ ...p, page }))} />
        </>
      )}
    </PageShell>
  );
}
