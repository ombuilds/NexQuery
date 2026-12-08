import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";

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
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-ink">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-surface-1 text-primary">
            <Sparkles size={19} />
          </div>

          <h1 className="text-[22px] font-semibold tracking-[-0.03em]">
            Nex<span className="text-primary">Query</span>
          </h1>

          <p className="mt-2 text-[12.5px] text-ink-subtle">
            Create your workspace and start exploring data.
          </p>
        </div>

        <form
          onSubmit={handleSignup}
          className="panel p-6"
        >
          <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
            Create account
          </h2>

          <p className="mt-1 text-[12px] text-ink-subtle">
            Get started with NexQuery.
          </p>

          <label className="mt-6 block text-[12px] font-medium text-ink-muted">
            Full name
          </label>

          <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-hairline bg-canvas px-3 transition focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
            <User size={16} className="text-ink-tertiary" />
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              required
              minLength={2}
              className="w-full bg-transparent py-2.5 text-[13px] text-ink outline-none placeholder:text-ink-tertiary"
            />
          </div>

          <label className="mt-4 block text-[12px] font-medium text-ink-muted">
            Email address
          </label>

          <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-hairline bg-canvas px-3 transition focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
            <Mail size={16} className="text-ink-tertiary" />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full bg-transparent py-2.5 text-[13px] text-ink outline-none placeholder:text-ink-tertiary"
            />
          </div>

          <label className="mt-4 block text-[12px] font-medium text-ink-muted">
            Password
          </label>

          <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-hairline bg-canvas px-3 transition focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
            <Lock size={16} className="text-ink-tertiary" />
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
              minLength={8}
              className="w-full bg-transparent py-2.5 text-[13px] text-ink outline-none placeholder:text-ink-tertiary"
            />
          </div>

          <p className="mt-2 text-[11px] text-ink-tertiary">
            Use at least 8 characters.
          </p>

          {error && (
            <p className="mt-4 rounded-lg border border-danger/20 bg-danger/10 p-3 text-[12px] text-[#ff7b72]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:bg-primary-hover disabled:opacity-40"
          >
            {loading ? "Creating account..." : "Create account"}
            {!loading && <ArrowRight size={15} />}
          </button>

          <p className="mt-5 text-center text-[12px] text-ink-subtle">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-primary-hover hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-[11px] text-ink-tertiary">
          Powered by NexQuery AI
        </p>
      </div>
    </div>
  );
}
