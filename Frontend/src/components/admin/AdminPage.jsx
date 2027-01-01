import { useState, useEffect, useCallback } from "react";
import {
  Package,
  ListTree,
  LogOut,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { getAdminToken, clearAdminToken } from "../../api/adminApi";
import AdminLogin from "./AdminLogin";
import AdminProducts from "./AdminProducts";
import AdminCategories from "./AdminCategories";
import "./Admin.css";

import { Link } from "react-router-dom";
import { Store } from "lucide-react"; // lucide-react wali list me add karo

function AdminPage() {
  const [token, setToken] = useState(() => getAdminToken());
  const [activeTab, setActiveTab] = useState("products");
  const [loginNotice, setLoginNotice] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleLoginSuccess = useCallback(
    (nextToken) => {
      setToken(nextToken);
      setLoginNotice("");
      setActiveTab("products");
      showToast("success", "Logged in successfully.");
    },
    [showToast],
  );

  const handleLogout = useCallback(() => {
    clearAdminToken();
    setToken("");
    setLoginNotice("");
    setToast(null);
  }, []);

  const handleUnauthorized = useCallback(() => {
    clearAdminToken();
    setToken("");
    setLoginNotice("Your session has expired. Please log in again.");
  }, []);

  if (!token) {
    return (
      <main className="admin-page">
        <AdminLogin
          onLoginSuccess={handleLoginSuccess}
          initialError={loginNotice}
        />
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <div className="admin-sidebar-header">
            <span className="admin-sidebar-eyebrow">AstroSanatani</span>
            <h2>Admin Panel</h2>
          </div>

          <nav className="admin-sidebar-nav">
            <button
              type="button"
              className={`admin-nav-item ${
                activeTab === "products" ? "active" : ""
              }`}
              onClick={() => setActiveTab("products")}>
              <Package size={18} aria-hidden="true" />
              <span>Products</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${
                activeTab === "categories" ? "active" : ""
              }`}
              onClick={() => setActiveTab("categories")}>
              <ListTree size={18} aria-hidden="true" />
              <span>Categories</span>
            </button>

            <Link to="/" className="admin-nav-item view-store">
              <Store size={18} aria-hidden="true" />
              <span>View Store</span>
            </Link>

            <button
              type="button"
              className="admin-nav-item logout"
              onClick={handleLogout}>
              <LogOut size={18} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className="admin-main">
          {activeTab === "products" ? (
            <AdminProducts
              onNotify={showToast}
              onUnauthorized={handleUnauthorized}
            />
          ) : (
            <AdminCategories
              onNotify={showToast}
              onUnauthorized={handleUnauthorized}
            />
          )}
        </div>
      </div>

      {toast && (
        <div
          className={`admin-toast ${
            toast.type === "error" ? "admin-toast-error" : "admin-toast-success"
          }`}
          role="status"
          aria-live="polite">
          {toast.type === "error" ? (
            <AlertCircle size={17} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={17} aria-hidden="true" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            className="admin-toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification">
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}

export default AdminPage;
