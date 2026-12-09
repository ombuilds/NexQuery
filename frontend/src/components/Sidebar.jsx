import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Database,
  History,
  LayoutDashboard,
  LogOut,
  Plus,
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
        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-6 flex items-center gap-2.5 px-1.5 text-left"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[12px] font-semibold text-white">
            N
          </span>

          <span className="text-[14px] font-semibold tracking-[-0.02em] text-ink">
            NexQuery
          </span>
        </button>

        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-6 flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[12.5px] font-medium text-white transition hover:bg-primary-hover"
        >
          <Plus size={14} />
          New query
        </button>

        <p className="mb-1.5 px-2 text-[11px] text-ink-tertiary">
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
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] transition ${
                  isActive
                    ? "bg-surface-2 text-ink"
                    : "text-ink-subtle hover:bg-surface-1 hover:text-ink"
                }`}
              >
                <Icon
                  size={15}
                  className={isActive ? "text-primary" : "text-ink-tertiary"}
                />
                {item.label}
              </button>
            );
          })}
        </nav>

        <p className="mb-1.5 mt-6 px-2 text-[11px] text-ink-tertiary">
          Recent
        </p>

        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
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
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] text-ink-subtle transition hover:bg-surface-1 hover:text-ink"
              >
                <span className="h-1 w-1 shrink-0 rounded-full bg-hairline-tertiary" />
                <span className="truncate">{item.question}</span>
              </button>
            ))
          )}
        </div>

        <div className="mt-auto border-t border-hairline pt-3">
          <div className="flex items-center gap-2.5 px-1.5 py-1.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[10.5px] font-medium text-ink-muted">
              {avatarInitial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-ink">
                {userName}
              </p>

              <p className="truncate text-[10.5px] text-ink-tertiary">
                {userEmail}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="ml-auto rounded-md p-1.5 text-ink-tertiary transition hover:bg-surface-1 hover:text-ink"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
