const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const TOKEN_KEY = "astrosanatani_admin_token";

export function getAdminToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAdminToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Ignore storage quota/access errors
  }
}

export function clearAdminToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage access errors
  }
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAdminToken();
    if (!token) {
      const error = new Error("Authentication required. Please log in.");
      error.status = 401;
      throw error;
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Unable to reach the server at ${API_BASE}. Make sure the backend is running.`
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const message =
      payload?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload?.data;
}

// Auth
export function loginAdmin({ username, password }) {
  return request("/api/admin/login", {
    method: "POST",
    body: { username, password },
  });
}

// Products
export function fetchProducts() {
  return request("/api/products");
}

export function createProduct(productData) {
  return request("/api/products", {
    method: "POST",
    body: productData,
    auth: true,
  });
}

export function updateProduct(mongoId, productData) {
  return request(`/api/products/${mongoId}`, {
    method: "PUT",
    body: productData,
    auth: true,
  });
}

export function deleteProduct(mongoId) {
  return request(`/api/products/${mongoId}`, {
    method: "DELETE",
    auth: true,
  });
}

export function resolveAdminImageUrl(url) {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("/uploads/")) {
    return `${API_BASE}${trimmed}`;
  }
  return trimmed;
}

export async function uploadProductImage(file) {
  const token = getAdminToken();
  if (!token) {
    const error = new Error("Authentication required. Please log in.");
    error.status = 401;
    throw error;
  }

  const formData = new FormData();
  formData.append("image", file);

  let response;
  try {
    response = await fetch(`${API_BASE}/api/admin/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
  } catch {
    throw new Error(
      `Unable to reach the server at ${API_BASE}. Make sure the backend is running.`
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const message =
      payload?.message || `Upload failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload?.data;
}

// Navbar Categories
export function fetchCategories() {
  return request("/api/categories");
}

export function saveCategories(orderedCategories) {
  return request("/api/categories", {
    method: "PUT",
    body: orderedCategories,
    auth: true,
  });
}

// Product Categories
export function fetchProductCategories() {
  return request("/api/product-categories");
}

export function createProductCategory(name) {
  return request("/api/product-categories", {
    method: "POST",
    body: { name },
    auth: true,
  });
}

export function deleteProductCategory(id) {
  return request(`/api/product-categories/${id}`, {
    method: "DELETE",
    auth: true,
  });
}
