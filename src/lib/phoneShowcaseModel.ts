/**
 * Pure domain logic for the redesigned Atomic Notes interactive app preview.
 * Decoupled from React so every state transition can be tested directly with node:test.
 */

export type AppScreenId = "home" | "editor" | "sync" | "energy" | "settings";
export type AppThemeMode = "dark" | "light";

export type ChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export type ShowcaseNote = {
  id: string;
  title: string;
  body?: string;
  tag: string;
  accent?: "orange" | "neutral";
  pinned?: boolean;
  updatedAt: string;
  items?: ChecklistItem[];
};

export type EnergyDemoState = {
  energy: number;
  cap: number;
  coins: number;
  pendingSyncs: number;
  minutes: number;
  lastStandardAt: number | null;
  lastMessage: string;
  lastTone: "neutral" | "good" | "warn";
};

export type EnergyAction = "standard" | "instant" | "convert_coin" | "next_day" | "reset";

export type MascotProfile = {
  id: string;
  name: string;
  role: string;
  asset: string;
  tagline: string;
};

export const INITIAL_SHOWCASE_NOTES: ShowcaseNote[] = [
  {
    id: "groceries",
    title: "Groceries",
    tag: "#home",
    accent: "orange",
    pinned: true,
    updatedAt: "Just now",
    items: [
      { id: "g1", label: "Rice (5 kg basmati)", done: true },
      { id: "g2", label: "Single-origin coffee beans", done: false },
      { id: "g3", label: "Oat milk & sourdough", done: false },
    ],
  },
  {
    id: "tax-prep",
    title: "Tax prep 2026",
    tag: "#finance",
    accent: "neutral",
    updatedAt: "2h ago",
    items: [
      { id: "t1", label: "Download Form 16 PDF", done: true },
      { id: "t2", label: "Verify rent receipts", done: false },
      { id: "t3", label: "Send files to CA", done: false },
    ],
  },
  {
    id: "weekend",
    title: "Ideas for the weekend",
    body: "Early ride before traffic, repair the espresso tamper, finish reading Chapter 4 offline.",
    tag: "#personal",
    accent: "neutral",
    updatedAt: "Yesterday",
  },
  {
    id: "reading",
    title: "Reading list",
    body: "Designing Data-Intensive Applications · Local-First Software (Ink & Switch) · The Timeless Way of Building.",
    tag: "#personal",
    accent: "neutral",
    updatedAt: "3d ago",
  },
];

export const INITIAL_ENERGY_STATE: EnergyDemoState = {
  energy: 110,
  cap: 120,
  coins: 3,
  pendingSyncs: 2,
  minutes: 9 * 60 + 41,
  lastStandardAt: null,
  lastMessage: "+20 free energy arrives every 24 hours.",
  lastTone: "neutral",
};

export const SHOWCASE_MASCOTS: MascotProfile[] = [
  {
    id: "tilde",
    name: "Tilde",
    role: "Default companion",
    asset: "/revamp/mascots/tilde-wave.webp",
    tagline: "Keeps watch while your notes stay on your phone.",
  },
  {
    id: "rocco",
    name: "Rocco",
    role: "Sync scout",
    asset: "/revamp/mascots/rocco-idle.webp",
    tagline: "Retries interrupted Drive uploads without complaining.",
  },
  {
    id: "dev",
    name: "Hoodie",
    role: "Night builder",
    asset: "/revamp/mascots/dev-worker.webp",
    tagline: "No trackers, no ads, no AI snooping in the dark.",
  },
];

/** Toggles a single checklist item inside a note without mutating input arrays. */
export function toggleChecklistItem(notes: ShowcaseNote[], noteId: string, itemId: string): ShowcaseNote[] {
  return notes.map((note) => {
    if (note.id !== noteId || !note.items) return note;
    return {
      ...note,
      items: note.items.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
    };
  });
}

/** Counts completed items on a checklist note and returns a formatted progress label. */
export function getChecklistProgress(items: ChecklistItem[]): { done: number; total: number; label: string } {
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  return { done, total, label: `${done} of ${total} done` };
}

/** Filters showcase notes by title, body, tag, or checklist labels (case-insensitive). */
export function filterShowcaseNotes(notes: ShowcaseNote[], rawQuery: string): ShowcaseNote[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return notes;
  return notes.filter((note) => {
    if (note.title.toLowerCase().includes(query)) return true;
    if (note.tag.toLowerCase().includes(query)) return true;
    if (note.body && note.body.toLowerCase().includes(query)) return true;
    if (note.items && note.items.some((item) => item.label.toLowerCase().includes(query))) return true;
    return false;
  });
}

