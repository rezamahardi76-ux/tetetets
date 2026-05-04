interface HeroProps {
  /** Scroll progress in [0, 1]. Used to subtly fade hero UI as user scrolls. */
  progress: number
}

const avatars = [
  'linear-gradient(135deg, #4dd9ff, #9d6bff)',
  'linear-gradient(135deg, #ff4dd2, #ffb86b)',
  'linear-gradient(135deg, #c8b8ff, #4dd9ff)',
]

export function Hero({ progress }: HeroProps) {
  // Fade hero content as user scrolls — fully visible at top, fully faded by 25% scroll.
  const fade = Math.max(0, 1 - progress / 0.25)
  const lift = -progress * 60 // subtle parallax lift, in px

  return (
    <section
      id="experience"
      className="relative flex min-h-[100svh] items-center justify-center px-6 pt-28 sm:pt-36"
      style={{
        opacity: fade,
        transform: `translate3d(0, ${lift}px, 0)`,
        transition: 'opacity 200ms linear',
      }}
    >
      <div className="relative mx-auto flex w-full max-w-[960px] flex-col items-center text-center">
        {/* Floating social-proof badge */}
        <div
          className="float-slow inline-flex items-center gap-3 rounded-full border px-4 py-1.5 shadow-[0_8px_30px_-10px_rgba(157,107,255,0.4)] backdrop-blur-xl"
          style={{
            background: 'rgba(255,255,255,0.05)',
            borderColor: 'rgba(255,255,255,0.12)',
          }}
        >
          <div className="flex -space-x-2">
            {avatars.map((bg, i) => (
              <span
                key={i}
                className="relative inline-block h-5 w-5 rounded-full ring-2 ring-[#04050b]"
                style={{ background: bg }}
              >
                <span
                  className="absolute -bottom-0 -right-0 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 ring-1 ring-[#04050b]"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/80">
            Trusted by visionary creators worldwide
          </span>
        </div>

        {/* Headline */}
        <h1 className="mt-9 font-display text-[64px] font-semibold leading-[0.95] tracking-tight sm:text-[80px] lg:text-[100px]">
          <span className="cinematic-headline block">Beyond Human</span>
          <span className="cinematic-headline block">Imagination</span>
        </h1>

        {/* Subheading */}
        <p
          className="mx-auto mt-7 max-w-[760px] text-[17px] font-light leading-[1.65] tracking-[0.005em] text-white/[0.85] sm:text-[19px]"
          style={{
            textShadow:
              '0 2px 24px rgba(4,5,11,0.85), 0 0 12px rgba(4,5,11,0.6)',
          }}
        >
          An immersive interstellar AI experience blending cinematic
          storytelling, futuristic technology, and limitless digital
          exploration.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:gap-4">
          <button
            type="button"
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/30 bg-white/95 px-7 py-3.5 text-[14px] font-semibold text-[#04050b] shadow-[0_0_50px_-8px_rgba(157,107,255,0.55),0_0_80px_-20px_rgba(77,217,255,0.45)] transition-all duration-500 hover:scale-[1.05] hover:bg-white hover:shadow-[0_0_60px_-2px_rgba(255,77,210,0.55),0_0_100px_-15px_rgba(77,217,255,0.6)]"
          >
            <span className="relative z-10">Start Journey</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="relative z-10 h-4 w-4 transition-transform duration-500 group-hover:translate-x-1"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
            {/* shimmering sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(120deg,transparent_30%,rgba(255,255,255,0.55)_50%,transparent_70%)] transition-transform duration-700 group-hover:translate-x-full"
            />
          </button>

          <button
            type="button"
            className="group inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-[14px] font-medium text-white/90 backdrop-blur-xl transition-all duration-500 hover:border-white/30 hover:bg-white/10 hover:text-white"
            style={{
              borderColor: 'rgba(255,255,255,0.14)',
              background: 'rgba(255,255,255,0.04)',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 transition-transform duration-500 group-hover:scale-110"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m10 8 6 4-6 4z" fill="currentColor" />
            </svg>
            Watch Cinematic
          </button>
        </div>

        {/* Scroll hint */}
        <div className="mt-20 flex flex-col items-center gap-2 text-white/40">
          <span className="text-[10px] font-medium uppercase tracking-[0.32em]">
            Scroll to enter
          </span>
          <span className="relative inline-block h-9 w-[1px] overflow-hidden bg-white/10">
            <span
              className="absolute inset-x-0 top-0 h-3 bg-white/80"
              style={{ animation: 'drift 2.4s ease-in-out infinite' }}
            />
          </span>
        </div>
      </div>
    </section>
  )
}
