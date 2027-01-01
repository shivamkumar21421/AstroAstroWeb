import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  ImageOff,
  Loader2,
  AlertCircle,
  RefreshCw,
  Star,
} from "lucide-react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  resolveAdminImageUrl,
  fetchProductCategories,
  createProductCategory,
} from "../../api/adminApi";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import AdminPrompt from "./AdminPrompt";

const EMPTY_FORM = {
  id: "",
  name: "",
  category: "Gems",
  productType: "",
  subCategory: "",
  gender: "Unisex",
  sizeRange: "",
  material: "",
  availability: "In Stock",
  price: "",
  oldPrice: "",
  taxNote: "GST inclusive",
  gstPercent: "18",
  featured: false,
  rating: "0",
  reviewCount: "0",
  region: "",
  divinity: "",
  description: "",
  image: "",
  sourceUrl: "",
};

function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${num.toLocaleString("en-IN")}`;
}

function productToForm(product) {
  return {
    id: product.id ?? "",
    name: product.name ?? "",
    category: product.category || "Gems",
    productType: product.productType ?? "",
    subCategory: product.subCategory ?? "",
    gender: product.gender || "Unisex",
    sizeRange: product.sizeRange ?? "",
    material: product.material ?? "",
    availability: product.availability || "In Stock",
    price: product.price ?? "",
    oldPrice: product.oldPrice ?? "",
    taxNote: product.taxNote ?? "GST inclusive",
    gstPercent: product.gstPercent ?? 18,
    featured: Boolean(product.featured),
    rating: product.rating ?? 0,
    reviewCount: product.reviewCount ?? 0,
    region: product.region ?? "",
    divinity: product.divinity ?? "",
    description: product.description ?? "",
    image: product.image ?? "",
    sourceUrl: product.sourceUrl ?? "",
  };
}

function buildPayload(form, isEditing) {
  const payload = {
    name: form.name.trim(),
    category: form.category.trim(),
    productType: form.productType.trim(),
    subCategory: form.subCategory.trim(),
    gender: form.gender.trim() || "Unisex",
    sizeRange: form.sizeRange.trim(),
    material: form.material.trim(),
    availability: form.availability.trim() || "In Stock",
    price: Number(form.price),
    oldPrice:
      form.oldPrice === "" || form.oldPrice === null
        ? null
        : Number(form.oldPrice),
    taxNote: form.taxNote.trim(),
    gstPercent: form.gstPercent === "" ? 18 : Number(form.gstPercent),
    featured: Boolean(form.featured),
    rating: form.rating === "" ? 0 : Number(form.rating),
    reviewCount: form.reviewCount === "" ? 0 : Number(form.reviewCount),
    region: form.region.trim(),
    divinity: form.divinity.trim(),
    description: form.description.trim(),
    image: form.image.trim(),
    sourceUrl: form.sourceUrl.trim(),
  };

  if (!isEditing) {
    payload.id = Number(form.id);
  }

  return payload;
}

function ProductThumb({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState("");
  const resolvedSrc = resolveAdminImageUrl(src);

  if (!resolvedSrc || failedSrc === resolvedSrc) {
    return (
      <div className="admin-thumb-placeholder" title="No image">
        <ImageOff size={16} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className="admin-thumb"
      onError={() => setFailedSrc(resolvedSrc)}
    />
  );
}

function AdminProducts({ onNotify, onUnauthorized }) {
  const [products, setProducts] = useState([]);
  const [productCategories, setProductCategories] = useState([
    "Gems",
    "Rudraksha",
  ]);
  const [addingCategory, setAddingCategory] = useState(false);
  const [catPromptOpen, setCatPromptOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [previewFailedSrc, setPreviewFailedSrc] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchProducts();
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => {
            const idA = Number(a.id);
            const idB = Number(b.id);
            if (Number.isFinite(idA) && Number.isFinite(idB) && idA !== idB) {
              return idA - idB;
            }
            return (a.name || "").localeCompare(b.name || "");
          })
        : [];
      setProducts(sorted);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((data) => {
        if (!active) return;
        const sorted = Array.isArray(data)
          ? [...data].sort((a, b) => {
              const idA = Number(a.id);
              const idB = Number(b.id);
              if (Number.isFinite(idA) && Number.isFinite(idB) && idA !== idB) {
                return idA - idB;
              }
              return (a.name || "").localeCompare(b.name || "");
            })
          : [];
        setProducts(sorted);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load products.");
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
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const names = data.map((c) => c.name).filter(Boolean);
        if (names.length > 0) setProductCategories(names);
      })
      .catch(() => {
        // Keep ["Gems", "Rudraksha"] fallback when API fails
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    lockScroll();
    function handleKey(e) {
      if (e.key === "Escape" && !saving) setModalOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", handleKey);
    };
  }, [modalOpen, saving]);

  function openAddModal() {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setUploadError("");
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);
    setForm(productToForm(product));
    setFormError("");
    setUploadError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving || uploadingImage) return;
    setModalOpen(false);
    setEditingProduct(null);
    setFormError("");
    setUploadError("");
  }

  async function handleImageFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setUploadError("Only JPG, PNG, and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setUploadingImage(true);
    try {
      const data = await uploadProductImage(file);
      if (!data?.image) {
        throw new Error("Server did not return an image path.");
      }
      handleChange("image", data.image);
      setPreviewFailedSrc("");
      onNotify("success", "Image uploaded successfully.");
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }
      setUploadError(err.message || "Failed to upload image.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }
  const categoryOptions = Array.from(
    new Set([
      ...(productCategories.length > 0
        ? productCategories
        : ["Gems", "Rudraksha"]),
      ...(form.category ? [form.category] : []),
    ]),
  );

  async function handleAddCategorySubmit(name) {
  const value = name.trim();
  if (!value) return;

  setAddingCategory(true);
  setFormError("");
  try {
    const created = await createProductCategory(value);
    const updatedList = await fetchProductCategories();
    if (Array.isArray(updatedList) && updatedList.length > 0) {
      setProductCategories(updatedList.map((c) => c.name).filter(Boolean));
    } else {
      setProductCategories((prev) =>
        prev.includes(value) ? prev : [...prev, value],
      );
    }
    handleChange("category", created?.name || value);
    onNotify("success", `Category "${created?.name || value}" added.`);
    setCatPromptOpen(false);
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      onUnauthorized();
      return;
    }
    const message = err.message || "Failed to add category.";
    setFormError(message);
    onNotify("error", message);
  } finally {
    setAddingCategory(false);
  }
}


  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const isEditing = Boolean(editingProduct);

    if (!isEditing && (form.id === "" || !Number.isFinite(Number(form.id)))) {
      setFormError("Please enter a valid numeric product ID.");
      return;
    }
    if (!form.name.trim()) {
      setFormError("Product name is required.");
      return;
    }
    if (!form.category.trim()) {
      setFormError("Product category is required.");
      return;
    }
    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setFormError("Please enter a valid non-negative price.");
      return;
    }
    if (
      form.oldPrice !== "" &&
      (!Number.isFinite(Number(form.oldPrice)) || Number(form.oldPrice) < 0)
    ) {
      setFormError("Old price must be a non-negative number.");
      return;
    }

    const payload = buildPayload(form, isEditing);
    setSaving(true);

    try {
      if (isEditing) {
        await updateProduct(editingProduct._id, payload);
        onNotify("success", `Updated "${payload.name}".`);
      } else {
        await createProduct(payload);
        onNotify("success", `Created "${payload.name}".`);
      }
      setModalOpen(false);
      setEditingProduct(null);
      await loadProducts();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }
      setFormError(err.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Delete "${product.name}" (ID: ${product.id})? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingId(product._id);
    try {
      await deleteProduct(product._id);
      setProducts((prev) => prev.filter((item) => item._id !== product._id));
      onNotify("success", `Deleted "${product.name}".`);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }
      onNotify("error", err.message || "Failed to delete product.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section aria-label="Products management">
      <div className="admin-panel-head">
        <div>
          <h1>Products</h1>
          <p>
            Manage your Rudraksha and Gems catalog ({products.length}{" "}
            {products.length === 1 ? "item" : "items"}).
          </p>
        </div>

        <div className="admin-panel-actions">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={loadProducts}
            disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </button>

          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={openAddModal}>
            <Plus size={16} aria-hidden="true" />
            Add Product
          </button>
        </div>
      </div>

      {error && (
        <div
          className="admin-alert admin-alert-error"
          style={{ marginBottom: 16 }}
          role="alert">
          <span className="admin-alert-content">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={loadProducts}>
            Retry
          </button>
        </div>
      )}

      <div className="admin-card">
        {loading ? (
          <div className="admin-state">
            <Loader2 size={24} className="admin-spinner" aria-hidden="true" />
            <span>Loading products...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="admin-state">
            <p>No products found in the database.</p>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={openAddModal}>
              <Plus size={16} aria-hidden="true" />
              Add your first product
            </button>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const isDeleting = deletingId === product._id;
                  return (
                    <tr key={product._id || product.id}>
                      <td>
                        <ProductThumb src={product.image} alt={product.name} />
                      </td>
                      <td>
                        <span className="admin-id-pill">{product.id}</span>
                      </td>
                      <td>
                        <span className="admin-product-name">
                          {product.name}
                        </span>
                        {(product.productType || product.subCategory) && (
                          <span className="admin-product-sub">
                            {[product.productType, product.subCategory]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`admin-badge ${
                            product.category === "Gems"
                              ? "admin-badge-crimson"
                              : "admin-badge-gold"
                          }`}>
                          {product.category}
                        </span>
                      </td>
                      <td>
                        <span className="admin-price">
                          {formatINR(product.price)}
                        </span>
                        {product.oldPrice > product.price && (
                          <span className="admin-old-price">
                            {formatINR(product.oldPrice)}
                          </span>
                        )}
                      </td>
                      <td>
                        {product.featured ? (
                          <span className="admin-badge admin-badge-gold">
                            <Star
                              size={11}
                              fill="currentColor"
                              aria-hidden="true"
                            />
                            Featured
                          </span>
                        ) : (
                          <span className="admin-badge admin-badge-muted">
                            No
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn-outline admin-btn-sm"
                            onClick={() => openEditModal(product)}
                            disabled={isDeleting}>
                            <Pencil size={13} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger-outline admin-btn-sm"
                            onClick={() => handleDelete(product)}
                            disabled={isDeleting}>
                            {isDeleting ? (
                              <Loader2
                                size={13}
                                className="admin-spinner"
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2 size={13} aria-hidden="true" />
                            )}
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="admin-modal-overlay"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-product-modal-title">
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2 id="admin-product-modal-title">
                {editingProduct
                  ? `Edit Product (ID: ${editingProduct.id})`
                  : "Add New Product"}
              </h2>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={closeModal}
                aria-label="Close modal"
                disabled={saving}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
  <div className="admin-modal-body">
    {formError && (
      <div className="admin-alert admin-alert-error" role="alert">
        <span className="admin-alert-content">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{formError}</span>
        </span>
      </div>
    )}

    <div className="admin-form-grid">
      {!editingProduct && (
        <div className="admin-field">
          <label htmlFor="prod-id">
            ID (Number)<span className="req">*</span>
          </label>
          <input
            id="prod-id"
            type="number"
            value={form.id}
            onChange={(e) => handleChange("id", e.target.value)}
            placeholder="e.g. 19 or 113"
            required
          />
        </div>
      )}

      <div className={`admin-field ${editingProduct ? "span-2" : ""}`}>
        <label htmlFor="prod-name">
          Name<span className="req">*</span>
        </label>
        <input
          id="prod-name"
          type="text"
          value={form.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="Product name"
          required
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-category">
          Category<span className="req">*</span>
        </label>
        <select
          id="prod-category"
          value={form.category}
          onChange={(e) => handleChange("category", e.target.value)}
          required>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          onClick={() => setCatPromptOpen(true)}
          disabled={addingCategory || saving}
          style={{ marginTop: 8 }}>
          <Plus size={14} aria-hidden="true" />
          {addingCategory ? "Adding..." : "Add new category"}
        </button>
      </div>

      <div className="admin-field">
        <label htmlFor="prod-productType">Product Type</label>
        <input
          id="prod-productType"
          type="text"
          value={form.productType}
          onChange={(e) => handleChange("productType", e.target.value)}
          placeholder="e.g. Gemstone, 5 Mukhi, Ring"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-subCategory">Sub Category</label>
        <input
          id="prod-subCategory"
          type="text"
          value={form.subCategory}
          onChange={(e) => handleChange("subCategory", e.target.value)}
          placeholder="e.g. Mala, Pendant, Bracelet"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-gender">Gender</label>
        <select
          id="prod-gender"
          value={form.gender}
          onChange={(e) => handleChange("gender", e.target.value)}>
          <option value="Unisex">Unisex</option>
          <option value="Men">Men</option>
          <option value="Women">Women</option>
        </select>
      </div>

      <div className="admin-field">
        <label htmlFor="prod-sizeRange">Size Range</label>
        <input
          id="prod-sizeRange"
          type="text"
          value={form.sizeRange}
          onChange={(e) => handleChange("sizeRange", e.target.value)}
          placeholder="e.g. Small (5–8 mm)"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-material">Material</label>
        <input
          id="prod-material"
          type="text"
          value={form.material}
          onChange={(e) => handleChange("material", e.target.value)}
          placeholder="e.g. Natural Bead, Silver Capped"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-availability">Availability</label>
        <select
          id="prod-availability"
          value={form.availability}
          onChange={(e) => handleChange("availability", e.target.value)}>
          <option value="In Stock">In Stock</option>
          <option value="Out of Stock">Out of Stock</option>
          <option value="Pre-Order">Pre-Order</option>
        </select>
      </div>

      <div className="admin-field">
        <label htmlFor="prod-region">Region</label>
        <input
          id="prod-region"
          type="text"
          value={form.region}
          onChange={(e) => handleChange("region", e.target.value)}
          placeholder="e.g. Sri Lanka, Himalayan Foothills"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-price">
          Price (₹)<span className="req">*</span>
        </label>
        <input
          id="prod-price"
          type="number"
          min="0"
          step="1"
          value={form.price}
          onChange={(e) => handleChange("price", e.target.value)}
          required
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-oldPrice">Old Price (₹)</label>
        <input
          id="prod-oldPrice"
          type="number"
          min="0"
          step="1"
          value={form.oldPrice}
          onChange={(e) => handleChange("oldPrice", e.target.value)}
          placeholder="Optional"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-taxNote">Tax Note</label>
        <input
          id="prod-taxNote"
          type="text"
          value={form.taxNote}
          onChange={(e) => handleChange("taxNote", e.target.value)}
          placeholder="e.g. GST inclusive"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-gstPercent">GST Percent (%)</label>
        <input
          id="prod-gstPercent"
          type="number"
          min="0"
          max="100"
          step="0.5"
          value={form.gstPercent}
          onChange={(e) => handleChange("gstPercent", e.target.value)}
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-rating">Rating (0–5)</label>
        <input
          id="prod-rating"
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={form.rating}
          onChange={(e) => handleChange("rating", e.target.value)}
        />
      </div>

      <div className="admin-field">
        <label htmlFor="prod-reviewCount">Review Count</label>
        <input
          id="prod-reviewCount"
          type="number"
          min="0"
          step="1"
          value={form.reviewCount}
          onChange={(e) => handleChange("reviewCount", e.target.value)}
        />
      </div>

      <div className="admin-field span-2">
        <label htmlFor="prod-image">Image URL</label>
        <div className="admin-image-preview-row">
          <input
            id="prod-image"
            type="text"
            value={form.image}
            onChange={(e) => handleChange("image", e.target.value)}
            placeholder="/images/products/... or https://..."
          />
          {form.image.trim() &&
            previewFailedSrc !== resolveAdminImageUrl(form.image) && (
              <img
                src={resolveAdminImageUrl(form.image)}
                alt="Preview"
                className="admin-image-preview"
                onError={() =>
                  setPreviewFailedSrc(resolveAdminImageUrl(form.image))
                }
              />
            )}
        </div>
        <span className="admin-field-hint">
          Paste a relative path (e.g. /images/products/ruby-manik.png) or an
          external image URL.
        </span>

        <label htmlFor="prod-image-file" style={{ marginTop: 10 }}>
          Or upload from device
        </label>
        <input
          id="prod-image-file"
          type="file"
          accept="image/*"
          onChange={handleImageFileChange}
          disabled={uploadingImage || saving}
        />
        <span className="admin-field-hint">JPG, PNG or WebP under 5 MB.</span>

        {uploadingImage && (
          <span
            className="admin-alert-content"
            style={{ fontSize: 12.5, marginTop: 4 }}
            role="status">
            <Loader2 size={14} className="admin-spinner" aria-hidden="true" />
            Uploading image...
          </span>
        )}

        {uploadError && (
          <div
            className="admin-alert admin-alert-error"
            style={{ marginTop: 6 }}
            role="alert">
            <span className="admin-alert-content">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{uploadError}</span>
            </span>
          </div>
        )}
      </div>

      <div className="admin-field span-2">
        <label htmlFor="prod-sourceUrl">Source URL</label>
        <input
          id="prod-sourceUrl"
          type="text"
          value={form.sourceUrl}
          onChange={(e) => handleChange("sourceUrl", e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="admin-field span-2">
        <label htmlFor="prod-description">Description</label>
        <textarea
          id="prod-description"
          value={form.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Short product description"
        />
      </div>

      <div className="admin-field span-2">
        <label htmlFor="prod-divinity">Divinity</label>
        <textarea
          id="prod-divinity"
          value={form.divinity}
          onChange={(e) => handleChange("divinity", e.target.value)}
          placeholder="Spiritual significance and Vedic background"
        />
      </div>

      <div className="span-2">
        <label className="admin-checkbox-row" htmlFor="prod-featured">
          <input
            id="prod-featured"
            type="checkbox"
            checked={form.featured}
            onChange={(e) => handleChange("featured", e.target.checked)}
          />
          <span>Mark as Featured Product</span>
        </label>
      </div>
    </div>
  </div>

  <div className="admin-modal-footer">
    <button
      type="button"
      className="admin-btn admin-btn-outline"
      onClick={closeModal}
      disabled={saving}>
      Cancel
    </button>
    <button
      type="submit"
      className="admin-btn admin-btn-primary"
      disabled={saving || uploadingImage}>
      {saving ? (
        <>
          <Loader2 size={15} className="admin-spinner" aria-hidden="true" />
          Saving...
        </>
      ) : editingProduct ? (
        "Save Changes"
      ) : (
        "Create Product"
      )}
    </button>
  </div>
</form>

          </div>
        </div>
      )}

      <AdminPrompt
        open={catPromptOpen}
        title="Add New Category"
        placeholder="Category name"
        onCancel={() => setCatPromptOpen(false)}
        onSubmit={handleAddCategorySubmit}
      />
    </section>
  );
}

export default AdminProducts;
