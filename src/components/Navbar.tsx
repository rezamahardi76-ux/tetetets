const links = ['Experience', 'Technology', 'Universe', 'Journey', 'About']

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6">
      <nav
        className="flex w-full max-w-[1320px] items-center justify-between gap-4 rounded-full border px-4 py-2.5 shadow-[0_10px_40px_-15px_rgba(157,107,255,0.35)] backdrop-blur-2xl sm:px-6 sm:py-3"
        style={{
          background: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
        aria-label="Primary"
      >
        {/* Logo */}
        <a
          href="#"
          className="group flex items-center gap-2.5 pl-1 pr-2 text-white/90"
          aria-label="NOVA home"
        >
          <span className="relative inline-flex h-7 w-7 items-center justify-center">
            <span
              className="absolute inset-0 rounded-full opacity-60 blur-[6px] transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(157,107,255,0.9), rgba(77,217,255,0.4) 60%, transparent 80%)',
              }}
            />
            <svg
              viewBox="0 0 32 32"
              className="relative h-6 w-6 text-white transition-transform duration-700 ease-out group-hover:rotate-[25deg]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="16" cy="16" r="3" fill="currentColor" />
              <ellipse cx="16" cy="16" rx="13" ry="5.5" />
              <ellipse
                cx="16"
                cy="16"
                rx="13"
                ry="5.5"
                transform="rotate(60 16 16)"
              />
              <ellipse
                cx="16"
                cy="16"
                rx="13"
                ry="5.5"
                transform="rotate(120 16 16)"
              />
            </svg>
          </span>
          <span className="font-display text-[15px] font-semibold tracking-[0.18em] text-white">
            NOVA
          </span>
        </a>

        {/* Center links */}
        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((label) => (
            <li key={label}>
              <a
                href={`#${label.toLowerCase()}`}
                className="text-[13px] font-medium tracking-wide text-white/70 transition-all duration-300 hover:text-white hover:[text-shadow:0_0_18px_rgba(157,107,255,0.6)]"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="hidden rounded-full border px-4 py-2 text-[13px] font-medium text-white/80 backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/5 hover:text-white sm:inline-flex"
            style={{
              borderColor: 'rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.03)',
            }}
          >
            Log in
          </button>
          <button
            type="button"
            className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/90 px-4 py-2 text-[13px] font-semibold text-[#04050b] shadow-[0_0_30px_-5px_rgba(255,255,255,0.6)] transition-all duration-300 hover:scale-[1.04] hover:bg-white hover:shadow-[0_0_40px_-2px_rgba(255,255,255,0.85)]"
          >
            Launch Experience
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  )
}
