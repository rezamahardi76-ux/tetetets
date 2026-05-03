import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import type { EonetEvent } from "../api/eonet";
import { getCategoryMeta } from "../lib/categoryMeta";

interface StatsHudProps {
  events: EonetEvent[];
}

export function StatsHud({ events }: StatsHudProps): React.ReactElement {
  const total = events.length;
  const sources = new Set<string>();
  const categoryCounts: Record<string, number> = {};
  for (const e of events) {
    for (const s of e.sources) sources.add(s.id);
    for (const c of e.categories) {
      categoryCounts[c.id] = (categoryCounts[c.id] ?? 0) + 1;
    }
  }
  const top = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 1)[0];
  const topMeta = top ? getCategoryMeta(top[0]) : null;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
      <Stat label="// total_events" value={total} signal />
      <Stat label="// data_sources" value={sources.size} />
      <Stat
        label={topMeta ? `// top · ${topMeta.label}` : "// top_category"}
        value={top ? top[1] : 0}
      />
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
  signal?: boolean;
}

function Stat({ label, value, signal = false }: StatProps): React.ReactElement {
  const mv = useMotionValue(0);
  const display = useTransform(mv, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.9, ease: "easeOut" });
    return () => controls.stop();
  }, [mv, value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="frame relative overflow-hidden px-4 py-3"
    >
      <span
        aria-hidden
        className={
          "absolute inset-x-0 top-0 h-px " +
          (signal ? "bg-signal-cyan/70" : "bg-white/15")
        }
      />
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className={signal ? "text-signal-cyan" : "text-ash-300"}>
          {label}
        </span>
        <BarMeter ratio={Math.min(1, value / 400)} signal={signal} />
      </div>
      <motion.p
        className="mt-1 font-display text-3xl font-semibold tabular-nums text-white sm:text-4xl"
      >
        {display}
      </motion.p>
    </motion.div>
  );
}

function BarMeter({
  ratio,
  signal,
}: {
  ratio: number;
  signal: boolean;
}): React.ReactElement {
  const steps = 12;
  const filled = Math.max(1, Math.round(ratio * steps));
  return (
    <span className="bar-meter">
      {Array.from({ length: steps }).map((_, i) => (
        <i
          key={i}
          className={i < filled ? "" : "dim"}
          style={
            i < filled && signal
              ? { background: "#19f5ff" }
              : undefined
          }
        />
      ))}
    </span>
  );
}
