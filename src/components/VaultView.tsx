"use client";

import { useState } from "react";
import { decryptPayload, encryptPayload, type EncryptedBackup } from "@/crypto/vault";
import {
  db,
  type CareEvent,
  type JournalEntry,
  type MediaChallengeLog,
  type SpiritState,
} from "@/db/schema";

interface VaultViewProps {
  spiritState: SpiritState;
  onRestored: () => Promise<void>;
}

interface BackupBundle {
  spirit: SpiritState;
  entries: JournalEntry[];
  careEvents: CareEvent[];
  challenges: MediaChallengeLog[];
}

export function VaultView({ spiritState, onRestored }: VaultViewProps) {
  const [nameInput, setNameInput] = useState(spiritState.name);
  const [seal, setSeal] = useState("");
  const [importJson, setImportJson] = useState("");
  const [exportedText, setExportedText] = useState("");
  const [status, setStatus] = useState("");

  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      return;
    }
    await db.spirit.put({ ...spiritState, name: trimmed });
    await onRestored();
    setStatus("Spirit name saved locally.");
  };

  const handleExport = async () => {
    if (seal.trim().length < 6) {
      setStatus("Use a Forest Seal of at least 6 characters.");
      return;
    }
    const bundle: BackupBundle = {
      spirit: spiritState,
      entries: await db.entries.toArray(),
      careEvents: await db.careEvents.toArray(),
      challenges: await db.challenges.toArray(),
    };
    const encrypted = await encryptPayload(bundle, seal.trim());
    setExportedText(JSON.stringify(encrypted, null, 2));
    setStatus("Encrypted JSON generated locally.");
  };

  const handleImport = async () => {
    if (seal.trim().length < 6 || !importJson.trim()) {
      setStatus("Provide both the encrypted JSON and your Forest Seal.");
      return;
    }
    try {
      const parsed = JSON.parse(importJson) as EncryptedBackup;
      const bundle = await decryptPayload<BackupBundle>(parsed, seal.trim());

      await db.transaction("rw", db.spirit, db.entries, db.careEvents, db.challenges, async () => {
        await db.entries.clear();
        await db.careEvents.clear();
        await db.challenges.clear();
        if (Array.isArray(bundle.entries) && bundle.entries.length > 0) {
          await db.entries.bulkAdd(bundle.entries);
        }
        if (Array.isArray(bundle.careEvents) && bundle.careEvents.length > 0) {
          await db.careEvents.bulkAdd(bundle.careEvents);
        }
        if (Array.isArray(bundle.challenges) && bundle.challenges.length > 0) {
          await db.challenges.bulkAdd(bundle.challenges);
        }
        if (bundle.spirit) {
          await db.spirit.put({ ...bundle.spirit, id: "singleton" });
        }
      });

      await onRestored();
      setImportJson("");
      setStatus("Local vault restored.");
    } catch {
      setStatus("Could not decrypt. Check your Forest Seal or JSON.");
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-4">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="mb-2 text-sm font-medium text-[var(--text-primary)]">Spirit Name</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-moss)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void handleSaveName()}
            className="rounded-xl bg-[var(--accent-moss)]/25 px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            Save
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="mb-1 text-sm font-medium text-[var(--text-primary)]">
          Forest Seal · Encrypted Backup
        </h2>
        <p className="mb-3 text-xs text-[var(--text-muted)]">
          AES-GCM 256-bit local export/import. Zero cloud sync in MVP.
        </p>

        <input
          type="password"
          value={seal}
          onChange={(e) => setSeal(e.target.value)}
          placeholder="Forest Seal passphrase (min 6 chars)"
          className="mb-3 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
        />

        <button
          type="button"
          onClick={() => void handleExport()}
          className="w-full rounded-xl bg-[var(--accent-amber)]/20 py-2.5 text-xs font-medium text-[var(--accent-amber)]"
        >
          Export encrypted JSON
        </button>

        {exportedText ? (
          <textarea
            readOnly
            value={exportedText}
            rows={5}
            className="mt-3 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] p-2.5 font-mono text-[11px] text-[var(--text-muted)]"
          />
        ) : null}
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="mb-2 text-sm font-medium text-[var(--text-primary)]">Import Backup</h2>
        <textarea
          value={importJson}
          onChange={(e) => setImportJson(e.target.value)}
          rows={4}
          placeholder="Paste encrypted JSON backup..."
          className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] p-2.5 font-mono text-[11px] text-[var(--text-primary)] focus:border-[var(--accent-moss)] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => void handleImport()}
          className="mt-3 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-frame)] py-2.5 text-xs text-[var(--text-primary)]"
        >
          Decrypt & restore
        </button>
      </section>

      {status ? <p className="text-center text-xs text-[var(--accent-moss)]">{status}</p> : null}
    </div>
  );
}
