export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col justify-between px-5 py-6">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Local-first PWA
          </p>
          <h1 className="text-lg font-medium tracking-tight text-[var(--text-primary)]">
            Mosslight
          </h1>
        </div>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--accent-moss)]">
          Local only
        </span>
      </header>

      <section className="my-auto flex flex-col items-center gap-4 text-center">
        <div className="flex h-36 w-36 items-center justify-center rounded-full border border-[var(--accent-moss)]/30 bg-[var(--bg-surface)] shadow-[0_0_50px_rgba(107,144,128,0.14)]">
          <div className="h-14 w-14 rounded-full bg-[var(--accent-amber)]/80 blur-[1px]" />
        </div>
        <p className="max-w-[28ch] text-sm leading-relaxed text-[var(--text-muted)]">
          A quiet forest companion for your inner weather. No accounts, no cloud by default.
        </p>
      </section>

      <footer className="border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--text-muted)]">
        Step 3 ready · Mobile frame active
      </footer>
    </main>
  );
}
