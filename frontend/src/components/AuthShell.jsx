import ThemeToggle from "./ThemeToggle";

export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen bg-canvas text-ink md:grid md:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-auth-panel text-auth-ink md:flex md:flex-col md:justify-between md:px-10 md:py-10 lg:px-12 lg:py-12 xl:px-16 xl:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(85% 65% at 100% 0%, var(--fw-auth-glow), transparent 62%)",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent 0, transparent 43px, var(--fw-auth-rule) 43px, var(--fw-auth-rule) 44px)",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-5 w-px bg-auth-accent/30 lg:left-6 xl:left-8"
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-auth-mark font-serif text-[17px] font-semibold leading-none text-auth-mark-ink">
            N
          </span>

          <span className="font-serif text-[22px] font-medium tracking-[-0.02em] text-auth-ink">
            NexQuery
          </span>
        </div>

        <div className="relative max-w-[420px]">
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-auth-accent">
            <span
              aria-hidden="true"
              className="h-px w-6 shrink-0 bg-auth-accent/50"
            />
            Field notes for your database
          </p>

          <h1 className="mt-5 font-serif text-[34px] font-medium leading-[1.04] tracking-[-0.03em] lg:text-[44px] xl:text-[52px]">
            Ask your data in{" "}
            <em className="font-normal italic text-auth-accent">
              plain English.
            </em>
          </h1>

          <p className="mt-5 max-w-[32ch] text-[14px] leading-[1.75] text-auth-muted xl:text-[15px]">
            NexQuery writes read-only SQL, checks it against your schema,
            and returns the rows in seconds.
          </p>
        </div>

        <p className="relative flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-auth-muted">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-auth-accent"
          />
          Read-only by design · MySQL
        </p>
      </aside>

      <div className="relative flex min-h-screen flex-col bg-canvas px-5 pb-8 pt-6 sm:px-8 md:px-10 md:pb-10 md:pt-8 lg:px-14 xl:px-20">
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 md:hidden">
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[4px] bg-primary font-serif text-[15px] font-semibold leading-none text-primary-ink">
                N
              </span>

              <span className="font-serif text-[21px] font-medium tracking-[-0.02em] text-ink">
                NexQuery
              </span>
            </div>

            <ThemeToggle className="ml-auto" />
          </div>

          <div className="flex flex-1 flex-col justify-center py-10 md:py-12">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
