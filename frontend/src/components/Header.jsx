import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import ThemeToggle from "./ThemeToggle";

const pageLabels = {
  "/": { section: "Workspace", title: "Dashboard" },
  "/history": { section: "Workspace", title: "Query history" },
  "/schema": { section: "Workspace", title: "Database schema" },
};

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();

  const page = pageLabels[location.pathname] || {
    section: "Workspace",
    title: "NexQuery",
  };

  const displayName = user?.name || user?.email || "User";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[58px] items-center justify-between border-b border-hairline bg-canvas/90 px-4 backdrop-blur-md sm:px-6 lg:px-9">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-[4px] p-2 text-ink-subtle transition hover:bg-surface-2 hover:text-ink md:hidden"
        >
          <Menu size={18} />
        </button>

        <p className="flex min-w-0 items-baseline gap-2 truncate">
          <span className="text-[12px] text-ink-subtle">
            {page.section}
          </span>
          <span className="text-[12px] text-ink-tertiary">/</span>
          <span className="truncate font-serif text-[17px] font-medium tracking-[-0.01em] text-ink">
            {page.title}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-[11px] font-semibold text-success-ink sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Read-only
        </span>

        <ThemeToggle />

        <div
          title={displayName}
          className="flex h-[31px] w-[31px] items-center justify-center rounded-full border border-hairline bg-accent-soft font-serif text-[12px] font-semibold text-primary-text"
        >
          {avatarInitial}
        </div>
      </div>
    </header>
  );
}
