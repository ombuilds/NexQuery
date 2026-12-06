import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowRight,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";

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
            Welcome back. Sign in to your workspace.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-white/10 bg-[#111116] p-7"
        >
          <h2 className="text-xl font-semibold">Sign in</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Enter your account credentials.
          </p>

          {successMessage && (
            <p className="mt-4 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
              {successMessage}
            </p>
          )}

          <label className="mt-7 block text-sm text-zinc-300">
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
              placeholder="Enter your password"
              required
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-zinc-600"
            />
          </div>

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
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight size={17} />}
          </button>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-medium text-violet-400 hover:text-violet-300"
            >
              Create account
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
