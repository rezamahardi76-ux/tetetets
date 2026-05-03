import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Starfield } from "./components/Starfield";
import { Header } from "./components/Header";
import { FilterBar } from "./components/FilterBar";
import { EarthGlobe } from "./components/EarthGlobe";
import type { RadioGlobeMarker } from "./components/EarthGlobe";
import { EventList } from "./components/EventList";
import { StatsHud } from "./components/StatsHud";
import { DetailPanel } from "./components/DetailPanel";
import { RadioDock } from "./components/RadioDock";
import { useEonetEvents } from "./hooks/useEonetEvents";
import { useRadio } from "./hooks/useRadio";
import { getEventPoint } from "./api/eonet";

export default function App(): React.ReactElement {
  const { events, categories, loading, error, lastUpdated, refetch } =
    useEonetEvents(60, 350);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showRadioLayer, setShowRadioLayer] = useState(true);
  const [radioOpen, setRadioOpen] = useState(false);
  const radio = useRadio();

  // Keep only events with a usable point/polygon and apply filters.
  const usableEvents = useMemo(
    () => events.filter((e) => getEventPoint(e) !== null),
    [events],
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return usableEvents.filter((e) => {
      if (
        activeCategory &&
        !e.categories.some((c) => c.id === activeCategory)
      ) {
        return false;
      }
      if (q.length === 0) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.categories.some((c) => c.title.toLowerCase().includes(q)) ||
        e.sources.some((s) => s.id.toLowerCase().includes(q))
      );
    });
  }, [usableEvents, activeCategory, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of usableEvents) {
      for (const c of e.categories) {
        map[c.id] = (map[c.id] ?? 0) + 1;
      }
    }
    return map;
  }, [usableEvents]);

  // Selection is derived from the full event list so the detail panel keeps
  // working even if filters would otherwise hide the marker.
  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedId) ?? null,
    [events, selectedId],
  );

  const handleSelect = useCallback((event: { id: string } | null) => {
    setSelectedId(event?.id ?? null);
    if (event) setAutoRotate(false);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedId(null);
  }, []);

  const handleSelectCountry = useCallback(
    (marker: RadioGlobeMarker | null) => {
      if (!marker) return;
      radio.setSelectedCountry({ iso2: marker.iso2, name: marker.name });
      radio.setQuery("");
      setRadioOpen(true);
      setAutoRotate(false);
    },
    [radio],
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-cosmos-900 text-white">
      <Starfield />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-90"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 noise"
      />

      <Header
        loading={loading}
        lastUpdated={lastUpdated}
        onRefresh={refetch}
      />

      <main className="relative z-10 grid h-[calc(100vh-88px)] grid-cols-1 gap-3 px-3 pt-3 pb-3 sm:gap-4 sm:px-6 sm:pt-4 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Globe + stats */}
        <section className="relative flex min-h-[60vh] flex-col gap-3 overflow-hidden">
          <div className="glass relative flex-1 overflow-hidden rounded-3xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-aurora opacity-50 mix-blend-screen"
            />
            <EarthGlobe
              events={filteredEvents}
              selectedId={selectedId}
              onSelect={handleSelect}
              autoRotate={autoRotate}
              radioCountries={radio.countries}
              selectedCountryIso2={radio.selectedCountry?.iso2 ?? null}
              onSelectCountry={handleSelectCountry}
              showRadioLayer={showRadioLayer}
            />

            <GlobeOverlay
              loading={loading}
              error={error}
              total={filteredEvents.length}
              autoRotate={autoRotate}
              onToggleRotate={() => setAutoRotate((r) => !r)}
              showRadioLayer={showRadioLayer}
              onToggleRadio={() => setShowRadioLayer((r) => !r)}
              radioCountryCount={radio.countries.length}
            />
          </div>

          <StatsHud events={filteredEvents} />
        </section>

        {/* Sidebar */}
        <aside className="flex min-h-0 flex-col gap-3">
          <FilterBar
            categories={categories}
            active={activeCategory}
            onChange={setActiveCategory}
            query={query}
            onQueryChange={setQuery}
            counts={counts}
            total={filteredEvents.length}
          />
          <div className="min-h-[40vh] flex-1 overflow-hidden">
            <EventList
              events={filteredEvents}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          </div>
          <Footer />
        </aside>
      </main>

      <DetailPanel event={selectedEvent} onClose={handleClose} />

      <RadioDock
        open={radioOpen}
        setOpen={setRadioOpen}
        stations={radio.stations}
        current={radio.current}
        status={radio.status}
        errorMessage={radio.errorMessage}
        catalogueLoading={radio.catalogueLoading}
        catalogueError={radio.catalogueError}
        query={radio.query}
        setQuery={radio.setQuery}
        selectedCountry={radio.selectedCountry}
        setSelectedCountry={radio.setSelectedCountry}
        refreshCatalogue={radio.refreshCatalogue}
        volume={radio.volume}
        setVolume={radio.setVolume}
        play={radio.play}
        toggle={radio.toggle}
        next={radio.next}
        prev={radio.prev}
      />
    </div>
  );
}

