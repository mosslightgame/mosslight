"use client";

import { useEffect, useState } from "react";
import { ForestSpirit } from "@/components/ForestSpirit";
import { BottomNav, type ActiveTab } from "@/components/BottomNav";
import { JournalView } from "@/components/JournalView";
import { playSpiritCue, triggerSpiritHaptic } from "@/audio/spiritCue";
import {
  db,
  DEFAULT_SPIRIT_STATE,
  getOrInitSpiritState,
  type SpiritMood,
  type SpiritReaction,
  type SpiritState,
} from "@/db/schema";

const REACTION_TESTS: { label: string; reaction: SpiritReaction; mood: SpiritMood }[] = [
  { label: "Joy · Backflip", reaction: "backflip", mood: "luminous" },
  { label: "Play · Frontflip", reaction: "frontflip", mood: "luminous" },
  { label: "Nostalgia · Wave", reaction: "nostalgia_wave", mood: "calm" },
  { label: "Heavy · Support", reaction: "support_glow", mood: "misty" },
];

export default function HomePage() {
  const [state, setState] = useState<SpiritState>(DEFAULT_SPIRIT_STATE);
  const [reaction, setReaction] = useState<SpiritReaction>("idle");
  const [activeTab, setActiveTab] = useState<ActiveTab>("sanctuary");

  useEffect(() => {
    let active = true;
    getOrInitSpiritState()
      .then((loaded) => {
        if (active) {
          setState(loaded);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const applySpiritSignal = (
    nextReaction: SpiritReaction,
    nextMood: SpiritMood,
    feedDelta = 0
  ) => {
    setState((prev) => {
      const updated: SpiritState = {
        ...prev,
        mood: nextMood,
        feedCount: prev.feedCount + feedDelta,
      };
      db.spirit.put(updated).catch(() => {});
      return updated;
    });
    setReaction(nextReaction);
    playSpiritCue(nextReaction, state.soundEnabled);
    triggerSpiritHaptic(nextReaction, state.hapticsEnabled);

    window.setTimeout(() => {
      setReaction("idle");
    }, 1600);
  };

  const toggleMode = () => {
    setState((prev) => {
      const nextMode = prev.mode === "story" ? "drift" : "story";
      const updated: SpiritState = { ...prev, mode: nextMode };
      db.spirit.put(updated).catch(() => {});
      return updated;
    });
  };

  return (
    <main className="flex flex-1 flex-col justify-between overflow-hidden">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            {state.mode === "story" ? "Story Mode · Hollowfolk" : "Drift Mode · Free-Grove"}
          </p>
          <h1 className="text-lg font-medium tracking-tight text-[var(--text-primary)]">
            Mosslight
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--accent-amber)]"
          >
            {state.mode === "story" ? "Story" : "Drift"}
          </button>
          <button
            type="button"
            onClick={() =>
              setState((prev) => {
                const updated = { ...prev, soundEnabled: !prev.soundEnabled };
                db.spirit.put(updated).catch(() => {});
                return updated;
              })
            }
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--accent-moss)]"
          >
            {state.soundEnabled ? "Audio" : "Mute"}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        {activeTab === "sanctuary" && (
          <section className="flex min-h-full flex-col items-center justify-center gap-6">
            <ForestSpirit mood={state.mood} reaction={reaction} name={state.name} />

            <div className="flex gap-4 text-xs text-[var(--text-muted)]">
              <span>Feeds: {state.feedCount}</span>
              <span>·</span>
              <span>Resonance: {state.resonance}</span>
            </div>

            <div className="grid w-full grid-cols-2 gap-2">
              {REACTION_TESTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => applySpiritSignal(item.reaction, item.mood, 0)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] transition hover:border-[var(--accent-moss)]/60"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === "journal" && <JournalView onSpiritSignal={applySpiritSignal} />}

        {activeTab === "care" && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">Care & Grove</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Clean, Play (Lantern Thread), Gather, and Listen/Watch/Read arrive in Step 7.
            </p>
          </section>
        )}

        {activeTab === "lore" && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-amber)]">
              Arc I · Hollowfolk
            </p>
            <h2 className="mt-1 text-base font-medium text-[var(--text-primary)]">
              Chapter 1: The First Moss
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              Light gathers in the roots before anyone remembers how to name it. The Hollowfolk left
              no commands behind—only quiet marks in the bark for whoever listens without haste.
            </p>
          </section>
        )}
      </div>

      <BottomNav active={activeTab} onChange={setActiveTab} />
    </main>
  );
}
