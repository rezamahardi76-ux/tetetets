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
  const max = Math.max(1, ...Object.values(counts));
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className="frame relative z-20 flex flex-col gap-3 px-3 py-3 sm:px-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
        <span className="label-mono text-white/70">// filter_grid</span>
        <span className="font-mono text-[10px] tracking-[0.22em] text-white/55">
          {total.toString().padStart(3, "0")} live
        </span>
      </div>

      <label className="flex items-center gap-2">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="search:: typhoon, fire, volcano…"
          className="w-full bg-transparent font-mono text-xs uppercase tracking-[0.18em] text-white outline-none placeholder:text-ash-400"
          aria-label="Search EONET events"
        />
      </label>

      <div className="-mx-1 flex flex-col gap-1.5">
        <CategoryRow
          label="All categories"
          emoji="◎"
          count={total}
          ratio={1}
          isActive={active === null}
          onClick={() => onChange(null)}
        />
        {categories.map((cat) => {
          const meta = getCategoryMeta(cat.id);
          const count = counts[cat.id] ?? 0;
          return (
            <CategoryRow
              key={cat.id}
              label={cat.title}
              emoji={meta.emoji}
              count={count}
              ratio={count / max}
              isActive={active === cat.id}
              onClick={() => onChange(active === cat.id ? null : cat.id)}
            />
          );
        })}
      </div>
    </motion.div>
  );
}

interface RowProps {
  label: string;
  emoji: string;
  count: number;
  ratio: number;
  isActive: boolean;
  onClick: () => void;
}

function CategoryRow({
  label,
  emoji,
  count,
  ratio,
  isActive,
  onClick,
}: RowProps): React.ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "group flex w-full items-center gap-3 border px-3 py-1.5 text-left font-mono text-[11px] uppercase tracking-[0.16em] transition " +
        (isActive
          ? "border-signal-cyan/60 bg-signal-cyan/[0.06] text-white"
          : "border-transparent text-ash-200 hover:border-white/[0.12] hover:bg-white/[0.03] hover:text-white")
      }
    >
      <span aria-hidden className="text-sm leading-none opacity-80">
        {emoji}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <BarMeter ratio={ratio} active={isActive} />
      <span className="w-9 shrink-0 text-right tabular-nums text-white">
        {count.toString().padStart(3, "0")}
      </span>
    </button>
  );
}

function BarMeter({
  ratio,
  active,
}: {
  ratio: number;
  active: boolean;
}): React.ReactElement {
  const steps = 14;
  const filled = Math.max(1, Math.round(ratio * steps));
  return (
    <span className="bar-meter shrink-0">
      {Array.from({ length: steps }).map((_, i) => (
        <i
          key={i}
          className={i < filled ? "" : "dim"}
          style={
            i < filled && active
              ? { background: "#19f5ff" }
              : undefined
          }
        />
      ))}
    </span>
  );
}

function SearchIcon(): React.ReactElement {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0 text-ash-300"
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