/** Applies an Atomic Energy action mirroring the real Android app rules. */
export function applyEnergyAction(state: EnergyDemoState, action: EnergyAction): EnergyDemoState {
  if (action === "reset") {
    return { ...INITIAL_ENERGY_STATE };
  }

  if (action === "standard") {
    if (state.lastStandardAt !== null && state.minutes - state.lastStandardAt < 60) {
      return {
        ...state,
        lastMessage: "Auto sync cools down for 1 hour. Use Instant (10) or Next day (+20).",
        lastTone: "warn",
      };
    }
    if (state.energy < 5) {
      return {
        ...state,
        lastMessage: "Need 5 energy for standard sync. Convert 1 coin or wait for daily refill.",
        lastTone: "warn",
      };
    }
    return {
      ...state,
      energy: state.energy - 5,
      pendingSyncs: Math.max(0, state.pendingSyncs - 1),
      lastStandardAt: state.minutes,
      minutes: state.minutes + 5,
      lastMessage: "Standard Drive batch complete (-5 energy).",
      lastTone: "good",
    };
  }

  if (action === "instant") {
    if (state.energy < 10) {
      return {
        ...state,
        lastMessage: "Need 10 energy for an instant sync batch.",
        lastTone: "warn",
      };
    }
    return {
      ...state,
      energy: state.energy - 10,
      pendingSyncs: 0,
      minutes: state.minutes + 3,
      lastMessage: "Instant sync pushed all queued notes to Drive (-10 energy).",
      lastTone: "good",
    };
  }

  if (action === "convert_coin") {
    if (state.coins < 1) {
      return {
        ...state,
        lastMessage: "No coins left in this local preview. Reset or advance a day.",
        lastTone: "warn",
      };
    }
    if (state.energy >= state.cap) {
      return {
        ...state,
        lastMessage: "Energy is already full at 120 / 120.",
        lastTone: "neutral",
      };
    }
    const gained = Math.min(40, state.cap - state.energy);
    return {
      ...state,
      energy: Math.min(state.cap, state.energy + 40),
      coins: state.coins - 1,
      lastMessage: `Converted 1 Atomic Coin into +${gained} energy.`,
      lastTone: "good",
    };
  }

  // next_day
  const gained = Math.min(20, state.cap - state.energy);
  return {
    ...state,
    energy: Math.min(state.cap, state.energy + 20),
    pendingSyncs: Math.min(4, state.pendingSyncs + 1),
    minutes: state.minutes + 1440,
    lastStandardAt: null,
    lastMessage:
      gained > 0
        ? `24h refill arrived: +${gained} energy.`
        : "24h passed — already topped out at 120 / 120.",
    lastTone: gained > 0 ? "good" : "neutral",
  };
}

export type VaultPartySummary = {
  party: string;
  badge: string;
  detail: string;
  tone: "safe" | "cipher" | "meta";
};

/** Returns what each party holds based on whether the E2E Vault is enabled. */
export function getVaultPartySummaries(vaultEnabled: boolean): VaultPartySummary[] {
  if (vaultEnabled) {
    return [
      { party: "Your phone", badge: "Plaintext", detail: "Unlocked locally with biometrics", tone: "safe" },
      { party: "Your Drive", badge: "AES-256-GCM", detail: "Opaque .atomic ciphertext only", tone: "cipher" },
      { party: "Sync relay", badge: "IDs & dates", detail: "Never holds your key or words", tone: "meta" },
      { party: "Developer", badge: "Zero access", detail: "Cannot recover lost 6-word key", tone: "meta" },
    ];
  }
  return [
    { party: "Your phone", badge: "Plaintext", detail: "Stored offline in Hive CE", tone: "safe" },
    { party: "Your Drive", badge: ".atomic JSON", detail: "Readable in My-Atomic-Notes", tone: "safe" },
    { party: "Sync relay", badge: "IDs & dates", detail: "Passes text through, stores none", tone: "meta" },
    { party: "Developer", badge: "No Drive scope", detail: "Scoped strictly to drive.file", tone: "meta" },
  ];
}

export type PhoneThemePalette = {
  canvas: string;
  surface: string;
  inset: string;
  border: string;
  text: string;
  muted: string;
  orangeText: string;
  blueSurface: string;
  blueText: string;
};

/** Resolves the exact OLED Dark or Crisp Paper Light palette from the redesigned app. */
export function resolvePhonePalette(mode: AppThemeMode): PhoneThemePalette {
  if (mode === "light") {
    return {
      canvas: "#F5F5F5",
      surface: "#FFFFFF",
      inset: "#EFEFEF",
      border: "rgba(17, 17, 17, 0.09)",
      text: "#111111",
      muted: "#666666",
      orangeText: "#CC5500",
      blueSurface: "rgba(31, 50, 245, 0.09)",
      blueText: "#1F32F5",
    };
  }
  return {
    canvas: "#000000",
    surface: "#141414",
    inset: "#1E1E1E",
    border: "rgba(255, 255, 255, 0.09)",
    text: "#FFFFFF",
    muted: "#9E9E9E",
    orangeText: "#FF8533",
    blueSurface: "rgba(31, 50, 245, 0.18)",
    blueText: "#7B8BFF",
  };
}
