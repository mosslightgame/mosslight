import type { SpiritReaction } from "@/db/schema";

export function playSpiritCue(reaction: SpiritReaction, enabled: boolean) {
  if (!enabled || typeof window === "undefined") {
    return;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    return;
  }

  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  const scheduleTone = (freq: number, startOffset: number, duration: number, peakGain: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + startOffset);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + startOffset + duration);

    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (reaction) {
    case "backflip":
    case "frontflip":
      scheduleTone(329.63, 0, 0.22, 0.05);
      scheduleTone(440, 0.12, 0.28, 0.055);
      scheduleTone(587.33, 0.24, 0.35, 0.045);
      break;
    case "hop":
    case "spin":
      scheduleTone(293.66, 0, 0.22, 0.05);
      scheduleTone(392, 0.11, 0.28, 0.045);
      break;
    case "nostalgia_wave":
      scheduleTone(261.63, 0, 0.55, 0.04);
      scheduleTone(246.94, 0.28, 0.65, 0.035);
      break;
    case "support_glow":
      scheduleTone(196, 0, 0.7, 0.045);
      scheduleTone(293.66, 0.18, 0.75, 0.03);
      break;
    case "clean_brush":
      scheduleTone(523.25, 0, 0.18, 0.025);
      scheduleTone(659.25, 0.07, 0.2, 0.02);
      break;
    default:
      scheduleTone(220, 0, 0.35, 0.03);
      break;
  }

  window.setTimeout(() => {
    ctx.close().catch(() => {});
  }, 1200);
}

export function triggerSpiritHaptic(reaction: SpiritReaction, enabled: boolean) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }

  switch (reaction) {
    case "backflip":
    case "frontflip":
      navigator.vibrate([18, 45, 24]);
      break;
    case "support_glow":
      navigator.vibrate([35, 80, 35]);
      break;
    case "clean_brush":
      navigator.vibrate(12);
      break;
    default:
      navigator.vibrate(18);
      break;
  }
}
