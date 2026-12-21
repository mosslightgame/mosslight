"use client";

import { useEffect, useState } from "react";
import { db, type JournalEntry, type SpiritMood, type SpiritReaction } from "@/db/schema";

interface JournalViewProps {
  onSpiritSignal: (reaction: SpiritReaction, nextMood: SpiritMood, feedDelta: number) => void;
}

const MOOD_TAGS = ["joy", "playful", "nostalgia", "heavy", "quiet"] as const;
type MoodTag = (typeof MOOD_TAGS)[number];

function formatEntryDate(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function mapTagToReaction(tag: MoodTag): { reaction: SpiritReaction; mood: SpiritMood } {
  switch (tag) {
    case "joy":
      return { reaction: "backflip", mood: "luminous" };
    case "playful":
      return { reaction: "frontflip", mood: "luminous" };
    case "nostalgia":
      return { reaction: "nostalgia_wave", mood: "calm" };
    case "heavy":
      return { reaction: "support_glow", mood: "misty" };
    case "quiet":
    default:
      return { reaction: "hop", mood: "calm" };
  }
}

export function JournalView({ onSpiritSignal }: JournalViewProps) {
  const [slot, setSlot] = useState<"morning" | "evening">("morning");
  const [moodTag, setMoodTag] = useState<MoodTag>("quiet");
  const [body, setBody] = useState("");
  const [unloadText, setUnloadText] = useState("");
  const [unloadTag, setUnloadTag] = useState<MoodTag>("heavy");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [statusNote, setStatusNote] = useState<string>("");

  const loadEntries = async () => {
    const rows = await db.entries.orderBy("createdAt").reverse().limit(20).toArray();
    setEntries(rows);
  };

  useEffect(() => {
    let active = true;
    db.entries
      .orderBy("createdAt")
      .reverse()
      .limit(20)
      .toArray()
      .then((rows) => {
        if (active) {
          setEntries(rows);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleFeedSave = async () => {
    const trimmed = body.trim();
    if (!trimmed) {
      return;
    }
    await db.entries.add({
      createdAt: Date.now(),
      slot,
      moodTag,
      body: trimmed,
    });
    setBody("");
    const signal = mapTagToReaction(moodTag);
    onSpiritSignal(signal.reaction, signal.mood, 1);
    setStatusNote("Fed locally.");
    await loadEntries();
  };

  const handleReleaseUnload = () => {
    if (!unloadText.trim()) {
      return;
    }
    const signal = mapTagToReaction(unloadTag);
    setUnloadText("");
    onSpiritSignal(signal.reaction, signal.mood, 0);
    setStatusNote("Released (not stored).");
  };

  const handlePinUnloadToJournal = async () => {
    const trimmed = unloadText.trim();
    if (!trimmed) {
      return;
    }
    await db.entries.add({
      createdAt: Date.now(),
      slot: "pinned",
      moodTag: unloadTag,
      body: trimmed,
    });
    setUnloadText("");
    const signal = mapTagToReaction(unloadTag);
    onSpiritSignal(signal.reaction, signal.mood, 1);
    setStatusNote("Pinned to local journal.");
    await loadEntries();
  };

  return (
    <div className="flex flex-col gap-5 pb-4">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">Feed (2×/day)</h2>
          <div className="flex gap-1.5">
            {(["morning", "evening"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSlot(item)}
                className={`rounded-lg px-2.5 py-1 text-xs capitalize ${
                  slot === item
                    ? "bg-[var(--accent-moss)]/25 text-[var(--accent-moss)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <p className="mb-2 text-xs text-[var(--text-muted)]">
          {slot === "morning"
            ? "What are you carrying into today?"
            : "What stayed with you—or what can you set down?"}
        </p>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {MOOD_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setMoodTag(tag)}
              className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${
                moodTag === tag
                  ? "border-[var(--accent-amber)] text-[var(--accent-amber)]"
                  : "border-[var(--border-subtle)] text-[var(--text-muted)]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Write a short entry..."
          className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-moss)] focus:outline-none"
        />

        <button
          type="button"
          onClick={handleFeedSave}
          className="mt-3 w-full rounded-xl bg-[var(--accent-moss)]/25 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--accent-moss)]/35"
        >
          Feed spirit
        </button>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">Unloading Chamber</h2>
          <span className="text-[11px] text-[var(--text-muted)]">No AI · Sound & motion only</span>
        </div>

        <div className="mb-2 flex flex-wrap gap-1.5">
          {MOOD_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setUnloadTag(tag)}
              className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${
                unloadTag === tag
                  ? "border-[var(--accent-moss)] text-[var(--accent-moss)]"
                  : "border-[var(--border-subtle)] text-[var(--text-muted)]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <textarea
          value={unloadText}
          onChange={(e) => setUnloadText(e.target.value)}
          rows={3}
          placeholder="Unload without a reply..."
          className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-moss)] focus:outline-none"
        />

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleReleaseUnload}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] py-2.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Let it dissolve
          </button>
          <button
            type="button"
            onClick={handlePinUnloadToJournal}
            className="rounded-xl border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/15 py-2.5 text-xs font-medium text-[var(--accent-amber)] hover:bg-[var(--accent-amber)]/25"
          >
            Pin to journal
          </button>
        </div>
      </section>

      {statusNote ? (
        <p className="text-center text-xs text-[var(--accent-moss)]">{statusNote}</p>
      ) : null}

      <section className="flex flex-col gap-2">
        <h3 className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
          Local archive ({entries.length})
        </h3>
        {entries.length === 0 ? (
          <p className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-muted)]">
            No entries saved yet.
          </p>
        ) : (
          entries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3"
            >
              <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="capitalize">
                  {entry.slot} · {entry.moodTag ?? "quiet"}
                </span>
                <span>{formatEntryDate(entry.createdAt)}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">{entry.body}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
