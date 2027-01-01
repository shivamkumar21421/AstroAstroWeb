import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  Save,
  ArrowUp,
  ArrowDown,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import {
  fetchCategories,
  saveCategories,
  fetchProductCategories,
  createProductCategory,
  deleteProductCategory,
} from "../../api/adminApi";

function makeTempId() {
  return `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function AdminCategories({ onNotify, onUnauthorized }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [productCategories, setProductCategories] = useState([]);
  const [productCatsLoading, setProductCatsLoading] = useState(true);
  const [productCatsError, setProductCatsError] = useState("");
  const [addingProductCat, setAddingProductCat] = useState(false);
  const [deletingProductCatId, setDeletingProductCatId] = useState("");

  const loadProductCategories = useCallback(async () => {
    setProductCatsLoading(true);
    setProductCatsError("");
    try {
      const data = await fetchProductCategories();
      setProductCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setProductCatsError(err.message || "Failed to load product categories.");
    } finally {
      setProductCatsLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCategories();
      const normalized = Array.isArray(data)
        ? [...data]
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((item, idx) => ({
              _key: item._id || makeTempId(),
              label: item.label ?? "",
              category: item.category ?? "",
              type: item.type ?? "",
              order: typeof item.order === "number" ? item.order : idx,
            }))
        : [];
      setRows(normalized);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (!active) return;
        const normalized = Array.isArray(data)
          ? [...data]
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              .map((item, idx) => ({
                _key: item._id || makeTempId(),
                label: item.label ?? "",
                category: item.category ?? "",
                type: item.type ?? "",
                order: typeof item.order === "number" ? item.order : idx,
              }))
          : [];
        setRows(normalized);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load categories.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchProductCategories()
      .then((data) => {
        if (!active) return;
        setProductCategories(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        setProductCatsError(
          err.message || "Failed to load product categories."
        );
      })
      .finally(() => {
        if (active) setProductCatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAddProductCategory() {
    const raw = window.prompt("New product category name");
    if (!raw || !raw.trim()) return;

    const name = raw.trim();
    setAddingProductCat(true);
    setProductCatsError("");
    try {
      await createProductCategory(name);
      await loadProductCategories();
      onNotify("success", `Category "${name}" added.`);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }
      const message = err.message || "Failed to add product category.";
      setProductCatsError(message);
      onNotify("error", message);
    } finally {
      setAddingProductCat(false);
    }
  }

  async function handleDeleteProductCategory(cat) {
    const confirmed = window.confirm(
      `Delete product category "${cat.name}"? Existing products keeping this category string will not be deleted.`
    );
    if (!confirmed) return;

    setDeletingProductCatId(cat._id);
    setProductCatsError("");
    try {
      await deleteProductCategory(cat._id);
      setProductCategories((prev) =>
        prev.filter((item) => item._id !== cat._id)
      );
      onNotify("success", `Deleted category "${cat.name}".`);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }
      const message = err.message || "Failed to delete product category.";
      setProductCatsError(message);
      onNotify("error", message);
    } finally {
      setDeletingProductCatId("");
    }
  }

  function handleFieldChange(key, field, value) {
    setRows((prev) =>
      prev.map((row) => (row._key === key ? { ...row, [field]: value } : row))
    );
  }

  function handleAddRow() {
    setRows((prev) => {
      const maxOrder = prev.reduce(
        (max, item) => Math.max(max, Number(item.order) || 0),
        -1
      );
      return [
        ...prev,
        {
          _key: makeTempId(),
          label: "",
          category: "Rudraksha",
          type: "",
          order: prev.length === 0 ? 0 : maxOrder + 1,
        },
      ];
    });
  }

  function handleRemoveRow(key) {
    setRows((prev) => prev.filter((row) => row._key !== key));
  }

  function handleMove(index, direction) {
    setRows((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy.map((item, idx) => ({ ...item, order: idx }));
    });
  }

  async function handleSave() {
    setError("");

    const payload = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const label = row.label.trim();
      const category = row.category.trim();
      const type = row.type.trim();
      const orderNum =
        row.order === "" || !Number.isFinite(Number(row.order))
          ? i
          : Number(row.order);

      if (!label || !category) {
        setError(
          `Row ${i + 1} requires both a non-empty Label and Category.`
        );
        return;
      }

      payload.push({ label, category, type, order: orderNum });
    }

    payload.sort((a, b) => a.order - b.order);

    setSaving(true);
    try {
      const saved = await saveCategories(payload);
      const nextRows = Array.isArray(saved)
        ? saved
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((item, idx) => ({
              _key: item._id || makeTempId(),
              label: item.label ?? "",
              category: item.category ?? "",
              type: item.type ?? "",
              order: typeof item.order === "number" ? item.order : idx,
            }))
        : payload.map((item) => ({ ...item, _key: makeTempId() }));

      setRows(nextRows);
      window.dispatchEvent(new Event("categories-updated"));

      onNotify("success", "Navbar categories saved successfully.");
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }
      setError(err.message || "Failed to save categories.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-label="Navbar categories management">
      <div className="admin-panel-head">
        <div>
          <h1>Navbar Categories</h1>
          <p>
            Configure the ordered menu links shown in the shop navigation bar.
          </p>
        </div>

        <div className="admin-panel-actions">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={loadCategories}
            disabled={loading || saving}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </button>

          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={handleAddRow}
            disabled={loading || saving}
          >
            <Plus size={15} aria-hidden="true" />
            Set New Label
          </button>

          <button
            type="button"
            className="admin-btn admin-btn-gold"
            onClick={handleAddProductCategory}
            disabled={addingProductCat}
          >
            {addingProductCat ? (
              <>
                <Loader2
                  size={15}
                  className="admin-spinner"
                  aria-hidden="true"
                />
                Adding...
              </>
            ) : (
              <>
                <Plus size={15} aria-hidden="true" />
                Add New Category
              </>
            )}
          </button>

          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={handleSave}
            disabled={loading || saving}
          >
            {saving ? (
              <>
                <Loader2
                  size={15}
                  className="admin-spinner"
                  aria-hidden="true"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={15} aria-hidden="true" />
                Save Categories
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          className="admin-alert admin-alert-error"
          style={{ marginBottom: 16 }}
          role="alert"
        >
          <span className="admin-alert-content">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </span>
          {rows.length === 0 && (
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={loadCategories}
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="admin-card">
        {loading ? (
          <div className="admin-state">
            <Loader2 size={24} className="admin-spinner" aria-hidden="true" />
            <span>Loading categories...</span>
          </div>
        ) : rows.length === 0 ? (
          <div className="admin-state">
            <p>No navbar categories configured yet.</p>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={handleAddRow}
            >
              <Plus size={15} aria-hidden="true" />
              Set First Label
            </button>
          </div>
        ) : (
          <div className="admin-cat-list">
            <div className="admin-cat-head">
              <span>Order</span>
              <span>Label</span>
              <span>Category</span>
              <span>Type (optional)</span>
              <span style={{ textAlign: "right" }}>Actions</span>
            </div>

            {rows.map((row, index) => (
              <div key={row._key} className="admin-cat-row">
                <input
                  type="number"
                  aria-label={`Order for row ${index + 1}`}
                  value={row.order}
                  onChange={(e) =>
                    handleFieldChange(row._key, "order", e.target.value)
                  }
                />

                <input
                  type="text"
                  aria-label={`Label for row ${index + 1}`}
                  value={row.label}
                  onChange={(e) =>
                    handleFieldChange(row._key, "label", e.target.value)
                  }
                  placeholder="e.g. RUDRAKSHA"
                />

                <input
                  type="text"
                  aria-label={`Category for row ${index + 1}`}
                  value={row.category}
                  onChange={(e) =>
                    handleFieldChange(row._key, "category", e.target.value)
                  }
                  placeholder="e.g. Rudraksha"
                />

                <input
                  type="text"
                  aria-label={`Type for row ${index + 1}`}
                  value={row.type}
                  onChange={(e) =>
                    handleFieldChange(row._key, "type", e.target.value)
                  }
                  placeholder="e.g. Pendant"
                />

                <div className="admin-cat-controls">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0 || saving}
                    title="Move up"
                    aria-label="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === rows.length - 1 || saving}
                    title="Move down"
                    aria-label="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn danger"
                    onClick={() => handleRemoveRow(row._key)}
                    disabled={saving}
                    title="Remove category"
                    aria-label="Remove category"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && rows.length > 0 && (
          <div className="admin-cat-footer">
            <span className="admin-field-hint">
              Changes are sorted by Order and replace the full menu when saved.
            </span>
            <button
              type="button"
              className="admin-btn admin-btn-gold"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2
                    size={15}
                    className="admin-spinner"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={15} aria-hidden="true" />
                  Save Order & Categories
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div style={{ marginTop: 28 }}>
        <div className="admin-panel-head" style={{ marginBottom: 14 }}>
          <div>
            <h2
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: 20,
                fontWeight: 700,
                color: "var(--admin-crimson)",
              }}
            >
              Product Categories
            </h2>
            <p>
              Categories available when adding or editing products (
              {productCategories.length}).
            </p>
          </div>
        </div>

        {productCatsError && (
          <div
            className="admin-alert admin-alert-error"
            style={{ marginBottom: 14 }}
            role="alert"
          >
            <span className="admin-alert-content">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{productCatsError}</span>
            </span>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={loadProductCategories}
            >
              Retry
            </button>
          </div>
        )}

        <div className="admin-card">
          {productCatsLoading ? (
            <div className="admin-state">
              <Loader2
                size={22}
                className="admin-spinner"
                aria-hidden="true"
              />
              <span>Loading product categories...</span>
            </div>
          ) : productCategories.length === 0 ? (
            <div className="admin-state">
              <p>No product categories found.</p>
              <button
                type="button"
                className="admin-btn admin-btn-gold"
                onClick={handleAddProductCategory}
                disabled={addingProductCat}
              >
                <Plus size={15} aria-hidden="true" />
                Add New Category
              </button>
            </div>
          ) : (
            <div className="admin-cat-list">
              {productCategories.map((cat) => {
                const isDeleting = deletingProductCatId === cat._id;
                return (
                  <div
                    key={cat._id || cat.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "12px 18px",
                      borderBottom: "1px solid #f2e8da",
                    }}
                  >
                    <span className="admin-product-name">{cat.name}</span>
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() => handleDeleteProductCategory(cat)}
                      disabled={isDeleting}
                      title={`Delete ${cat.name}`}
                      aria-label={`Delete ${cat.name}`}
                    >
                      {isDeleting ? (
                        <Loader2
                          size={14}
                          className="admin-spinner"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AdminCategories;
