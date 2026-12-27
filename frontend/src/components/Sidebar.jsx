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
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[248px] shrink-0 flex-col border-r border-hairline bg-sidebar px-3.5 pb-4 pt-5 transition-transform duration-200 md:sticky md:top-0 md:bottom-auto md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => goTo("/")}
          className="mb-5 flex items-center gap-2.5 px-2 text-left"
        >
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[4px] bg-primary font-serif text-[15px] font-semibold leading-none text-primary-ink">
            N
          </span>

          <span className="font-serif text-[21px] font-medium leading-none tracking-[-0.02em] text-ink">
            NexQuery
          </span>
        </button>

        <button
          type="button"
          onClick={() => goTo("/")}
          className="btn-primary mb-6 w-full py-2.5"
        >
          <Plus size={14} />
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
                aria-current={isActive ? "page" : undefined}
                className={`group flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-left text-[13px] transition ${
                  isActive
                    ? "bg-transparent font-semibold text-ink"
                    : "font-medium text-ink-subtle hover:bg-surface-1/60 hover:text-ink"
                }`}
              >
                <Icon
                  size={15}
                  strokeWidth={1.8}
                  className={
                    isActive
                      ? "text-primary-text"
                      : "text-ink-tertiary group-hover:text-ink-subtle"
                  }
                />
                {item.label}

                {isActive && (
                  <span
                    aria-hidden="true"
                    className="ml-auto h-[5px] w-[5px] shrink-0 rounded-full bg-primary"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <p className="eyebrow mb-2 mt-6 px-2.5">Recent</p>

        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {loading ? (
            <p className="px-2.5 py-2 font-serif text-[12px] italic text-ink-tertiary">
              Loading history...
            </p>
          ) : history.length === 0 ? (
            <p className="px-2.5 py-2 font-serif text-[12px] italic text-ink-tertiary">
              No queries yet.
            </p>
          ) : (
            history.map((item) => (
              <button
                key={item._id}
                type="button"
                title={item.question}
                onClick={() => goTo(`/history?queryId=${item._id}`)}
                className="flex w-full items-start gap-2 rounded-[4px] px-2.5 py-1.5 text-left text-[12px] leading-[1.45] text-ink-subtle transition hover:bg-surface-1/60 hover:text-ink"
              >
                <span
                  className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${
                    item.status === "success" ? "bg-success" : "bg-danger"
                  }`}
                />
                <span className="line-clamp-2">{item.question}</span>
              </button>
            ))
          )}
        </div>

        <div className="mt-auto border-t border-hairline pt-3.5">
          <div className="flex items-center gap-2.5 px-1.5">
            <div className="flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-[12px] font-semibold text-primary-text">
              {avatarInitial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-ink">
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
              className="ml-auto rounded-[4px] p-1.5 text-ink-tertiary transition hover:bg-surface-1 hover:text-ink"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
