import { motion } from "framer-motion";
import type { EonetCategoriesResponse } from "../api/eonet";
import { getCategoryMeta } from "../lib/categoryMeta";

interface FilterBarProps {
  categories: EonetCategoriesResponse["categories"];
  active: string | null;
  onChange: (id: string | null) => void;
  query: string;
  onQueryChange: (value: string) => void;
  /** Map of category id -> live count of currently filtered events. */
  counts: Record<string, number>;
  total: number;
}

export function FilterBar({
  categories,
  active,
  onChange,
  query,
  onQueryChange,
  counts,
  total,
}: FilterBarProps): React.ReactElement {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className="glass relative z-20 flex flex-col gap-3 rounded-2xl px-3 py-3 sm:px-4"
    >
      <div className="flex items-center gap-2">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search events… e.g. typhoon, fire, volcano"
          className="w-full bg-transparent font-mono text-xs uppercase tracking-wider text-white/85 outline-none placeholder:text-white/30"
          aria-label="Search EONET events"
        />
        <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-white/55">
          {total} live
        </span>
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto pb-1">
        <CategoryChip
          color="#7c4dff"
          glow="rgba(124,77,255,0.55)"
          label="All"
          emoji="🌍"
          isActive={active === null}
          count={total}
          onClick={() => onChange(null)}
        />
        {categories.map((cat) => {
          const meta = getCategoryMeta(cat.id);
          return (
            <CategoryChip
              key={cat.id}
              color={meta.color}
              glow={meta.glow}
              label={cat.title}
              emoji={meta.emoji}
              isActive={active === cat.id}
              count={counts[cat.id] ?? 0}
              onClick={() => onChange(active === cat.id ? null : cat.id)}
            />
          );
        })}
      </div>
    </motion.div>
  );
}

interface ChipProps {
  color: string;
  glow: string;
  label: string;
  emoji: string;
  isActive: boolean;
  count: number;
  onClick: () => void;
}

function CategoryChip({
  color,
  glow,
  label,
  emoji,
  isActive,
  count,
  onClick,
}: ChipProps): React.ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      style={
        isActive
          ? {
              borderColor: color,
              backgroundColor: "rgba(255,255,255,0.04)",
              boxShadow: `0 0 0 1px ${color}, 0 0 24px ${glow}`,
            }
          : { borderColor: "rgba(255,255,255,0.1)" }
      }
      className="group relative flex shrink-0 items-center gap-1.5 rounded-full border bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/[0.08]"
    >
      <span aria-hidden className="text-base leading-none">
        {emoji}
      </span>
      <span className="whitespace-nowrap">{label}</span>
      <span
        className="ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-mono tracking-wider"
        style={{
          color,
          backgroundColor: "rgba(255,255,255,0.06)",
        }}
      >
        {count}
      </span>
    </button>
  );
}

function SearchIcon(): React.ReactElement {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-white/40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
