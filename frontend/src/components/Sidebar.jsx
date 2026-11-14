
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  History,
  Database,
  Settings,
  Sparkles,
  Plus,
  ChevronDown,
  MessageSquare,
  LogOut,
} from "lucide-react";

import api from "../services/api";

export default function Sidebar() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const fetchHistory = async () => {
    try {
      const response = await api.get(
        "/query/history?page=1&limit=10"
      );

      setHistory(response.data.data || []);
    } catch (error) {
      console.error("Failed to load query history:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get("/auth/profile");
      setProfile(response.data.user);
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  };

  useEffect(() => {
    fetchHistory();
    fetchProfile();

    window.addEventListener(
      "query-history-updated",
      fetchHistory
    );

    return () => {
      window.removeEventListener(
        "query-history-updated",
        fetchHistory
      );
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("nexquery_token");
    navigate("/login", { replace: true });
  };

  const isDashboard = location.pathname === "/";
  const isHistory = location.pathname === "/history";

  const userName = profile?.name || "User";
  const userEmail = profile?.email || "Loading profile...";
  const avatarInitial = userName.charAt(0).toUpperCase();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#0d0d12] px-4 py-5">

      {/* Logo */}
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/30">
          <Sparkles size={19} />
        </div>

        <span className="text-xl font-semibold tracking-tight">
          Nex<span className="text-violet-400">Query</span>
        </span>
      </div>

      {/* New Query */}
      <button
        onClick={() => navigate("/")}
        className="mb-8 flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium transition hover:bg-violet-500"
      >
        <Plus size={17} />
        New query
      </button>

      {/* Workspace */}
      <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
        Workspace
      </p>

      <nav className="space-y-1">
        <button
          onClick={() => navigate("/")}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
            isDashboard
              ? "bg-violet-500/10 text-violet-300"
              : "text-zinc-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>

        <button
          onClick={() => navigate("/history")}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
            isHistory
              ? "bg-violet-500/10 text-violet-300"
              : "text-zinc-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <History size={18} />
          Query history
        </button>

        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-600"
        >
          <Database size={18} />
          Database
        </button>
      </nav>

      {/* Recent Queries */}
      <div className="mt-10 flex items-center justify-between px-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Recent queries
        </p>

        <ChevronDown size={15} className="text-zinc-500" />
      </div>

      <div className="mt-3 space-y-1 overflow-y-auto">
        {loading ? (
          <p className="px-2 py-2 text-xs text-zinc-500">
            Loading history...
          </p>
        ) : history.length === 0 ? (
          <p className="px-2 py-2 text-xs text-zinc-500">
            No queries yet.
          </p>
        ) : (
          history.map((item) => (
            <div
              key={item._id}
              title={item.question}
              className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-zinc-400 transition hover:bg-white/5"
            >
              <MessageSquare
                size={14}
                className="shrink-0 text-violet-400"
              />

              <span className="truncate">
                {item.question}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Bottom Section */}
      <div className="mt-auto border-t border-white/10 pt-4">

        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-600"
        >
          <Settings size={18} />
          Settings
        </button>

        {/* Dynamic User Profile */}
        <div className="mt-4 flex min-w-0 items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-sm font-semibold text-violet-300">
            {avatarInitial}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {userName}
            </p>

            <p className="truncate text-xs text-zinc-500">
              {userEmail}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </aside>
  );
}
