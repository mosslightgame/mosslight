export interface StoryChapter {
  id: number;
  title: string;
  unlockFeeds: number;
  body: string;
}

export interface DriftEcho {
  id: string;
  title: string;
  unlockResonance: number;
  body: string;
}

export const HOLLOWFOLK_CHAPTERS: StoryChapter[] = [
  {
    id: 1,
    title: "The First Moss",
    unlockFeeds: 0,
    body: "Light gathers in the roots before anyone remembers how to name it. The Hollowfolk left no commands behind—only quiet marks in the bark for whoever listens without haste.",
  },
  {
    id: 2,
    title: "Lanterns in the Ash",
    unlockFeeds: 2,
    body: "After a long season, soot settles over the clearing. A single lantern does not argue with the dark; it only keeps the edge of the path visible.",
  },
  {
    id: 3,
    title: "What the Hollow Kept",
    unlockFeeds: 4,
    body: "Nothing here demands a score. What you set down in the evening stays in its own shape, neither judged nor hurried.",
  },
  {
    id: 4,
    title: "The Quiet Debt",
    unlockFeeds: 7,
    body: "You do not owe the valley constant brightness. Even heavy air is weather, and the spirit waits without keeping ledger books.",
  },
  {
    id: 5,
    title: "Rootlight",
    unlockFeeds: 10,
    body: "Deep under the ferns, a steady warmth holds. Whatever comes next in the grove begins with one unhurried return.",
  },
];

export const DRIFT_ECHOES: DriftEcho[] = [
  {
    id: "bell_in_bark",
    title: "The Bell in the Bark",
    unlockResonance: 5,
    body: "A wooden chime rings once when the wind stops—not a summons, just proof you are here.",
  },
  {
    id: "two_cups_of_rain",
    title: "Two Cups of Rain",
    unlockResonance: 12,
    body: "Clear water on stone. Half for the thirst you noticed, half for the part you forgot.",
  },
  {
    id: "static_on_ridge",
    title: "Static on the Ridge",
    unlockResonance: 20,
    body: "Old noise fades to a hum once you stop trying to translate every crackle.",
  },
];
