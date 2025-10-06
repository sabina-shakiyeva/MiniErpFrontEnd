import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageShell, Toolbar, Select, Pagination, styles } from "../components/ui";

async function fetchMyOrders(qs) {
  const { data } = await api.get(`/api/orders/me?${qs}`);
  return data; 
}

export default function ClientOrders() {
  const [params, setParams] = useState({ page: 1, size: 10, ordering: "-created_at", status: "" });
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== undefined))
  ).toString();

  const { data, isLoading, error } = useQuery({
    queryKey: ["my_orders", qs],
    queryFn: () => fetchMyOrders(qs),
  });

  return (
    <PageShell title="My Orders">
      <Toolbar>
        <Select
          value={params.status}
          onChange={(v) => setParams((p) => ({ ...p, status: v, page: 1 }))}
        >
          <option value="">All</option>
          <option value="NEW">NEW</option>
          <option value="PAID">PAID</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="CANCELED">CANCELED</option>
        </Select>
      </Toolbar>

      {isLoading ? (
        <div>Loading...</div>
      ) : error ? (
        <div style={{ color: "#e11d48" }}>Failed to load.</div>
      ) : (
        <>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Created</th>
              </tr>
            </thead>
            <tbody>
              {(data?.results || []).map((o) => (
                <tr key={o.id}>
                  <td style={styles.td}>{o.id}</td>
                  <td style={styles.td}>{o.status}</td>
                  <td style={styles.td}>{Number(o.total).toFixed(2)}</td>
                  <td style={styles.td}>
                    {new Date(o.created_at ?? Date.now()).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={data.page}
            size={data.size}
            total={data.count}
            onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          />
        </>
      )}
    </PageShell>
  );
}
