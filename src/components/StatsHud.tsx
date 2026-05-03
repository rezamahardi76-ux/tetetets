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
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <Stat label="Total events" value={total} accent="#7c4dff" />
      <Stat label="Data sources" value={sources.size} accent="#19f5ff" />
      <Stat
        label={topMeta ? `Top · ${topMeta.label}` : "Top category"}
        value={top ? top[1] : 0}
        accent={topMeta?.color ?? "#ff5fa2"}
      />
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
  accent: string;
}

function Stat({ label, value, accent }: StatProps): React.ReactElement {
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
      className="glass relative overflow-hidden rounded-2xl px-3 py-3 sm:px-4"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 -top-px h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }}
      />
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
        {label}
      </p>
      <motion.p
        className="mt-1 font-display text-2xl font-semibold tabular-nums sm:text-3xl"
        style={{ color: accent }}
      >
        {display}
      </motion.p>
    </motion.div>
  );
}
