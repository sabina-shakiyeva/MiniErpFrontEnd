import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageShell, Toolbar, TextInput, Select, PrimaryButton, SecondaryButton, DangerButton, Pagination, useAuthGuard, styles } from "../components/ui";

async function fetchProducts(qs) {
  const { data } = await api.get(`/api/products?${qs}`);
  return data; 
}
async function createProductApi(payload) { const { data } = await api.post("/api/products", payload); return data; }
async function updateProductApi(id, payload) { const { data } = await api.put(`/api/products/${id}`, payload); return data; }
async function deleteProductApi(id) { await api.delete(`/api/products/${id}`); }

function ProductForm({ mode, item, onClose, onSubmit }) {
  const [name, setName] = useState(item?.name || "");
  const [slug, setSlug] = useState(item?.slug || "");
  const [sku, setSku] = useState(item?.sku || "");
  const [price, setPrice] = useState(item?.price ?? 0);
  const [stock, setStock] = useState(item?.qty_in_stock ?? 0);
  const [active, setActive] = useState(item?.is_active ?? true);
  const [imageUrl, setImageUrl] = useState(item?.image_url || ""); 

  useEffect(() => {
    
    if (mode === "create" && name && !slug) {
      const s = name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-");
      setSlug(s);
    }
  }, [mode, name, slug]);

  const submit = () =>
    onSubmit({
      name,
      slug,
      sku,
      price,
      qty_in_stock: stock,
      is_active: active,
      image_url: imageUrl || null, 
    });

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>
          {mode === "create" ? "Create Product" : `Edit #${item.id}`}
        </div>

        <div style={styles.grid}>
          <div style={styles.gridFull}>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Name</label>
            <TextInput value={name} onChange={setName} placeholder="Qələm (Gel, Blue, 0.5mm)" style={{ width: "100%" }} />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Slug</label>
            <TextInput value={slug} onChange={setSlug} placeholder="qelem-gel-blue-0-5mm" style={{ width: "100%" }} />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>SKU</label>
            <TextInput value={sku} onChange={setSku} placeholder="PEN-GL-BLU-05-001" style={{ width: "100%" }} />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Price</label>
            <TextInput type="number" value={price} onChange={(v) => setPrice(Number(v))} style={{ width: "100%" }} />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Stock</label>
            <TextInput type="number" value={stock} onChange={(v) => setStock(Number(v))} style={{ width: "100%" }} />
          </div>

          <div style={styles.gridFull}>
            <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Image URL</label>
            <TextInput
              value={imageUrl}
              onChange={setImageUrl}
              placeholder="https://example.com/image.jpg"
              style={{ width: "100%" }}
            />
            {imageUrl ? (
              <div style={{ marginTop: 8 }}>
                <img
                  src={imageUrl}
                  alt=""
                  style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 12, border: "1px solid #e2e8f0" }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div style={{ fontSize: 12, color: "#64748b" }}>Preview</div>
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input id="active" type="checkbox" checked={!!active} onChange={(e) => setActive(e.target.checked)} />
            <label htmlFor="active">Active</label>
          </div>
        </div>

        <div style={{ marginTop: 16, display: "flex", justifyContent: "end", gap: 8 }}>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton onClick={submit}>{mode === "create" ? "Create" : "Save"}</PrimaryButton>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  useAuthGuard();
  const qc = useQueryClient();
  const [params, setParams] = useState({ page: 1, size: 10, search: "", ordering: "-id" });
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== undefined))
  ).toString();

  const { data, isLoading, error } = useQuery({ queryKey: ["products", qs], queryFn: () => fetchProducts(qs) });
  const [showForm, setShowForm] = useState(null);

  const createMut = useMutation({
    mutationFn: createProductApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      setShowForm(null);
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, values }) => updateProductApi(id, values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      setShowForm(null);
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteProductApi(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });

  return (
    <PageShell title="Products">
      <Toolbar>
        <TextInput
          value={params.search}
          onChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))}
          placeholder="Search name/sku..."
        />
        <Select value={params.ordering} onChange={(v) => setParams((p) => ({ ...p, ordering: v }))}>
          <option value="-id">Newest</option>
          <option value="name">Name A→Z</option>
          <option value="-name">Name Z→A</option>
          <option value="price">Price ↑</option>
          <option value="-price">Price ↓</option>
        </Select>
        <div style={{ marginLeft: "auto" }} />
        <PrimaryButton onClick={() => setShowForm({ mode: "create" })}>+ New Product</PrimaryButton>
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
                <th style={styles.th}>Image</th> 
                <th style={styles.th}>Name</th>
                <th style={styles.th}>SKU</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Stock</th>
                <th style={styles.th}>Active</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {data?.results?.map((p) => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.id}</td>
                  <td style={styles.td}>
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt=""
                        style={{ width: 48, height: 36, objectFit: "cover", borderRadius: 6, border: "1px solid #e2e8f0" }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span style={styles.dimText}>—</span>
                    )}
                  </td>
                  <td style={styles.td}>{p.name}</td>
                  <td
                    style={{
                      ...styles.td,
                      fontFamily: "ui-monospace, Menlo, Consolas, monospace",
                      fontSize: 12,
                    }}
                  >
                    {p.sku}
                  </td>
                  <td style={styles.td}>{Number(p.price).toFixed(2)}</td>
                  <td style={styles.td}>{p.qty_in_stock}</td>
                  <td style={styles.td}>{p.is_active ? "✓" : "✕"}</td>
                  <td style={{ ...styles.td, textAlign: "right" }}>
                    <SecondaryButton onClick={() => setShowForm({ mode: "edit", item: p })}>Edit</SecondaryButton>{" "}
                    <DangerButton onClick={() => deleteMut.mutate(p.id)}>Delete</DangerButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination
            page={data?.page || 1}
            size={data?.size || 10}
            total={data?.count || 0}
            onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          />
        </>
      )}

      {showForm && (
        <ProductForm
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




