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
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-60 shrink-0 flex-col border-r border-hairline bg-canvas px-3 py-4 transition-transform duration-200 lg:sticky lg:top-0 lg:bottom-auto lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-8 flex items-center gap-2.5 px-2 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface-1 text-primary">
            <Sparkles size={16} />
          </span>

          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            Nex<span className="text-primary">Query</span>
          </span>
        </button>

        {/* New Query */}
        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-7 flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:bg-primary-hover"
        >
          <Plus size={15} />
          New query
        </button>

        {/* Workspace */}
        <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-tertiary">
          Workspace
        </p>

        <nav className="space-y-0.5">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => goTo(item.path)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition ${
                  isActive
                    ? "bg-surface-2 text-ink"
                    : "text-ink-subtle hover:bg-surface-1 hover:text-ink"
                }`}
              >
                <Icon
                  size={16}
                  className={isActive ? "text-primary" : "text-ink-tertiary"}
                />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Recent Queries */}
        <div className="mt-8 flex items-center justify-between px-2">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-tertiary">
            Recent queries
          </p>
        </div>

        <div className="mt-2 min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {loading ? (
            <p className="px-2 py-2 text-[11px] text-ink-tertiary">
              Loading history...
            </p>
          ) : history.length === 0 ? (
            <p className="px-2 py-2 text-[11px] text-ink-tertiary">
              No queries yet.
            </p>
          ) : (
            history.map((item) => (
              <button
                key={item._id}
                type="button"
                title={item.question}
                onClick={() => goTo(`/history?queryId=${item._id}`)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] text-ink-subtle transition hover:bg-surface-1 hover:text-ink"
              >
                <MessageSquare
                  size={13}
                  className="shrink-0 text-ink-tertiary"
                />

                <span className="truncate">{item.question}</span>
              </button>
            ))
          )}
        </div>

        {/* Bottom Section */}
        <div className="mt-auto border-t border-hairline pt-3">
          <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-hairline bg-surface-1 p-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface-2 text-[11px] font-medium text-ink-muted">
              {avatarInitial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium text-ink">
                {userName}
              </p>

              <p className="truncate text-[11px] text-ink-tertiary">
                {userEmail}
              </p>
            </div>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] text-ink-subtle transition hover:bg-danger/10 hover:text-[#ff7b72]"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
