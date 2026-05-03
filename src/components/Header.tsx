import { motion } from "framer-motion";

interface HeaderProps {
  lastUpdated: Date | null;
  loading: boolean;
  onRefresh: () => void;
}

export function Header({
  lastUpdated,
  loading,
  onRefresh,
}: HeaderProps): React.ReactElement {
  return (
    <header className="relative z-30 px-4 pt-4 sm:px-6 sm:pt-6">
      <motion.div
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="glass-strong relative flex flex-col items-start justify-between gap-3 overflow-hidden rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:px-6 sm:py-4"
      >
        <div className="flex items-center gap-3">
          <LogoMark />
          <div>
            <h1 className="font-display text-lg font-semibold tracking-wide sm:text-xl">
              <span className="text-gradient">ASTRA</span>{" "}
              <span className="text-white/80">· Earth Pulse</span>
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40 sm:text-[11px]">
              Live planetary events · NASA EONET v3
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <StatusPill loading={loading} lastUpdated={lastUpdated} />
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-medium uppercase tracking-wider text-white/85 transition hover:border-nebula-cyan/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
          >
            <span
              aria-hidden
              className="absolute inset-0 -z-10 bg-cosmic-gradient opacity-0 transition group-hover:opacity-30"
            />
            <RefreshIcon spinning={loading} />
            Refresh
          </button>
        </div>

        {/* Animated scan line */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-0 overflow-hidden rounded-2xl"
        >
          <span className="absolute -inset-x-2 h-px animate-scan bg-gradient-to-r from-transparent via-nebula-cyan/60 to-transparent" />
        </span>
      </motion.div>
    </header>
  );
}

function LogoMark(): React.ReactElement {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cosmic-gradient bg-[length:200%_200%] shadow-glow animate-gradientShift sm:h-11 sm:w-11">
      <span className="absolute inset-0.5 rounded-full bg-cosmos-900/80" />
      <svg
        viewBox="0 0 32 32"
        className="relative h-5 w-5 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <circle cx="16" cy="16" r="9" />
        <path d="M4 16 H28" />
        <path d="M16 4 C 22 10, 22 22, 16 28" />
        <path d="M16 4 C 10 10, 10 22, 16 28" />
        <circle cx="22" cy="9" r="1.6" fill="currentColor" />
      </svg>
    </div>
  );
}

function StatusPill({
  loading,
  lastUpdated,
}: {
  loading: boolean;
  lastUpdated: Date | null;
}): React.ReactElement {
  const text = loading
    ? "syncing"
    : lastUpdated
      ? `synced ${formatRelative(lastUpdated)}`
      : "idle";
  return (
    <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white/70 sm:flex">
      <span className="relative inline-flex h-2 w-2">
        <span
          className={
            "absolute inline-flex h-full w-full rounded-full " +
            (loading
              ? "animate-ping bg-nebula-pink/80"
              : "bg-nebula-cyan/90 shadow-glow-cyan")
          }
        />
        <span
          className={
            "relative inline-flex h-2 w-2 rounded-full " +
            (loading ? "bg-nebula-pink" : "bg-nebula-cyan")
          }
        />
      </span>
      {text}
    </div>
  );
}

function RefreshIcon({
  spinning,
}: {
  spinning: boolean;
}): React.ReactElement {
  return (
    <svg
      className={spinning ? "h-4 w-4 animate-spin" : "h-4 w-4"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8" />
      <polyline points="21 3 21 8 16 8" />
      <path d="M21 12a9 9 0 0 1-15.3 6.4L3 16" />
      <polyline points="3 21 3 16 8 16" />
    </svg>
  );
}

function formatRelative(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return date.toLocaleString();
}
