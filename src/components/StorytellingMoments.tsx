interface StorytellingMomentsProps {
  /** Scroll progress in [0, 1]. */
  progress: number
}

interface Moment {
  /** Center of the moment, in [0, 1]. */
  at: number
  /** Half-width of the visibility window. */
  width: number
  text: string
  caption?: string
}

const MOMENTS: Moment[] = [
  {
    at: 0.2,
    width: 0.06,
    text: 'Powered by limitless intelligence',
    caption: 'Chapter I',
  },
  {
    at: 0.4,
    width: 0.06,
    text: 'Designed beyond Earth',
    caption: 'Chapter II',
  },
  { at: 0.6, width: 0.06, text: 'Enter the infinite', caption: 'Chapter III' },
  { at: 0.8, width: 0.06, text: 'The future begins now', caption: 'Chapter IV' },
]

function smoothPulse(progress: number, center: number, halfWidth: number) {
  const dist = Math.abs(progress - center)
  if (dist > halfWidth) return 0
  // smoothstep-like falloff
  const t = 1 - dist / halfWidth
  return t * t * (3 - 2 * t)
}

export function StorytellingMoments({ progress }: StorytellingMomentsProps) {
  return (
    <div
      aria-hidden={progress < 0.05}
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-6"
    >
      {MOMENTS.map((m) => {
        const visibility = smoothPulse(progress, m.at, m.width)
        const lift = (1 - visibility) * 18
        return (
          <div
            key={m.at}
            className="absolute inset-x-0 flex flex-col items-center text-center"
            style={{
              opacity: visibility,
              transform: `translate3d(0, ${lift}px, 0)`,
              transition: 'opacity 120ms linear, transform 120ms linear',
            }}
          >
            {m.caption && (
              <span className="mb-3 text-[10px] font-medium uppercase tracking-[0.42em] text-white/55">
                {m.caption}
              </span>
            )}
            <span
              className="font-display text-[34px] font-light leading-[1.1] tracking-tight text-white sm:text-[44px] lg:text-[56px]"
              style={{
                textShadow:
                  '0 0 40px rgba(157,107,255,0.45), 0 0 80px rgba(77,217,255,0.25)',
              }}
            >
              {m.text}
            </span>
            <span
              className="mt-6 inline-block h-px w-16 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              aria-hidden="true"
            />
          </div>
        )
      })}
    </div>
  )
}
