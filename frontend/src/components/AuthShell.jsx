import ThemeToggle from "./ThemeToggle";

export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen bg-canvas text-ink md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-auth-panel text-auth-ink md:flex md:flex-col md:justify-between md:p-10 lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent 0, transparent 47px, var(--fw-auth-rule) 47px, var(--fw-auth-rule) 48px)",
          }}
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-auth-ink/25 bg-auth-ink/10 font-serif text-[18px] font-semibold leading-none">
            N
          </span>

          <span className="font-serif text-[22px] font-medium tracking-[-0.015em]">
            NexQuery
          </span>
        </div>

        <div className="relative max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-auth-muted">
            Field notes for your database
          </p>

          <p className="mt-5 font-serif text-[34px] font-medium leading-[1.08] tracking-[-0.02em] lg:text-[44px] xl:text-[52px]">
            Ask your data in <em className="italic">plain English.</em>
          </p>

          <p className="mt-5 max-w-sm text-[14px] leading-7 text-auth-muted xl:text-[15px]">
            NexQuery writes read-only SQL, checks it against your schema,
            and returns the rows in seconds.
          </p>
        </div>

        <p className="relative font-mono text-[10.5px] uppercase tracking-[0.16em] text-auth-muted">
          Read-only by design · MySQL
        </p>
      </aside>

      <div className="relative flex min-h-screen items-center justify-center px-5 py-14 sm:px-8 md:min-h-0">
        <ThemeToggle className="absolute right-5 top-5 sm:right-8 sm:top-6" />

        <div className="w-full max-w-[400px]">
          <div className="mb-10 flex items-center gap-2.5 md:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary font-serif text-[17px] font-semibold leading-none text-primary-ink">
              N
            </span>

            <span className="font-serif text-[21px] font-medium tracking-[-0.015em] text-ink">
              NexQuery
            </span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
