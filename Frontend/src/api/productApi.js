const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    throw new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
  }

  return payload?.data;
}

export function fetchProducts() {
  return request("/api/products");
}

export function fetchProductById(id) {
  return request(`/api/products/${encodeURIComponent(id)}`);
}

export function fetchCategories() {
  return request("/api/categories");
}


export function resolveImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("/uploads/")) {
    return `${API_BASE}${url}`;
  }
  return url;
}
