import { motion } from "framer-motion";

interface HeaderProps {
  lastUpdated: Date | null;
  loading: boolean;
  onRefresh: () => void;
  events: number;
  radioRegions: number;
}

/**
 * Top brutalist nav strip. Pure black bg, monospace nav, single accent dot,
 * status pill on the right. Inspired by Nexus / Synex style references.
 */
export function Header({
  lastUpdated,
  loading,
  onRefresh,
  events,
  radioRegions,
}: HeaderProps): React.ReactElement {
  return (
    <header className="relative z-30">
      {/* feed banner */}
      <div className="border-b border-white/[0.08] bg-black/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300 sm:px-6">
          <span className="flex items-center gap-2">
            <span
              className={
                "inline-block h-1.5 w-1.5 rounded-full " +
                (loading ? "bg-signal-amber" : "bg-signal-cyan animate-pulse")
              }
            />
            // astra_feed {loading ? "syncing" : "active"}
            <span className="hidden text-white/55 sm:inline">
              — events::{events.toString().padStart(3, "0")}
            </span>
            <span className="hidden text-white/55 md:inline">
              — radio_regions::{radioRegions}
            </span>
          </span>
          <span className="hidden text-white/55 sm:inline">
            {lastUpdated
              ? `synced ${formatRelative(lastUpdated)}`
              : loading
                ? "establishing link…"
                : "idle"}
          </span>
        </div>
      </div>

      {/* nav row */}
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="border-b border-white/[0.06]"
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <LogoMark />
            <div className="leading-tight">
              <p className="font-display text-base font-semibold tracking-[0.05em] text-white sm:text-lg">
                ASTRA
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-ash-300 sm:text-[10px]">
                earth_pulse_v2.4
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 md:flex">
            <NavLink href="#globe">Globe</NavLink>
            <NavLink href="#radio-grid">Radio</NavLink>
            <NavLink href="#feed">Feed</NavLink>
            <NavLink href="#protocol">Protocol</NavLink>
          </nav>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="group inline-flex items-center gap-2 border border-white/15 bg-white/[0.02] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-white/85 transition hover:border-signal-cyan/60 hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
          >
            <RefreshIcon spinning={loading} />
            <span className="hidden sm:inline">resync</span>
            <span className="sm:hidden">↻</span>
            <span aria-hidden className="text-signal-cyan">»</span>
          </button>
        </div>
      </motion.div>
    </header>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <a
      href={href}
      className="group relative font-mono text-[11px] uppercase tracking-[0.22em] text-ash-200 transition hover:text-white"
    >
      <span className="relative z-10">{children}</span>
      <span
        aria-hidden
        className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-signal-cyan transition-transform duration-300 group-hover:scale-x-100"
      />
    </a>
  );
}

function LogoMark(): React.ReactElement {
  return (
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 bg-black sm:h-10 sm:w-10">
      <svg
        viewBox="0 0 32 32"
        className="h-5 w-5 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      >
        <circle cx="16" cy="16" r="9" />
        <path d="M4 16 H28" />
        <path d="M16 4 C 22 10, 22 22, 16 28" />
        <path d="M16 4 C 10 10, 10 22, 16 28" />
        <circle cx="22" cy="9" r="1.6" fill="currentColor" />
      </svg>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 border border-signal-cyan/0 transition group-hover:border-signal-cyan/50"
      />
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
      className={spinning ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"}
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
  return date.toUTCString();
}
