export function CinematicFooter() {
  return (
    <section
      id="about"
      className="relative z-10 flex min-h-[100svh] items-center justify-center px-6 pb-24 pt-40"
    >
      <div className="mx-auto flex w-full max-w-[1100px] flex-col items-center text-center">
        <span className="text-[10px] font-medium uppercase tracking-[0.42em] text-white/55">
          Final Frame
        </span>
        <h2 className="mt-6 font-display text-[44px] font-semibold leading-[1.05] tracking-tight text-white sm:text-[64px] lg:text-[84px]">
          <span className="cinematic-headline">A new era of</span>
          <br />
          <span className="cinematic-headline">cinematic intelligence</span>
        </h2>
        <p className="mx-auto mt-7 max-w-[640px] text-[16px] font-light leading-[1.65] text-white/70 sm:text-[18px]">
          Step into a universe where every interaction is choreographed light,
          motion, and emotion. Reserve your place in the next frontier.
        </p>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/95 px-7 py-3.5 text-[14px] font-semibold text-[#04050b] shadow-[0_0_55px_-8px_rgba(157,107,255,0.55)] transition-all duration-500 hover:scale-[1.04] hover:bg-white"
          >
            Reserve Access
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
          <a
            href="#experience"
            className="text-[13px] font-medium uppercase tracking-[0.28em] text-white/60 transition-colors duration-300 hover:text-white"
          >
            Return to start
          </a>
        </div>

        <div className="mt-24 flex w-full flex-col items-center justify-between gap-6 border-t border-white/10 pt-8 text-[11px] uppercase tracking-[0.28em] text-white/40 sm:flex-row">
          <span>NOVA · Interstellar OS</span>
          <span>© {new Date().getFullYear()} Cinematic Systems</span>
          <span>v1.0 · Andromeda</span>
        </div>
      </div>
    </section>
  )
}
