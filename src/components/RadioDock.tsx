import { AnimatePresence, motion } from "framer-motion";
import type { RadioStation } from "../api/radio";
import type {
  RadioCountrySelection,
  RadioStatus,
} from "../hooks/useRadio";

interface RadioDockProps {
  open: boolean;
  setOpen: (next: boolean | ((prev: boolean) => boolean)) => void;
  stations: RadioStation[];
  current: RadioStation | null;
  status: RadioStatus;
  errorMessage: string | null;
  catalogueLoading: boolean;
  catalogueError: string | null;
  query: string;
  setQuery: (q: string) => void;
  selectedCountry: RadioCountrySelection | null;
  setSelectedCountry: (c: RadioCountrySelection | null) => void;
  refreshCatalogue: () => void;
  volume: number;
  setVolume: (v: number) => void;
  play: (s: RadioStation) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
}

export function RadioDock(props: RadioDockProps): React.ReactElement {
  const {
    open,
    setOpen,
    stations,
    current,
    status,
    errorMessage,
    catalogueLoading,
    catalogueError,
    query,
    setQuery,
    selectedCountry,
    setSelectedCountry,
    refreshCatalogue,
    volume,
    setVolume,
    play,
    toggle,
    next,
    prev,
  } = props;

  const toggleOpen = (): void => setOpen((o) => !o);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-2 pb-2 sm:px-4 sm:pb-4">
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.4 }}
        className="pointer-events-auto w-full max-w-3xl"
      >
        <AnimatePresence>
          {open && (
            <BrowsePanel
              stations={stations}
              current={current}
              loading={catalogueLoading}
              error={catalogueError}
              query={query}
              setQuery={setQuery}
              selectedCountry={selectedCountry}
              setSelectedCountry={setSelectedCountry}
              refreshCatalogue={refreshCatalogue}
              onPick={(s) => {
                play(s);
                setOpen(false);
              }}
              onClose={() => setOpen(false)}
            />
          )}
        </AnimatePresence>

        <PlayerBar
          current={current}
          status={status}
          errorMessage={errorMessage}
          volume={volume}
          setVolume={setVolume}
          onToggle={toggle}
          onNext={next}
          onPrev={prev}
          onOpen={toggleOpen}
          isBrowseOpen={open}
          selectedCountry={selectedCountry}
        />
      </motion.div>
    </div>
  );
}

interface PlayerBarProps {
  current: RadioStation | null;
  status: RadioStatus;
  errorMessage: string | null;
  volume: number;
  setVolume: (v: number) => void;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpen: () => void;
  isBrowseOpen: boolean;
  selectedCountry: RadioCountrySelection | null;
}

