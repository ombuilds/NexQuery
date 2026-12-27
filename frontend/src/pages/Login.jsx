import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AlertCircle, CheckCircle2, Lock, Mail } from "lucide-react";

import AuthShell from "../components/AuthShell";
import api from "../services/api";
import { useAuth } from "../context/auth-context";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message;

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", form);
      const token = response.data.token;

      if (!token) {
        throw new Error(
          "Login succeeded but no token was received."
        );
      }

      login(token, response.data.user);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <p className="eyebrow text-primary-text">Welcome back</p>

      <h2 className="mt-2.5 font-serif text-[38px] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[40px]">
        Sign in
      </h2>

      <p className="mt-3 text-[14px] leading-[1.65] text-ink-muted">
        Pick up where you left off in your workspace.
      </p>

      {successMessage && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 border-l-2 border-success bg-success-soft/60 px-4 py-3 text-[12.5px] leading-6 text-success-ink"
        >
          <CheckCircle2 size={15} className="mt-[5px] shrink-0" />
          <p>{successMessage}</p>
        </div>
      )}

      <form onSubmit={handleLogin} className="mt-8">
        <label htmlFor="login-email" className="eyebrow block">
          Email address
        </label>

        <div className="field-line group mt-1.5">
          <Mail
            size={15}
            className="shrink-0 text-ink-tertiary transition-colors group-focus-within:text-primary-text"
          />

          <input
            id="login-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </div>

        <label htmlFor="login-password" className="eyebrow mt-5 block">
          Password
        </label>

        <div className="field-line group mt-1.5">
          <Lock
            size={15}
            className="shrink-0 text-ink-tertiary transition-colors group-focus-within:text-primary-text"
          />

          <input
            id="login-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 border-l-2 border-danger bg-danger-soft/50 px-4 py-3 text-[12.5px] leading-6 text-danger-ink"
          >
            <AlertCircle size={15} className="mt-[5px] shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary mt-7 w-full py-3.5 text-[13px]"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="mt-6 text-center text-[12.5px] text-ink-subtle">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            Create account
          </Link>
        </p>
      </form>

      <p className="mt-8 flex items-center justify-center gap-2 border-t border-hairline pt-4 text-[11.5px] text-ink-tertiary">
        <Lock size={12} />
        Read-only SQL. Your database is never modified.
      </p>
    </AuthShell>
  );
}
