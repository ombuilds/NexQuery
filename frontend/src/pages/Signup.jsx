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
    <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-4 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/30">
            <Sparkles size={23} />
          </div>

          <h1 className="text-2xl font-semibold">
            Nex<span className="text-violet-400">Query</span>
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Create your workspace and start exploring data.
          </p>
        </div>

        <form
          onSubmit={handleSignup}
          className="rounded-2xl border border-white/10 bg-[#111116] p-7"
        >
          <h2 className="text-xl font-semibold">Create account</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Get started with NexQuery.
          </p>

          <label className="mt-6 block text-sm text-zinc-300">
            Full name
          </label>

          <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090b] px-4">
            <User size={17} className="text-zinc-500" />
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              required
              minLength={2}
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
            />
          </div>

          <label className="mt-5 block text-sm text-zinc-300">
            Email address
          </label>

          <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090b] px-4">
            <Mail size={17} className="text-zinc-500" />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
            />
          </div>

          <label className="mt-5 block text-sm text-zinc-300">
            Password
          </label>

          <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090b] px-4">
            <Lock size={17} className="text-zinc-500" />
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
              minLength={8}
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
            />
          </div>

          <p className="mt-2 text-xs text-zinc-600">
            Use at least 8 characters.
          </p>

          {error && (
            <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create account"}
            {!loading && <ArrowRight size={17} />}
          </button>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-violet-400 hover:text-violet-300"
            >
              Sign in
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-600">
          Powered by NexQuery AI
        </p>
      </div>
    </div>
  );
}
