"use client";

import { DRIFT_ECHOES, HOLLOWFOLK_CHAPTERS } from "@/data/lore";
import type { AppMode } from "@/db/schema";

interface LoreViewProps {
  mode: AppMode;
  feedCount: number;
  resonance: number;
}

export function LoreView({ mode, feedCount, resonance }: LoreViewProps) {
  return (
    <div className="flex flex-col gap-5 pb-4">
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-amber)]">
            Arc I · Hollowfolk
          </p>
          <span className="text-xs text-[var(--text-muted)]">Feeds: {feedCount}</span>
        </div>

        {HOLLOWFOLK_CHAPTERS.map((chapter) => {
          const unlocked = feedCount >= chapter.unlockFeeds;
          return (
            <article
              key={chapter.id}
              className={`rounded-2xl border p-4 ${
                unlocked
                  ? "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  : "border-[var(--border-subtle)]/50 bg-[var(--bg-frame)] opacity-70"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-[var(--text-primary)]">
                  Ch. {chapter.id} · {chapter.title}
                </h2>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {unlocked ? "Unlocked" : `${chapter.unlockFeeds} feeds`}
                </span>
              </div>
              {unlocked ? (
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {chapter.body}
                </p>
              ) : (
                <p className="mt-2 text-xs italic text-[var(--text-muted)]">
                  Still resting in the roots.
                </p>
              )}
            </article>
          );
        })}
      </section>

      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-moss)]">
            Drift Echoes {mode === "drift" ? "· Active" : ""}
          </p>
          <span className="text-xs text-[var(--text-muted)]">Resonance: {resonance}</span>
        </div>

        {DRIFT_ECHOES.map((echo) => {
          const unlocked = resonance >= echo.unlockResonance;
          return (
            <article
              key={echo.id}
              className={`rounded-2xl border p-4 ${
                unlocked
                  ? "border-[var(--accent-moss)]/35 bg-[var(--bg-surface)]"
                  : "border-[var(--border-subtle)]/50 bg-[var(--bg-frame)] opacity-70"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">{echo.title}</h3>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {unlocked ? "Gathered" : `${echo.unlockResonance} res`}
                </span>
              </div>
              {unlocked ? (
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {echo.body}
                </p>
              ) : (
                <p className="mt-2 text-xs italic text-[var(--text-muted)]">
                  Faint resonance needed.
                </p>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
