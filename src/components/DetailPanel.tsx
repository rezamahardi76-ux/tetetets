import { AnimatePresence, motion } from "framer-motion";
import type { EonetEvent } from "../api/eonet";
import { getEventPoint } from "../api/eonet";
import { getCategoryMeta } from "../lib/categoryMeta";

interface DetailPanelProps {
  event: EonetEvent | null;
  onClose: () => void;
}

export function DetailPanel({
  event,
  onClose,
}: DetailPanelProps): React.ReactElement {
  return (
    <AnimatePresence>
      {event && (
        <motion.div
          key={event.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-40 flex items-end justify-center px-2 pb-2 sm:items-center sm:px-6 sm:pb-6"
        >
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />
          <Panel event={event} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Panel({
  event,
  onClose,
}: {
  event: EonetEvent;
  onClose: () => void;
}): React.ReactElement {
  const primaryCat = event.categories[0];
  const meta = getCategoryMeta(primaryCat?.id);
  const pt = getEventPoint(event);
  const lastDate = pt?.date ?? event.geometry[event.geometry.length - 1]?.date;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 30, opacity: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 30 }}
      className="frame-strong brackets relative w-full max-w-2xl"
    >
      <span className="br-bl" aria-hidden />
      <span className="br-br" aria-hidden />

      {/* top label strip */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-2 sm:px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
          // event_capsule
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300">
          status::{event.closed ? "closed" : "open"}
        </span>
      </div>

      <div className="relative flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-white/15 bg-black text-2xl">
            {meta.emoji}
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-signal-cyan">
              {meta.label}
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold leading-tight text-white sm:text-2xl">
              {event.title}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close detail panel"
          className="border border-white/15 bg-black p-2 font-mono text-white/70 transition hover:border-signal-cyan/60 hover:text-white"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      {event.description && (
        <p className="px-5 pt-3 text-sm leading-relaxed text-ash-100 sm:px-6">
          {event.description}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 px-5 py-5 sm:grid-cols-4 sm:px-6">
        <Field label="status" value={event.closed ? "Closed" : "Open"} />
        <Field label="updated" value={formatDate(lastDate)} />
        {pt && (
          <Field
            label="coords"
            value={`${pt.lat.toFixed(2)}°, ${pt.lng.toFixed(2)}°`}
          />
        )}
        <Field
          label="category"
          value={event.categories.map((c) => c.title).join(", ")}
        />
      </div>

      {event.sources.length > 0 && (
        <div className="border-t border-white/[0.06] px-5 py-4 sm:px-6">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300">
            // sources
          </p>
          <div className="flex flex-wrap gap-2">
            {event.sources.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="border border-white/15 bg-white/[0.02] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/85 transition hover:border-signal-cyan/60 hover:text-white"
              >
                {s.id}
                <span aria-hidden className="ml-1 text-signal-cyan">↗</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-3 sm:px-6">
        <a
          href={event.link}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/55 transition hover:text-white"
        >
          nasa_eonet ↗
        </a>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash-400">
          id::{event.id}
        </span>
      </div>
    </motion.div>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string;
}): React.ReactElement {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300">
        // {label}
      </p>
      <p className="mt-1 font-mono text-[12px] tracking-wider text-white">
        {value}
      </p>
    </div>
  );
}

function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
