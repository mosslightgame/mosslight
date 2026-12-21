import Dexie, { Table } from "dexie";

export type SpiritMood = "luminous" | "calm" | "misty" | "dormant";
export type AppMode = "story" | "drift";
export type ChallengeKind = "listen" | "watch" | "read";
export type SpiritReaction =
  | "idle"
  | "backflip"
  | "frontflip"
  | "hop"
  | "spin"
  | "nostalgia_wave"
  | "support_glow"
  | "clean_brush";

export interface JournalEntry {
  id?: number;
  createdAt: number;
  slot: "morning" | "evening" | "pinned";
  moodTag?: string;
  body: string;
}

export interface CareEvent {
  id?: number;
  createdAt: number;
  kind: "clean" | "play" | "gather";
  itemKey?: string;
  resonanceDelta: number;
}

export interface MediaChallengeLog {
  id?: number;
  createdAt: number;
  kind: ChallengeKind;
  title?: string;
  moodTag?: string;
}

export interface SpiritState {
  id: "singleton";
  name: string;
  mode: AppMode;
  mood: SpiritMood;
  feedCount: number;
  resonance: number;
  unlockedChapters: number[];
  unlockedEchoes: string[];
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

export class MosslightDB extends Dexie {
  entries!: Table<JournalEntry>;
  careEvents!: Table<CareEvent>;
  challenges!: Table<MediaChallengeLog>;
  spirit!: Table<SpiritState>;

  constructor() {
    super("mosslight_local_db");
    this.version(1).stores({
      entries: "++id, createdAt, slot",
      careEvents: "++id, createdAt, kind",
      challenges: "++id, createdAt, kind",
      spirit: "id",
    });
  }
}

export const db = new MosslightDB();

export const DEFAULT_SPIRIT_STATE: SpiritState = {
  id: "singleton",
  name: "Mosslight",
  mode: "story",
  mood: "calm",
  feedCount: 0,
  resonance: 0,
  unlockedChapters: [1],
  unlockedEchoes: [],
  soundEnabled: true,
  hapticsEnabled: true,
};

export async function getOrInitSpiritState(): Promise<SpiritState> {
  const existing = await db.spirit.get("singleton");
  if (existing) {
    return existing;
  }
  await db.spirit.put(DEFAULT_SPIRIT_STATE);
  return DEFAULT_SPIRIT_STATE;
}
