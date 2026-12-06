import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Database,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Sparkles,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/auth-context";

const navigationItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Query history", path: "/history", icon: History },
  { label: "Database", path: "/schema", icon: Database },
];

export default function Sidebar({ open = false, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let ignore = false;

    const loadHistory = async () => {
      try {
        const response = await api.get(
          "/query/history?page=1&limit=8"
        );

        if (!ignore) {
          setHistory(response.data.data || []);
        }
      } catch (error) {
        console.error("Failed to load query history:", error);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    const handleUpdate = () => {
      loadHistory();
    };

    window.addEventListener("query-history-updated", handleUpdate);

    return () => {
      ignore = true;
      window.removeEventListener("query-history-updated", handleUpdate);
    };
  }, []);

  const userName = user?.name || "User";
  const userEmail = user?.email || "Signed in";
  const avatarInitial = userName.charAt(0).toUpperCase();

  const goTo = (path) => {
    navigate(path);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
    onClose?.();
  };

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#0d0d12] px-4 py-5 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-10 flex items-center gap-3 px-2 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/30">
            <Sparkles size={19} />
          </span>

          <span className="text-xl font-semibold tracking-tight">
            Nex<span className="text-violet-400">Query</span>
          </span>
        </button>

        {/* New Query */}
        <button
          type="button"
          onClick={() => goTo("/")}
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
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => goTo(item.path)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? "bg-violet-500/10 text-violet-300"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Recent Queries */}
        <div className="mt-10 flex items-center justify-between px-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Recent queries
          </p>
        </div>

        <div className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto">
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
              <button
                key={item._id}
                type="button"
                title={item.question}
                onClick={() => goTo(`/history?queryId=${item._id}`)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
              >
                <MessageSquare
                  size={14}
                  className="shrink-0 text-violet-400"
                />

                <span className="truncate">{item.question}</span>
              </button>
            ))
          )}
        </div>

        {/* Bottom Section */}
        <div className="mt-auto border-t border-white/10 pt-4">
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-white/[0.04] p-3">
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
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
