"use client";

import { useEffect, useState } from "react";
import { ForestSpirit } from "@/components/ForestSpirit";
import { playSpiritCue, triggerSpiritHaptic } from "@/audio/spiritCue";
import {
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

  const triggerPreview = (nextReaction: SpiritReaction, nextMood: SpiritMood) => {
    setState((prev) => ({ ...prev, mood: nextMood }));
    setReaction(nextReaction);
    playSpiritCue(nextReaction, state.soundEnabled);
    triggerSpiritHaptic(nextReaction, state.hapticsEnabled);

    window.setTimeout(() => {
      setReaction("idle");
    }, 1500);
  };

  return (
    <main className="flex flex-1 flex-col justify-between px-5 py-6">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Sanctuary · {state.mode === "story" ? "Story" : "Drift"}
          </p>
          <h1 className="text-lg font-medium tracking-tight text-[var(--text-primary)]">
            Mosslight
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
          }
          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--accent-moss)]"
        >
          {state.soundEnabled ? "Audio on" : "Muted"}
        </button>
      </header>

      <section className="my-auto flex flex-col items-center gap-6">
        <ForestSpirit mood={state.mood} reaction={reaction} name={state.name} />

        <div className="grid w-full grid-cols-2 gap-2">
          {REACTION_TESTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => triggerPreview(item.reaction, item.mood)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] transition hover:border-[var(--accent-moss)]/60"
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--text-muted)]">
        Local-first · Non-verbal feedback only
      </footer>
    </main>
  );
}
