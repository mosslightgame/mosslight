"use client";

export type ActiveTab = "sanctuary" | "care" | "journal" | "lore";

interface BottomNavProps {
  active: ActiveTab;
  onChange: (tab: ActiveTab) => void;
}

const TABS: { id: ActiveTab; label: string }[] = [
  { id: "sanctuary", label: "Sanctuary" },
  { id: "care", label: "Care" },
  { id: "journal", label: "Journal" },
  { id: "lore", label: "Lore" },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="grid grid-cols-4 border-t border-[var(--border-subtle)] bg-[var(--bg-frame)] px-2 py-2"
    >
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-xl py-2 text-xs font-medium transition ${
              isActive
                ? "bg-[var(--bg-surface)] text-[var(--accent-amber)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
