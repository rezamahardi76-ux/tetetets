import { AnimatePresence, motion } from "framer-motion";
import type { EonetEvent } from "../api/eonet";
import { getEventPoint } from "../api/eonet";
import { getCategoryMeta } from "../lib/categoryMeta";

interface EventListProps {
  events: EonetEvent[];
  selectedId: string | null;
  onSelect: (event: EonetEvent | null) => void;
}

export function EventList({
  events,
  selectedId,
  onSelect,
}: EventListProps): React.ReactElement {
  return (
    <div className="frame flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
        <h2 className="label-mono">// event_feed</h2>
        <span className="font-mono text-[10px] tracking-[0.22em] text-white">
          {events.length.toString().padStart(3, "0")}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence initial={false}>
          {events.length === 0 ? (
            <EmptyState />
          ) : (
            events.map((event, index) => (
              <EventRow
                key={event.id}
                event={event}
                index={index}
                isActive={event.id === selectedId}
                onSelect={onSelect}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface RowProps {
  event: EonetEvent;
  index: number;
  isActive: boolean;
  onSelect: (event: EonetEvent | null) => void;
}

function EventRow({
  event,
  index,
  isActive,
  onSelect,
}: RowProps): React.ReactElement {
  const meta = getCategoryMeta(event.categories[0]?.id);
  const pt = getEventPoint(event);
  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.4) }}
      onClick={() => onSelect(event)}
      className={
        "group flex w-full items-start gap-3 border-b border-white/[0.05] px-4 py-3 text-left transition hover:bg-white/[0.03] " +
        (isActive ? "bg-white/[0.05]" : "")
      }
      style={
        isActive
          ? { boxShadow: "inset 2px 0 0 0 #19f5ff" }
          : undefined
      }
    >
      <span
        aria-hidden
        className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full"
        style={{ background: isActive ? "#19f5ff" : "#a8a8a8" }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300">
          <span aria-hidden className="opacity-90">
            {meta.emoji}
          </span>
          <span className="text-white">{meta.label}</span>
          <span className="text-ash-400">·</span>
          <span>{formatDate(pt?.date ?? event.geometry[0]?.date)}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm font-medium text-white">
          {event.title}
        </p>
        {pt && (
          <p className="mt-1 font-mono text-[10px] tracking-wider text-ash-400">
            {pt.lat.toFixed(2)}°, {pt.lng.toFixed(2)}°
          </p>
        )}
      </div>
      <span className="mt-1 font-mono text-[10px] text-white/30 transition group-hover:translate-x-0.5 group-hover:text-signal-cyan">
        »
      </span>
    </motion.button>
  );
}

function EmptyState(): React.ReactElement {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300">
        // no_signal
      </span>
      <p className="text-sm text-white/70">No events match your filters.</p>
      <p className="font-mono text-[10px] uppercase tracking-wider text-ash-400">
        Clear search or pick another category.
      </p>
    </div>
  );
}

function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
  });
}
