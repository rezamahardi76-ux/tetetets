import { useEffect, useState } from "react";

interface StatusStripProps {
  /** Total live events from EONET. */
  events: number;
  /** Number of countries with at least one radio station. */
  radioRegions: number;
  /** Whether EONET is currently syncing. */
  loading: boolean;
}

/**
 * Bottom HUD-style status bar:
 * `ALL SYSTEMS NOMINAL · FEED LATENCY 12ms · UTC 02:47:33`
 */
export function StatusStrip({
  events,
  radioRegions,
  loading,
}: StatusStripProps): React.ReactElement {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const utc = formatUtc(now);
  // Synthetic "feed latency" — small randomised value so the HUD feels live.
  const latency = 8 + ((now.getSeconds() * 7 + now.getMinutes() * 3) % 12);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 select-none border-t border-white/[0.08] bg-black/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ash-200 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span
              className={
                "inline-block h-1.5 w-1.5 rounded-full " +
                (loading ? "bg-signal-amber" : "bg-signal-cyan")
              }
            />
            {loading ? "syncing" : "all systems nominal"}
          </span>
          <span className="hidden text-ash-400 sm:inline">·</span>
          <span className="hidden sm:inline">
            <span className="text-ash-400">events::</span>
            <span className="text-white">
              {events.toString().padStart(3, "0")}
            </span>
          </span>
          <span className="hidden text-ash-400 sm:inline">·</span>
          <span className="hidden sm:inline">
            <span className="text-ash-400">radio_regions::</span>
            <span className="text-white">{radioRegions}</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline">
            <span className="text-ash-400">feed_latency::</span>
            <span className="text-white">{latency.toString().padStart(2, "0")}ms</span>
          </span>
          <span className="hidden text-ash-400 md:inline">·</span>
          <span className="hidden lg:inline">
            <span className="text-ash-400">astra_protocol::</span>
            <span className="text-white">v2.4.1</span>
          </span>
          <span className="hidden text-ash-400 lg:inline">·</span>
          <span>
            <span className="text-ash-400">utc::</span>
            <span className="text-white">{utc}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function formatUtc(d: Date): string {
  const h = String(d.getUTCHours()).padStart(2, "0");
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}
