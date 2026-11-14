
import { Bell, Command, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-[72px] items-center justify-between border-b border-white/10 px-8">
      <div>
        <p className="text-xs text-zinc-500">Workspace / Overview</p>
        <h2 className="mt-1 text-sm font-medium text-white">
          Dashboard
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 sm:flex">
          <Search size={15} className="text-zinc-500" />
          <span className="text-xs text-zinc-500">Search</span>
          <Command size={13} className="ml-3 text-zinc-500" />
          <span className="text-xs text-zinc-500">K</span>
        </div>

        <button className="rounded-lg p-2 text-zinc-400 hover:bg-white/5">
          <Bell size={18} />
        </button>

        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/20 text-xs font-semibold text-violet-300">
          O
        </div>
      </div>
    </header>
  );
}
