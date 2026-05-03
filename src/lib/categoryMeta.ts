/**
 * Visual metadata for each EONET category. Falls back to a default when
 * the API returns a category we haven't styled yet.
 */
export interface CategoryMeta {
  id: string;
  label: string;
  emoji: string;
  /** Hex color, e.g. "#ff5fa2". */
  color: string;
  /** Tailwind-friendly secondary color used for halos. */
  glow: string;
}

const CATEGORIES: Record<string, Omit<CategoryMeta, "id">> = {
  drought: {
    label: "Drought",
    emoji: "🌵",
    color: "#ffc857",
    glow: "rgba(255, 200, 87, 0.55)",
  },
  dustHaze: {
    label: "Dust & Haze",
    emoji: "🌫️",
    color: "#c9a36b",
    glow: "rgba(201, 163, 107, 0.55)",
  },
  earthquakes: {
    label: "Earthquakes",
    emoji: "🌐",
    color: "#9b59ff",
    glow: "rgba(155, 89, 255, 0.55)",
  },
  floods: {
    label: "Floods",
    emoji: "🌊",
    color: "#3aa0ff",
    glow: "rgba(58, 160, 255, 0.55)",
  },
  landslides: {
    label: "Landslides",
    emoji: "🪨",
    color: "#a0744a",
    glow: "rgba(160, 116, 74, 0.55)",
  },
  manmade: {
    label: "Manmade",
    emoji: "🏗️",
    color: "#94a3b8",
    glow: "rgba(148, 163, 184, 0.55)",
  },
  seaLakeIce: {
    label: "Sea & Lake Ice",
    emoji: "🧊",
    color: "#7ddff5",
    glow: "rgba(125, 223, 245, 0.55)",
  },
  severeStorms: {
    label: "Severe Storms",
    emoji: "🌀",
    color: "#19f5ff",
    glow: "rgba(25, 245, 255, 0.55)",
  },
  snow: {
    label: "Snow",
    emoji: "❄️",
    color: "#e8eaff",
    glow: "rgba(232, 234, 255, 0.55)",
  },
  tempExtremes: {
    label: "Temperature Extremes",
    emoji: "🌡️",
    color: "#ff7f50",
    glow: "rgba(255, 127, 80, 0.55)",
  },
  volcanoes: {
    label: "Volcanoes",
    emoji: "🌋",
    color: "#ff5fa2",
    glow: "rgba(255, 95, 162, 0.55)",
  },
  waterColor: {
    label: "Water Color",
    emoji: "💧",
    color: "#5bd3a6",
    glow: "rgba(91, 211, 166, 0.55)",
  },
  wildfires: {
    label: "Wildfires",
    emoji: "🔥",
    color: "#ff6b3d",
    glow: "rgba(255, 107, 61, 0.55)",
  },
};

const DEFAULT: Omit<CategoryMeta, "id"> = {
  label: "Event",
  emoji: "✨",
  color: "#7c4dff",
  glow: "rgba(124, 77, 255, 0.55)",
};

export function getCategoryMeta(id: string | undefined): CategoryMeta {
  if (!id) return { id: "unknown", ...DEFAULT };
  const meta = CATEGORIES[id];
  if (meta) return { id, ...meta };
  return { id, ...DEFAULT, label: prettify(id) };
}

function prettify(id: string): string {
  return id
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export const KNOWN_CATEGORY_IDS = Object.keys(CATEGORIES);
