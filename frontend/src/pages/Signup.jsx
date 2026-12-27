import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Lock, Mail, User } from "lucide-react";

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
      <p className="eyebrow text-primary-text">Get started</p>

      <h2 className="mt-2.5 font-serif text-[38px] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[40px]">
        Create account
      </h2>

      <p className="mt-3 text-[14px] leading-[1.65] text-ink-muted">
        Start asking your database questions in plain English.
      </p>

      <form onSubmit={handleSignup} className="mt-8">
        <label htmlFor="signup-name" className="eyebrow block">
          Full name
        </label>

        <div className="field-line group mt-1.5">
          <User
            size={15}
            className="shrink-0 text-ink-tertiary transition-colors group-focus-within:text-primary-text"
          />

          <input
            id="signup-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            required
            minLength={2}
          />
        </div>

        <label htmlFor="signup-email" className="eyebrow mt-5 block">
          Email address
        </label>

        <div className="field-line group mt-1.5">
          <Mail
            size={15}
            className="shrink-0 text-ink-tertiary transition-colors group-focus-within:text-primary-text"
          />

          <input
            id="signup-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-3">
          <label htmlFor="signup-password" className="eyebrow block">
            Password
          </label>

          <span className="text-[11px] text-ink-tertiary">
            At least 8 characters
          </span>
        </div>

        <div className="field-line group mt-1.5">
          <Lock
            size={15}
            className="shrink-0 text-ink-tertiary transition-colors group-focus-within:text-primary-text"
          />

          <input
            id="signup-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a password"
            required
            minLength={8}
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
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="mt-6 text-center text-[12.5px] text-ink-subtle">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            Sign in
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