function PlayerBar({
  current,
  status,
  errorMessage,
  volume,
  setVolume,
  onToggle,
  onNext,
  onPrev,
  onOpen,
  isBrowseOpen,
  selectedCountry,
}: PlayerBarProps): React.ReactElement {
  const isActive = status === "playing";
  return (
    <div className="glass-strong relative flex items-center gap-3 overflow-hidden rounded-2xl px-3 py-2.5 sm:px-4">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-nebula-cyan/60 to-transparent"
      />

      {/* Album artwork / equalizer */}
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cosmos-700 sm:h-14 sm:w-14">
        {current?.favicon ? (
          <img
            src={current.favicon}
            alt=""
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-nebula-purple/60 via-cosmos-700 to-nebula-cyan/40 mix-blend-overlay"
        />
        <Equalizer active={isActive} />
      </div>

      {/* Title + meta */}
      <button
        type="button"
        onClick={onOpen}
        className="group min-w-0 flex-1 text-left"
        title="Browse stations"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-nebula-cyan/85">
          {statusLabel(status)} · cosmic radio
          {selectedCountry ? ` · ${selectedCountry.name}` : ""}
        </p>
        <p className="truncate text-sm font-semibold text-white">
          {current ? current.name : "Klik pin 📻 di globe atau buka browser"}
        </p>
        <p className="truncate font-mono text-[10px] text-white/45">
          {current
            ? formatStationMeta(current)
            : `${isBrowseOpen ? "Tutup" : "Buka"} browser stasiun`}
        </p>
      </button>

      {/* Controls */}
      <div className="flex items-center gap-1">
        <IconButton title="Previous" onClick={onPrev} disabled={!current}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <path d="M6 6h2v12H6zM20 6v12L9 12z" />
          </svg>
        </IconButton>
        <button
          type="button"
          onClick={onToggle}
          disabled={!current}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-cosmic-gradient bg-[length:200%_200%] text-cosmos-900 shadow-glow transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
          title={isActive ? "Pause" : "Play"}
        >
          {status === "loading" ? (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 animate-spin"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
            </svg>
          ) : isActive ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <IconButton title="Next" onClick={onNext} disabled={!current}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <path d="M16 6h2v12h-2zM4 6v12l11-6z" />
          </svg>
        </IconButton>
      </div>

      {/* Volume */}
      <div className="hidden items-center gap-2 sm:flex">
        <VolumeIcon volume={volume} />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/15 accent-nebula-cyan"
        />
      </div>

      {/* Browse toggle (mobile) */}
      <IconButton
        title={isBrowseOpen ? "Hide stations" : "Browse stations"}
        onClick={onOpen}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          {isBrowseOpen ? (
            <path d="M6 9l6 6 6-6H6z" />
          ) : (
            <path d="M6 15l6-6 6 6H6z" />
          )}
        </svg>
      </IconButton>

      {errorMessage && (
        <span className="absolute inset-x-3 -top-7 truncate rounded-md border border-nebula-pink/40 bg-cosmos-900/80 px-2 py-1 text-center font-mono text-[10px] uppercase tracking-wider text-nebula-pink">
          {errorMessage}
        </span>
      )}
    </div>
  );
}

interface BrowsePanelProps {
  stations: RadioStation[];
  current: RadioStation | null;
  loading: boolean;
  error: string | null;
  query: string;
  setQuery: (q: string) => void;
  selectedCountry: RadioCountrySelection | null;
  setSelectedCountry: (c: RadioCountrySelection | null) => void;
  refreshCatalogue: () => void;
  onPick: (s: RadioStation) => void;
  onClose: () => void;
}

const QUICK_TAGS = [
  "ambient",
  "lofi",
  "chillout",
  "space",
  "synthwave",
  "jazz",
  "indonesian",
  "classical",
];

function BrowsePanel({
  stations,
  current,
  loading,
  error,
  query,
  setQuery,
  selectedCountry,
  setSelectedCountry,
  refreshCatalogue,
  onPick,
  onClose,
}: BrowsePanelProps): React.ReactElement {
  return (
    <motion.div
      key="browse-panel"
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 24, opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-strong mb-2 flex max-h-[60vh] flex-col overflow-hidden rounded-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-nebula-cyan">
            Cosmic Radio · radio-browser.info
          </p>
          <p className="mt-0.5 text-sm text-white/80">
            {loading ? "Mencari frekuensi…" : `${stations.length} stasiun`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close radio browser"
          className="rounded-full border border-white/10 bg-white/[0.05] p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <svg
            className="h-4 w-4"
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

      <div className="border-b border-white/5 px-4 py-3">
        {selectedCountry && (
          <div className="mb-2 flex items-center justify-between rounded-xl border border-nebula-cyan/40 bg-nebula-cyan/5 px-3 py-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-nebula-cyan">
                Filter negara
              </p>
              <p className="text-sm font-medium text-white">
                {selectedCountry.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCountry(null)}
              className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] uppercase tracking-wider text-white/70 transition hover:bg-white/[0.08] hover:text-white"
            >
              clear
            </button>
          </div>
        )}
        <div className="glass flex items-center gap-2 rounded-full px-3 py-2">
          <SearchIcon />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama stasiun, genre, atau negara…"
            className="w-full bg-transparent font-mono text-xs uppercase tracking-wider text-white/85 outline-none placeholder:text-white/30"
            aria-label="Search radio stations"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-white/40 hover:text-white"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <button
            type="button"
            onClick={refreshCatalogue}
            className="text-white/40 transition hover:text-white"
            aria-label="Refresh"
            title="Refresh"
          >
            <svg
              className="h-4 w-4"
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
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => setQuery(tag)}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/75 transition hover:border-nebula-cyan/60 hover:text-white"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {error && (
          <div className="m-2 rounded-xl border border-nebula-pink/40 bg-cosmos-900/60 px-4 py-3 text-sm text-white/80">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-nebula-pink">
              Radio mirror error
            </p>
            <p>{error}</p>
          </div>
        )}
        {loading && stations.length === 0 ? (
          <Skeleton />
        ) : stations.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-8 text-center text-white/60">
            <span className="text-3xl">📡</span>
            <p>No station match. Coba kata kunci lain.</p>
          </div>
        ) : (
          <ul role="list">
            {stations.map((s, idx) => (
              <li key={s.stationuuid}>
                <StationRow
                  station={s}
                  index={idx}
                  isActive={current?.stationuuid === s.stationuuid}
                  onClick={() => onPick(s)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  );
}

interface StationRowProps {
  station: RadioStation;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

function StationRow({
  station,
  index,
  isActive,
  onClick,
}: StationRowProps): React.ReactElement {
  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.012, 0.3) }}
      onClick={onClick}
      className={
        "group mb-1 flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-left transition hover:bg-white/[0.04] " +
        (isActive ? "bg-white/[0.05] ring-1 ring-nebula-cyan/60" : "")
      }
    >
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cosmos-700">
        {station.favicon ? (
          <img
            src={station.favicon}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-nebula-purple/40 to-nebula-cyan/40 opacity-60"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white/90">
          {station.name}
        </p>
        <p className="truncate font-mono text-[10px] text-white/45">
          {formatStationMeta(station)}
        </p>
      </div>
      <span className="shrink-0 font-mono text-[10px] text-white/40">
        ♥ {formatVotes(station.votes)}
      </span>
      <span
        aria-hidden
        className="text-white/30 transition group-hover:translate-x-0.5 group-hover:text-white"
      >
        ▶
      </span>
    </motion.button>
  );
}

interface IconButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  title?: string;
  disabled?: boolean;
}

function IconButton({
  children,
  onClick,
  title,
  disabled,
}: IconButtonProps): React.ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className="rounded-full border border-white/10 bg-white/[0.04] p-2 text-white/80 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Equalizer({ active }: { active: boolean }): React.ReactElement {
  return (
    <div className="relative z-10 flex h-6 items-end gap-0.5">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={
            "w-1 rounded-full bg-gradient-to-t from-nebula-cyan to-nebula-pink " +
            (active ? "animate-eq" : "")
          }
          style={{
            height: active ? "100%" : "20%",
            animationDelay: `${i * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}

function VolumeIcon({ volume }: { volume: number }): React.ReactElement {
  const muted = volume <= 0.001;
  return (
    <svg
      className="h-4 w-4 text-white/55"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      {!muted && volume < 0.55 && <path d="M15.5 8.5a5 5 0 0 1 0 7" />}
      {!muted && volume >= 0.55 && (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a9 9 0 0 1 0 14" />
        </>
      )}
      {muted && <path d="M22 9l-6 6m0-6 6 6" />}
    </svg>
  );
}

function SearchIcon(): React.ReactElement {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-white/40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function Skeleton(): React.ReactElement {
  return (
    <div className="space-y-1.5 p-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-xl px-3 py-2"
        >
          <div className="h-10 w-10 animate-pulse rounded-lg bg-white/10" />
          <div className="flex-1 space-y-1">
            <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
            <div className="h-2 w-1/3 animate-pulse rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

function statusLabel(status: RadioStatus): string {
  switch (status) {
    case "playing":
      return "On air";
    case "loading":
      return "Tuning";
    case "paused":
      return "Paused";
    case "error":
      return "Off air";
    default:
      return "Standby";
  }
}

function formatStationMeta(s: RadioStation): string {
  const parts: string[] = [];
  if (s.country) parts.push(s.country);
  if (s.codec && s.bitrate) parts.push(`${s.codec} · ${s.bitrate}kbps`);
  else if (s.codec) parts.push(s.codec);
  if (s.tags) {
    const firstTag = s.tags.split(",")[0]?.trim();
    if (firstTag) parts.push(firstTag);
  }
  return parts.join(" · ");
}

function formatVotes(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}