interface GlobeOverlayProps {
  loading: boolean;
  error: string | null;
  total: number;
  autoRotate: boolean;
  onToggleRotate: () => void;
  showRadioLayer: boolean;
  onToggleRadio: () => void;
  radioCountryCount: number;
}

function GlobeOverlay({
  loading,
  error,
  total,
  autoRotate,
  onToggleRotate,
  showRadioLayer,
  onToggleRadio,
  radioCountryCount,
}: GlobeOverlayProps): React.ReactElement {
  return (
    <>
      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-2 sm:left-5 sm:top-5">
        <Badge>EARTH · LIVE</Badge>
        <span className="font-display text-2xl font-semibold leading-tight text-white drop-shadow-[0_2px_24px_rgba(124,77,255,0.5)] sm:text-3xl">
          <span className="text-gradient">Pulse</span> of our planet
        </span>
        <span className="max-w-[18rem] text-xs text-white/60 sm:text-sm">
          Real-time natural events curated by NASA Earth Observatory's EONET.
          Click a marker to reveal its story.
        </span>
      </div>

      <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-5 sm:top-5">
        <button
          type="button"
          onClick={onToggleRadio}
          className={
            "glass pointer-events-auto inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-wider transition hover:text-white " +
            (showRadioLayer
              ? "text-nebula-cyan ring-1 ring-nebula-cyan/40"
              : "text-white/55")
          }
          title={
            showRadioLayer ? "Hide radio layer" : "Show radio layer"
          }
        >
          <span aria-hidden>📻</span>
          Radio {radioCountryCount > 0 && `· ${radioCountryCount}`}
        </button>
        <button
          type="button"
          onClick={onToggleRotate}
          className="glass pointer-events-auto inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-white/85 transition hover:text-white"
          title={autoRotate ? "Pause rotation" : "Resume rotation"}
        >
          {autoRotate ? <PauseIcon /> : <PlayIcon />}
          {autoRotate ? "Auto rotate" : "Paused"}
        </button>
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          >
            <div className="glass-strong flex items-center gap-3 rounded-full px-4 py-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-nebula-cyan/80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-nebula-cyan" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/85">
                Syncing EONET telemetry…
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="pointer-events-auto absolute inset-x-4 bottom-4 rounded-2xl border border-nebula-pink/40 bg-cosmos-900/80 px-4 py-3 text-sm text-white/85 backdrop-blur sm:inset-x-5 sm:bottom-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-nebula-pink">
            Connection issue
          </p>
          <p className="mt-1 text-white/85">{error}</p>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 sm:block">
        <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/45">
          drag · zoom · click pulses · {total} events
        </span>
      </div>
    </>
  );
}

function Badge({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <span className="pointer-events-none inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/60 backdrop-blur">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-nebula-cyan/70" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-nebula-cyan" />
      </span>
      {children}
    </span>
  );
}

function PauseIcon(): React.ReactElement {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}
function PlayIcon(): React.ReactElement {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function Footer(): React.ReactElement {
  return (
    <div className="glass flex items-center justify-between rounded-2xl px-3 py-2 text-[10px] text-white/55 sm:px-4">
      <span className="font-mono uppercase tracking-[0.18em]">
        Built with NASA EONET
      </span>
      <a
        href="https://eonet.gsfc.nasa.gov/"
        target="_blank"
        rel="noreferrer"
        className="font-mono uppercase tracking-[0.18em] hover:text-white"
      >
        eonet.gsfc.nasa.gov ↗
      </a>
    </div>
  );
}
