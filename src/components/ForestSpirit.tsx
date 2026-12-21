"use client";

import type { SpiritMood, SpiritReaction } from "@/db/schema";

interface ForestSpiritProps {
  mood: SpiritMood;
  reaction: SpiritReaction;
  name: string;
}

const REACTION_CLASS: Record<SpiritReaction, string> = {
  idle: "anim-spirit-idle",
  backflip: "anim-spirit-backflip",
  frontflip: "anim-spirit-frontflip",
  hop: "anim-spirit-hop",
  spin: "anim-spirit-spin",
  nostalgia_wave: "anim-spirit-nostalgia",
  support_glow: "anim-spirit-support",
  clean_brush: "anim-spirit-clean",
};

const MOOD_GLOW: Record<SpiritMood, string> = {
  luminous: "shadow-[0_0_64px_rgba(212,163,115,0.28)] border-[var(--accent-amber)]/50",
  calm: "shadow-[0_0_52px_rgba(107,144,128,0.22)] border-[var(--accent-moss)]/45",
  misty: "shadow-[0_0_40px_rgba(152,166,158,0.14)] border-[var(--text-muted)]/35",
  dormant: "shadow-[0_0_24px_rgba(107,144,128,0.08)] border-[var(--border-subtle)]",
};

const MOOD_LABEL: Record<SpiritMood, string> = {
  luminous: "Luminous · Steady warmth",
  calm: "Calm · Even breath",
  misty: "Misty · Heavy air",
  dormant: "Dormant · Resting in the dark",
};

export function ForestSpirit({ mood, reaction, name }: ForestSpiritProps) {
  const animClass = REACTION_CLASS[reaction];
  const glowClass = MOOD_GLOW[mood];

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        key={`${reaction}-${mood}`}
        className={`relative flex h-44 w-44 items-center justify-center rounded-full border bg-[var(--bg-surface)] transition-colors duration-500 ${glowClass} ${animClass}`}
        aria-label={`${name} spirit`}
      >
        <svg viewBox="0 0 160 160" className="h-36 w-36" role="img" aria-hidden="true">
          <defs>
            <radialGradient id="mossCore" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#d4a373" stopOpacity={mood === "dormant" ? "0.45" : "0.92"} />
              <stop offset="55%" stopColor="#6b9080" stopOpacity={mood === "misty" ? "0.55" : "0.78"} />
              <stop offset="100%" stopColor="#1a221f" stopOpacity="0.1" />
            </radialGradient>
          </defs>

          <circle cx="80" cy="82" r="46" fill="url(#mossCore)" />

          <path
            d="M36 96 C48 64, 112 64, 124 96 C112 116, 48 116, 36 96 Z"
            fill="#131917"
            fillOpacity="0.55"
          />

          {reaction === "support_glow" ? (
            <>
              <path d="M58 78 Q65 84 72 78" stroke="#e6ece8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M88 78 Q95 84 102 78" stroke="#e6ece8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="65" cy="76" r="4.5" fill="#e6ece8" />
              <circle cx="95" cy="76" r="4.5" fill="#e6ece8" />
            </>
          )}

          <path
            d="M66 40 Q80 22 94 40"
            stroke="#6b9080"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="text-center">
        <p className="text-base font-medium text-[var(--text-primary)]">{name}</p>
        <p className="text-xs text-[var(--text-muted)]">{MOOD_LABEL[mood]}</p>
      </div>
    </div>
  );
}
