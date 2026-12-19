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
          className="fixed inset-0 z-40 bg-overlay backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[252px] shrink-0 flex-col border-r border-hairline bg-sidebar px-4 py-5 transition-transform duration-200 md:sticky md:top-0 md:bottom-auto md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-6 flex items-center gap-2.5 px-1.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary font-serif text-[17px] font-semibold leading-none text-primary-ink">
            N
          </span>

          <span className="font-serif text-[21px] font-medium leading-none tracking-[-0.015em] text-ink">
            NexQuery
          </span>
        </button>

        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-7 flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-[13px] font-medium text-primary-ink transition hover:bg-primary-hover"
        >
          <Plus size={15} />
          New query
        </button>

        <p className="eyebrow mb-2 px-2.5">Workspace</p>

        <nav className="space-y-0.5">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => goTo(item.path)}
                className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-[13px] transition ${
                  isActive
                    ? "border-hairline bg-surface-1 text-ink shadow-[0_1px_2px_rgba(31,29,26,0.05)]"
                    : "border-transparent text-ink-subtle hover:bg-surface-1/70 hover:text-ink"
                }`}
              >
                <Icon
                  size={16}
                  className={
                    isActive ? "text-primary-text" : "text-ink-tertiary"
                  }
                />
                {item.label}
              </button>
            );
          })}
        </nav>

        <p className="eyebrow mb-2 mt-7 px-2.5">Recent</p>

        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {loading ? (
            <p className="px-2.5 py-2 text-[12px] italic text-ink-tertiary">
              Loading history...
            </p>
          ) : history.length === 0 ? (
            <p className="px-2.5 py-2 text-[12px] italic text-ink-tertiary">
              No queries yet.
            </p>
          ) : (
            history.map((item) => (
              <button
                key={item._id}
                type="button"
                title={item.question}
                onClick={() => goTo(`/history?queryId=${item._id}`)}
                className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] leading-5 text-ink-subtle transition hover:bg-surface-1/70 hover:text-ink"
              >
                <span
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    item.status === "success" ? "bg-success" : "bg-danger"
                  }`}
                />
                <span className="truncate">{item.question}</span>
              </button>
            ))
          )}
        </div>

        <div className="mt-auto border-t border-hairline pt-4">
          <div className="flex items-center gap-2.5 px-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-[13px] font-medium text-primary-text">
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

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="ml-auto rounded-full p-2 text-ink-tertiary transition hover:bg-surface-1 hover:text-ink"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
