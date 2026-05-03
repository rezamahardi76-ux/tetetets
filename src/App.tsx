import { useCallback, useMemo, useRef, useState } from "react";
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
import { StatusStrip } from "./components/StatusStrip";
import { Reveal } from "./components/Reveal";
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
  const dashRef = useRef<HTMLDivElement | null>(null);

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
      // Smooth-scroll the dashboard into view so the user sees the result.
      window.requestAnimationFrame(() => {
        dashRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    },
    [radio],
  );

  // Auto-scroll into the dashboard the first time the user explicitly clicks
  // "launch terminal" — also smooth-syncs nav anchor jumps.
  const launchDashboard = useCallback(() => {
    dashRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-black text-white">
      {/* Background layers (fixed under all sections) */}
      <Starfield />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-20 scan-grid opacity-60"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 noise"
      />
      {/* Corner stripes (Nexus motif) */}
      <div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-0 h-32 w-8 diag-stripes"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed right-0 top-0 z-0 h-32 w-8 diag-stripes"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-7 right-0 z-0 h-32 w-8 diag-stripes"
      />

      <Header
        loading={loading}
        lastUpdated={lastUpdated}
        onRefresh={refetch}
        events={filteredEvents.length}
        radioRegions={radio.countries.length}
      />

      {/* Hero — Nexus-style: huge masked headline left, sticky globe right. */}
      <section className="relative z-10">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 pt-8 pb-12 sm:px-6 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:pt-20">
          <div className="flex min-h-[60vh] flex-col justify-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
              // astra_feed active — eonet_v3 — radio_browser_global
            </p>

            <h1 className="mt-6 font-display text-5xl font-semibold leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-[7rem]">
              <Reveal variant="mask">Pulse of</Reveal>
              <br />
              <Reveal variant="mask" delay={120}>
                <span className="text-white">Digital </span>
                <span className="text-ash-300">[</span>
                <span className="text-white">Earth</span>
                <span className="text-ash-300">]</span>
              </Reveal>
            </h1>

            <Reveal delay={300}>
              <p className="mt-7 max-w-md font-mono text-xs uppercase leading-relaxed tracking-[0.16em] text-ash-200 sm:text-sm">
                Real-time intelligence on natural events, planetary signals, and
                global radio broadcasts. Engineered for those who watch the
                planet move.
              </p>
            </Reveal>

            <Reveal delay={500}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={launchDashboard}
                  className="group inline-flex items-center gap-2 border border-white/30 bg-white/[0.02] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white transition hover:border-signal-cyan hover:bg-signal-cyan/[0.06]"
                >
                  Launch Terminal
                  <span aria-hidden className="text-signal-cyan">»»</span>
                </button>
                <a
                  href="#radio-grid"
                  className="group inline-flex items-center gap-2 border border-white/15 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.22em] text-ash-200 transition hover:border-white/40 hover:text-white"
                >
                  View Radio Grid
                  <span aria-hidden>→</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* Sticky globe canvas */}
          <div className="relative">
            <div
              className="frame brackets relative h-[60vh] min-h-[420px] w-full overflow-hidden lg:sticky lg:top-24 lg:h-[72vh]"
              style={
                { ["--glitch-bg" as string]: "none" } as React.CSSProperties
              }
            >
              <span className="br-bl" aria-hidden />
              <span className="br-br" aria-hidden />
              {/* corner labels */}
              <span className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[10px] uppercase tracking-[0.32em] text-ash-200">
                //earth_pulse
              </span>
              <span className="pointer-events-none absolute right-3 top-3 z-10 font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
                {filteredEvents.length.toString().padStart(3, "0")}_events
              </span>
              <span className="pointer-events-none absolute bottom-3 left-3 z-10 font-mono text-[10px] uppercase tracking-[0.32em] text-ash-200">
                lat:: {radio.countries.length}_radio_regions
              </span>
              <span className="pointer-events-none absolute bottom-3 right-3 z-10 font-mono text-[10px] uppercase tracking-[0.32em] text-ash-200">
                proj:: orthographic
              </span>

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

              <span className="scanlines" aria-hidden />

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
          </div>
        </div>
      </section>

      {/* Marquee — data ticker between sections */}
      <DataTicker
        items={[
          `astra_protocol::v2.4`,
          `eonet::active`,
          `events::${filteredEvents.length}`,
          `radio_regions::${radio.countries.length}`,
          `feed_latency::12ms`,
          `frequency_band::global`,
          `auto_rotate::${autoRotate ? "on" : "off"}`,
        ]}
      />

      {/* Dashboard — main interactive section */}
      <section
        id="globe"
        ref={dashRef}
        className="relative z-10 border-t border-white/[0.06]"
      >
        <div className="mx-auto max-w-[1600px] px-4 pt-10 sm:px-6">
          <SectionHeader
            eyebrow="// section_01"
            title="Live Telemetry"
            sub="Drag the globe, click pulses, filter by category. Every marker maps to a verified NASA EONET event."
          />

          <div className="mt-6 grid grid-cols-1 gap-3 pb-12 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex flex-col gap-3">
              <div className="frame relative h-[58vh] min-h-[420px] overflow-hidden">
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
                <span className="scanlines" aria-hidden />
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
              <Reveal delay={120}>
                <StatsHud events={filteredEvents} />
              </Reveal>
            </div>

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
            </aside>
          </div>
        </div>
      </section>

      {/* Radio grid section */}
      <section
        id="radio-grid"
        className="relative z-10 border-t border-white/[0.06]"
      >
        <div className="mx-auto max-w-[1600px] px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeader
            eyebrow="// section_02"
            title="Cosmic Radio Grid"
            sub="Tune in to live broadcasts from any region on the globe. Click a country pin or pick from the catalogue below — the player floats over every section."
          />

          <Reveal delay={120}>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {radio.countries.slice(0, 12).map((c) => {
                const isActive =
                  radio.selectedCountry?.iso2 === c.iso_3166_1;
                return (
                  <button
                    key={c.iso_3166_1}
                    type="button"
                    onClick={() => {
                      radio.setSelectedCountry({
                        iso2: c.iso_3166_1,
                        name: c.name,
                      });
                      radio.setQuery("");
                      setRadioOpen(true);
                    }}
                    className={
                      "group flex flex-col items-start gap-2 border bg-black px-3 py-3 text-left transition hover:border-signal-cyan/60 " +
                      (isActive
                        ? "border-signal-cyan/80 bg-signal-cyan/[0.05]"
                        : "border-white/[0.08] hover:bg-white/[0.03]")
                    }
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
                      {c.iso_3166_1}
                    </span>
                    <span className="line-clamp-1 text-sm font-medium text-white">
                      {c.name}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300">
                      {c.stationcount.toLocaleString()} stations »
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={300}>
            <p className="mt-6 max-w-2xl font-mono text-[11px] uppercase tracking-[0.18em] text-ash-300">
              {radio.countries.length} countries indexed via radio-browser.info
              · click any 📻 pin on the globe to filter by region
            </p>
          </Reveal>
        </div>
      </section>

      {/* Protocol section */}
      <section id="protocol" className="relative z-10 border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1600px] px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeader
            eyebrow="// section_03"
            title="Protocol"
            sub="ASTRA streams open data — no auth, no tracking. Built on Vite, React, three.js, NASA EONET v3, and radio-browser.info."
          />

          <Reveal delay={120}>
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <ProtocolCard
                code="01"
                title="EONET v3"
                desc="Earth Observatory Natural Event Tracker — curated natural-event metadata from NASA observatories."
                href="https://eonet.gsfc.nasa.gov/"
              />
              <ProtocolCard
                code="02"
                title="radio-browser.info"
                desc="Community-maintained directory of 50,000+ radio streams indexed by country, tag, codec & bitrate."
                href="https://www.radio-browser.info/"
              />
              <ProtocolCard
                code="03"
                title="globe.gl + three.js"
                desc="WebGL globe with HTML overlay layer for clickable country pins. Renders smoothly on commodity GPUs."
                href="https://globe.gl/"
              />
            </div>
          </Reveal>
        </div>
      </section>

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

      <StatusStrip
        events={filteredEvents.length}
        radioRegions={radio.countries.length}
        loading={loading}
      />
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub: string;
}): React.ReactElement {
  return (
    <div className="flex flex-col gap-3 border-b border-white/[0.06] pb-5">
      <Reveal>
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
          {eyebrow}
        </p>
      </Reveal>
      <Reveal variant="mask" delay={80}>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          {title}
        </h2>
      </Reveal>
      <Reveal delay={200}>
        <p className="max-w-2xl font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-ash-200 sm:text-sm">
          {sub}
        </p>
      </Reveal>
    </div>
  );
}

function ProtocolCard({
  code,
  title,
  desc,
  href,
}: {
  code: string;
  title: string;
  desc: string;
  href: string;
}): React.ReactElement {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group frame brackets relative flex flex-col gap-3 px-4 py-6 transition hover:border-signal-cyan/60"
    >
      <span className="br-bl" aria-hidden />
      <span className="br-br" aria-hidden />
      <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
        // {code}
      </span>
      <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
        {title}
      </h3>
      <p className="text-sm text-ash-100">{desc}</p>
      <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ash-300 transition group-hover:text-signal-cyan">
        view source ↗
      </span>
    </a>
  );
}

function DataTicker({ items }: { items: string[] }): React.ReactElement {
  // Duplicate so the marquee loops seamlessly.
  const doubled = [...items, ...items, ...items, ...items];
  return (
    <div className="relative z-10 overflow-hidden border-y border-white/[0.06] bg-black/85 py-2">
      <div className="marquee gap-8 font-mono text-[10px] uppercase tracking-[0.32em] text-ash-200">
        {doubled.map((it, i) => (
          <span key={i} className="flex shrink-0 items-center gap-3">
            <span className="text-signal-cyan">//</span>
            <span>{it}</span>
            <span className="text-white/15">•</span>
          </span>
        ))}
      </div>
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
  autoRotate,
  onToggleRotate,
  showRadioLayer,
  onToggleRadio,
  radioCountryCount,
}: GlobeOverlayProps): React.ReactElement {
  return (
    <>
      <div className="pointer-events-none absolute right-3 top-12 z-20 flex flex-col items-end gap-2">
        <OverlayButton
          onClick={onToggleRadio}
          active={showRadioLayer}
          label={`radio${radioCountryCount > 0 ? `·${radioCountryCount}` : ""}`}
          icon={<span aria-hidden>📻</span>}
          title={showRadioLayer ? "Hide radio layer" : "Show radio layer"}
        />
        <OverlayButton
          onClick={onToggleRotate}
          active={autoRotate}
          label={autoRotate ? "auto_rotate" : "paused"}
          icon={autoRotate ? <PauseIcon /> : <PlayIcon />}
          title={autoRotate ? "Pause rotation" : "Resume rotation"}
        />
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          >
            <div className="border border-signal-cyan/40 bg-black/85 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.32em] text-signal-cyan">
              <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-signal-cyan align-middle" />
              syncing eonet telemetry…
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="pointer-events-auto absolute inset-x-3 bottom-10 border border-signal-red/40 bg-black/90 px-4 py-3 text-sm text-white/85">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-signal-red">
            // connection_issue
          </p>
          <p className="mt-1 text-white/85">{error}</p>
        </div>
      )}
    </>
  );
}

function OverlayButton({
  onClick,
  active,
  label,
  icon,
  title,
}: {
  onClick: () => void;
  active: boolean;
  label: string;
  icon: React.ReactNode;
  title: string;
}): React.ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={
        "pointer-events-auto inline-flex items-center gap-2 border bg-black/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] transition " +
        (active
          ? "border-signal-cyan/60 text-signal-cyan"
          : "border-white/15 text-ash-200 hover:border-white/30 hover:text-white")
      }
    >
      {icon}
      {label}
    </button>
  );
}

function PauseIcon(): React.ReactElement {
  return (
    <svg
      className="h-3 w-3"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <rect x="6" y="5" width="4" height="14" />
      <rect x="14" y="5" width="4" height="14" />
    </svg>
  );
}
function PlayIcon(): React.ReactElement {
  return (
    <svg
      className="h-3 w-3"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

