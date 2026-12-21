"use client";

import { useEffect, useState } from "react";
import { db, type CareEvent, type ChallengeKind, type SpiritMood, type SpiritReaction } from "@/db/schema";

interface CareViewProps {
  onSpiritSignal: (
    reaction: SpiritReaction,
    nextMood: SpiritMood,
    feedDelta?: number,
    resonanceDelta?: number
  ) => void;
}

const GATHER_ITEMS = [
  { key: "resin", label: "Amber Resin" },
  { key: "pale_fern", label: "Pale Fern" },
  { key: "river_glass", label: "River Glass" },
  { key: "hollow_thread", label: "Hollow Thread" },
] as const;

const LANTERN_NODES = [0, 1, 2, 3];

function createTimestamp(): number {
  return new Date().getTime();
}

export function CareView({ onSpiritSignal }: CareViewProps) {
  const [cleanProgress, setCleanProgress] = useState(0);
  const [linkedNodes, setLinkedNodes] = useState<number[]>([]);
  const [challengeKind, setChallengeKind] = useState<ChallengeKind>("listen");
  const [challengeTitle, setChallengeTitle] = useState("");
  const [careLogs, setCareLogs] = useState<CareEvent[]>([]);
  const [statusNote, setStatusNote] = useState("");

  const loadLogs = async () => {
    const rows = await db.careEvents.orderBy("createdAt").reverse().limit(12).toArray();
    setCareLogs(rows);
  };

  useEffect(() => {
    let active = true;
    db.careEvents
      .orderBy("createdAt")
      .reverse()
      .limit(12)
      .toArray()
      .then((rows) => {
        if (active) {
          setCareLogs(rows);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleBrushClean = async () => {
    const next = Math.min(100, cleanProgress + 25);
    setCleanProgress(next);
    onSpiritSignal("clean_brush", next >= 100 ? "calm" : "misty", 0, 1);

    if (next >= 100) {
      await db.careEvents.add({
        createdAt: createTimestamp(),
        kind: "clean",
        resonanceDelta: 5,
      });
      setStatusNote("Static brushed away (+5 resonance).");
      setCleanProgress(0);
      await loadLogs();
    }
  };

  const handleLanternNode = async (node: number) => {
    if (linkedNodes.includes(node)) {
      return;
    }
    const nextNodes = [...linkedNodes, node];
    setLinkedNodes(nextNodes);
    onSpiritSignal("hop", "calm", 0, 1);

    if (nextNodes.length === LANTERN_NODES.length) {
      await db.careEvents.add({
        createdAt: createTimestamp(),
        kind: "play",
        itemKey: "lantern_thread",
        resonanceDelta: 6,
      });
      onSpiritSignal("frontflip", "luminous", 0, 5);
      setStatusNote("Lantern thread complete (+6 resonance).");
      setLinkedNodes([]);
      await loadLogs();
    }
  };

  const handleGather = async (itemKey: string, label: string) => {
    await db.careEvents.add({
      createdAt: createTimestamp(),
      kind: "gather",
      itemKey,
      resonanceDelta: 3,
    });
    onSpiritSignal("nostalgia_wave", "calm", 0, 3);
    setStatusNote(`Gathered ${label} (+3 resonance).`);
    await loadLogs();
  };

  const handleLogChallenge = async () => {
    const trimmed = challengeTitle.trim();
    const timestamp = createTimestamp();
    await db.challenges.add({
      createdAt: timestamp,
      kind: challengeKind,
      title: trimmed || undefined,
    });
    await db.careEvents.add({
      createdAt: timestamp,
      kind: "gather",
      itemKey: `challenge_${challengeKind}`,
      resonanceDelta: 4,
    });
    setChallengeTitle("");
    onSpiritSignal("spin", "luminous", 0, 4);
    setStatusNote(`Logged ${challengeKind} challenge (+4 resonance).`);
    await loadLogs();
  };

  const gatheredCounts = careLogs.reduce<Record<string, number>>((acc, item) => {
    if (item.kind === "gather" && item.itemKey) {
      acc[item.itemKey] = (acc[item.itemKey] ?? 0) + 1;
    }
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-5 pb-4">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">Clean · Moss Brush</h2>
          <span className="text-xs text-[var(--text-muted)]">{cleanProgress}%</span>
        </div>
        <div
          onPointerMove={(e) => {
            if (e.buttons === 1) {
              void handleBrushClean();
            }
          }}
          className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--accent-moss)]/40 bg-[var(--bg-frame)] p-4 text-center"
        >
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
            <div
              className="h-full bg-[var(--accent-moss)] transition-all duration-300"
              style={{ width: `${cleanProgress}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => void handleBrushClean()}
            className="rounded-xl bg-[var(--accent-moss)]/25 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--accent-moss)]/35"
          >
            Brush off static
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">Play · Lantern Thread</h2>
          <span className="text-xs text-[var(--text-muted)]">
            {linkedNodes.length}/{LANTERN_NODES.length}
          </span>
        </div>
        <p className="mb-3 text-xs text-[var(--text-muted)]">
          Tap the lanterns in order without rushing.
        </p>
        <div className="grid grid-cols-4 gap-2">
          {LANTERN_NODES.map((node) => {
            const active = linkedNodes.includes(node);
            return (
              <button
                key={node}
                type="button"
                onClick={() => void handleLanternNode(node)}
                className={`flex h-12 items-center justify-center rounded-xl border text-xs transition ${
                  active
                    ? "border-[var(--accent-amber)] bg-[var(--accent-amber)]/25 text-[var(--accent-amber)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-frame)] text-[var(--text-muted)]"
                }`}
              >
                {node + 1}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="mb-3 text-sm font-medium text-[var(--text-primary)]">Gather · Clearing</h2>
        <div className="grid grid-cols-2 gap-2">
          {GATHER_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => void handleGather(item.key, item.label)}
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] px-3 py-2.5 text-xs text-[var(--text-primary)] hover:border-[var(--accent-moss)]/60"
            >
              <span>{item.label}</span>
              <span className="text-[var(--accent-amber)]">×{gatheredCounts[item.key] ?? 0}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="mb-2 text-sm font-medium text-[var(--text-primary)]">
          Listen / Watch / Read
        </h2>
        <div className="mb-2 flex gap-1.5">
          {(["listen", "watch", "read"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setChallengeKind(kind)}
              className={`rounded-lg px-3 py-1 text-xs capitalize ${
                challengeKind === kind
                  ? "bg-[var(--accent-amber)]/20 text-[var(--accent-amber)]"
                  : "bg-[var(--bg-frame)] text-[var(--text-muted)]"
              }`}
            >
              {kind}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={challengeTitle}
            onChange={(e) => setChallengeTitle(e.target.value)}
            placeholder="Track, film, or book title (optional)"
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-moss)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void handleLogChallenge()}
            className="rounded-xl bg-[var(--accent-moss)]/25 px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--accent-moss)]/35"
          >
            Log
          </button>
        </div>
      </section>

      {statusNote ? (
        <p className="text-center text-xs text-[var(--accent-moss)]">{statusNote}</p>
      ) : null}
    </div>
  );
}
