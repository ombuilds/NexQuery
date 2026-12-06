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
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/10 bg-[#09090b]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-xs text-zinc-500">
            {page.section} / {page.title}
          </p>
          <h2 className="mt-1 truncate text-sm font-medium text-white">
            {page.title}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[11px] text-violet-300 sm:flex">
          <Sparkles size={13} />
          AI powered
        </div>

        <div
          title={displayName}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/20 text-xs font-semibold text-violet-300"
        >
          {avatarInitial}
        </div>
      </div>
    </header>
  );
}
