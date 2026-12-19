import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";

import AuthShell from "../components/AuthShell";
import api from "../services/api";

export default function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", form);

      navigate("/login", {
        replace: true,
        state: {
          message:
            "Account created successfully. Please sign in.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <p className="eyebrow">Get started</p>

      <h2 className="mt-2 font-serif text-[32px] font-medium leading-tight tracking-[-0.02em] text-ink">
        Create account
      </h2>

      <p className="mt-2 text-[13.5px] leading-6 text-ink-subtle">
        Start asking your database questions in plain English.
      </p>

      <form onSubmit={handleSignup} className="mt-7">
        <label
          htmlFor="signup-name"
          className="block text-[12.5px] font-medium text-ink-muted"
        >
          Full name
        </label>

        <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-hairline bg-surface-1 px-3.5 transition focus-within:border-primary-focus/70 focus-within:ring-4 focus-within:ring-accent-soft">
          <User size={16} className="text-ink-tertiary" />

          <input
            id="signup-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            required
            minLength={2}
            className="w-full bg-transparent py-3 text-[14px] text-ink outline-none placeholder:text-ink-tertiary"
          />
        </div>

        <label
          htmlFor="signup-email"
          className="mt-5 block text-[12.5px] font-medium text-ink-muted"
        >
          Email address
        </label>

        <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-hairline bg-surface-1 px-3.5 transition focus-within:border-primary-focus/70 focus-within:ring-4 focus-within:ring-accent-soft">
          <Mail size={16} className="text-ink-tertiary" />

          <input
            id="signup-email"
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
          htmlFor="signup-password"
          className="mt-5 block text-[12.5px] font-medium text-ink-muted"
        >
          Password
        </label>

        <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-hairline bg-surface-1 px-3.5 transition focus-within:border-primary-focus/70 focus-within:ring-4 focus-within:ring-accent-soft">
          <Lock size={16} className="text-ink-tertiary" />

          <input
            id="signup-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a password"
            required
            minLength={8}
            className="w-full bg-transparent py-3 text-[14px] text-ink outline-none placeholder:text-ink-tertiary"
          />
        </div>

        <p className="mt-2 text-[11.5px] text-ink-tertiary">
          Use at least 8 characters.
        </p>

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
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="mt-6 text-center text-[12.5px] text-ink-subtle">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-primary-text underline-offset-4 hover:underline"
          >
            Sign in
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
