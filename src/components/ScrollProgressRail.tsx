interface ScrollProgressRailProps {
  progress: number
}

export function ScrollProgressRail({ progress }: ScrollProgressRailProps) {
  // Hide while still in hero idle state
  const opacity = Math.min(1, progress / 0.06)
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 lg:block"
      style={{ opacity }}
    >
      <div className="flex flex-col items-center gap-3">
        <span className="text-[9px] font-medium uppercase tracking-[0.42em] text-white/55">
          Journey
        </span>
        <span className="relative h-44 w-[2px] overflow-hidden rounded-full bg-white/10">
          <span
            className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-white via-[#c8b8ff] to-[#4dd9ff]"
            style={{
              height: `${Math.max(6, progress * 100)}%`,
              boxShadow: '0 0 18px rgba(157,107,255,0.55)',
            }}
          />
        </span>
        <span className="font-display text-[11px] tabular-nums text-white/70">
          {String(Math.round(progress * 100)).padStart(2, '0')}
        </span>
      </div>
    </div>
  )
}
