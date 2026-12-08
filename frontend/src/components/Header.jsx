import { Menu, Sparkles } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/auth-context";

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
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-canvas/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-2 text-ink-subtle transition hover:bg-surface-1 hover:text-ink lg:hidden"
        >
          <Menu size={18} />
        </button>

        <p className="truncate text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
          {page.section}
          <span className="px-1.5 text-ink-tertiary/60">/</span>
          <span className="text-ink-muted">{page.title}</span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <div className="hidden items-center gap-1.5 rounded-full border border-hairline bg-surface-1 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-subtle sm:flex">
          <Sparkles size={12} className="text-primary" />
          AI powered
        </div>

        <div
          title={displayName}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-surface-2 text-[11px] font-medium text-ink-muted"
        >
          {avatarInitial}
        </div>
      </div>
    </header>
  );
}
