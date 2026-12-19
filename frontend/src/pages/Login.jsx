import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Lock, Mail } from "lucide-react";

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
      <p className="eyebrow">Welcome back</p>

      <h2 className="mt-2 font-serif text-[32px] font-medium leading-tight tracking-[-0.02em] text-ink">
        Sign in
      </h2>

      <p className="mt-2 text-[13.5px] leading-6 text-ink-subtle">
        Pick up where you left off in your workspace.
      </p>

      {successMessage && (
        <p className="mt-5 rounded-xl border border-success/25 bg-success-soft p-3.5 text-[12.5px] leading-6 text-success-ink">
          {successMessage}
        </p>
      )}

      <form onSubmit={handleLogin} className="mt-7">
        <label
          htmlFor="login-email"
          className="block text-[12.5px] font-medium text-ink-muted"
        >
          Email address
        </label>

        <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-hairline bg-surface-1 px-3.5 transition focus-within:border-primary-focus/70 focus-within:ring-4 focus-within:ring-accent-soft">
          <Mail size={16} className="text-ink-tertiary" />

          <input
            id="login-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="w-full bg-transparent py-3 text-[14px] text-ink outline-none placeholder:text-ink-tertiary"
          />
        </div>

        <label
          htmlFor="login-password"
          className="mt-5 block text-[12.5px] font-medium text-ink-muted"
        >
          Password
        </label>

        <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-hairline bg-surface-1 px-3.5 transition focus-within:border-primary-focus/70 focus-within:ring-4 focus-within:ring-accent-soft">
          <Lock size={16} className="text-ink-tertiary" />

          <input
            id="login-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
            className="w-full bg-transparent py-3 text-[14px] text-ink outline-none placeholder:text-ink-tertiary"
          />
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-danger/25 bg-danger-soft p-3.5 text-[12.5px] leading-6 text-danger-ink">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center rounded-xl bg-primary py-3 text-[13.5px] font-medium text-primary-ink transition hover:bg-primary-hover disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="mt-6 text-center text-[12.5px] text-ink-subtle">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-primary-text underline-offset-4 hover:underline"
          >
            Create account
          </Link>
        </p>
      </form>

      <p className="mt-8 flex items-center justify-center gap-1.5 text-[11.5px] text-ink-tertiary">
        <Lock size={12} />
        Read-only SQL. Your database is never modified.
      </p>
    </AuthShell>
  );
}
