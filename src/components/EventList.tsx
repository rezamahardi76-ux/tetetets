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
    <div className="glass flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
          Live Events
        </h2>
        <span className="font-mono text-xs text-white/65">
          {events.length}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-2">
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
      whileHover={{ x: 4 }}
      onClick={() => onSelect(event)}
      style={
        isActive
          ? {
              backgroundColor: "rgba(255,255,255,0.05)",
              boxShadow: `0 0 0 1px ${meta.color}`,
            }
          : undefined
      }
      className="group mb-1.5 flex w-full items-start gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition hover:bg-white/[0.04]"
    >
      <span
        aria-hidden
        className="pulse-dot mt-1.5 shrink-0"
        style={{ color: meta.color, backgroundColor: meta.color }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs leading-none">{meta.emoji}</span>
          <span
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: meta.color }}
          >
            {meta.label}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm font-medium text-white/90">
          {event.title}
        </p>
        <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-white/45">
          <span>{formatDate(pt?.date ?? event.geometry[0]?.date)}</span>
          {pt && (
            <span>
              {pt.lat.toFixed(2)}°, {pt.lng.toFixed(2)}°
            </span>
          )}
        </div>
      </div>
      <span className="mt-1 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-white/70">
        →
      </span>
    </motion.button>
  );
}

function EmptyState(): React.ReactElement {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <span className="text-3xl">🛰️</span>
      <p className="text-sm text-white/70">No events match your filters.</p>
      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">
        Try clearing the search or selecting a different category.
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
    year: "numeric",
  });
}
