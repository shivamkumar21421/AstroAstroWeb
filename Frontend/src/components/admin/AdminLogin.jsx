import { useState } from "react";
import { ShieldCheck, AlertCircle, Loader2 } from "lucide-react";
import { loginAdmin, setAdminToken } from "../../api/adminApi";

function AdminLogin({ onLoginSuccess, initialError = "" }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      const data = await loginAdmin({
        username: username.trim(),
        password,
      });

      if (!data?.token) {
        throw new Error("Server did not return a login token.");
      }

      setAdminToken(data.token);
      onLoginSuccess(data.token);
    } catch (err) {
      setError(err.message || "Invalid username or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <div className="admin-login-emblem">
            <ShieldCheck size={26} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h1>Admin Sign In</h1>
          <p>AstroSanatani Lifestyle Dashboard</p>
        </div>

        <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="admin-alert admin-alert-error" role="alert">
              <span className="admin-alert-content">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </span>
            </div>
          )}

          <div className="admin-field">
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              disabled={loading}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="admin-btn admin-btn-primary admin-login-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="admin-spinner" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
