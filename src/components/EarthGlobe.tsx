import { useEffect, useMemo, useRef } from "react";
import Globe from "globe.gl";
import type { GlobeInstance } from "globe.gl";
import type { EonetEvent } from "../api/eonet";
import { getEventPoint } from "../api/eonet";
import { getCategoryMeta } from "../lib/categoryMeta";
import type { RadioCountry } from "../api/radio";
import { COUNTRY_CENTROIDS } from "../lib/countryCentroids";

/** globe.gl exposes htmlElementsData via three-globe; the surface area we use
 *  is loose, so we cast through this minimal interface. */
type HtmlElementAccessor = (d: object) => HTMLElement;
interface GlobeHtmlMethods {
  htmlElementsData(data: object[]): GlobeHtmlMethods;
  htmlElement(fn: HtmlElementAccessor): GlobeHtmlMethods;
  htmlAltitude(alt: number): GlobeHtmlMethods;
}
type GlobeWithHtml = GlobeInstance & GlobeHtmlMethods;

export interface GlobePoint {
  id: string;
  lat: number;
  lng: number;
  size: number;
  color: string;
  glow: string;
  event: EonetEvent;
}

export interface RadioGlobeMarker {
  iso2: string;
  name: string;
  count: number;
  lat: number;
  lng: number;
}

interface EarthGlobeProps {
  events: EonetEvent[];
  selectedId: string | null;
  onSelect: (event: EonetEvent | null) => void;
  autoRotate?: boolean;
  radioCountries?: RadioCountry[];
  selectedCountryIso2?: string | null;
  onSelectCountry?: (marker: RadioGlobeMarker | null) => void;
  showRadioLayer?: boolean;
}

const EARTH_TEXTURE =
  "https://unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg";
const EARTH_BUMP =
  "https://unpkg.com/three-globe@2.31.1/example/img/earth-topology.png";

/**
 * 3D rotating Earth using globe.gl. Plots EONET events as glowing points and
 * pulse-rings, with a soft atmosphere for cosmic vibes.
 */
export function EarthGlobe({
  events,
  selectedId,
  onSelect,
  autoRotate = true,
  radioCountries = [],
  selectedCountryIso2 = null,
  onSelectCountry,
  showRadioLayer = true,
}: EarthGlobeProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<GlobeWithHtml | null>(null);
  const onSelectCountryRef = useRef(onSelectCountry);
  useEffect(() => {
    onSelectCountryRef.current = onSelectCountry;
  }, [onSelectCountry]);

  const points = useMemo<GlobePoint[]>(() => {
    const out: GlobePoint[] = [];
    for (const event of events) {
      const pt = getEventPoint(event);
      if (!pt) continue;
      const meta = getCategoryMeta(event.categories[0]?.id);
      out.push({
        id: event.id,
        lat: pt.lat,
        lng: pt.lng,
        size: 0.55,
        color: meta.color,
        glow: meta.glow,
        event,
      });
    }
    return out;
  }, [events]);

  const radioMarkers = useMemo<RadioGlobeMarker[]>(() => {
    if (!showRadioLayer) return [];
    const out: RadioGlobeMarker[] = [];
    for (const c of radioCountries) {
      const centroid = COUNTRY_CENTROIDS[c.iso_3166_1];
      if (!centroid) continue;
      out.push({
        iso2: c.iso_3166_1,
        name: c.name,
        count: c.stationcount,
        lat: centroid.lat,
        lng: centroid.lng,
      });
    }
    return out;
  }, [radioCountries, showRadioLayer]);

  // Initialize globe once.
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const instance = new Globe(el, { animateIn: true }) as unknown as GlobeWithHtml;
    instance
      .backgroundColor("rgba(0,0,0,0)")
      .globeImageUrl(EARTH_TEXTURE)
      .bumpImageUrl(EARTH_BUMP)
      .showAtmosphere(true)
      .atmosphereColor("#7c4dff")
      .atmosphereAltitude(0.22)
      .pointAltitude(0.01)
      .pointRadius("size")
      .pointColor((d) => (d as GlobePoint).color)
      .pointResolution(8)
      .pointsMerge(false)
      .ringsData([])
      .ringColor(() => (t: number) => `rgba(255,255,255,${1 - t})`)
      .ringMaxRadius("maxR" as never)
      .ringPropagationSpeed(2)
      .ringRepeatPeriod(900)
      .onPointClick((d) => {
        const point = d as GlobePoint;
        onSelect(point.event);
      })
      .onPointHover((d) => {
        el.style.cursor = d ? "pointer" : "grab";
      })
      .htmlAltitude(0.04)
      .htmlElement((d: object) => {
        const m = d as RadioGlobeMarker;
        const node = document.createElement("button");
        node.type = "button";
        node.className = "astra-radio-pin";
        node.setAttribute("aria-label", `Radio: ${m.name} (${m.count} stations)`);
        node.title = `${m.name} · ${m.count} stations`;
        const size = Math.min(
          36,
          Math.max(14, 12 + Math.log10(Math.max(2, m.count)) * 7),
        );
        node.style.width = `${size}px`;
        node.style.height = `${size}px`;
        node.innerHTML = "<span>📻</span>";
        node.addEventListener("click", (ev) => {
          ev.stopPropagation();
          onSelectCountryRef.current?.(m);
        });
        return node;
      });

    instance.controls().enableDamping = true;
    instance.controls().dampingFactor = 0.08;
    instance.controls().rotateSpeed = 0.55;
    instance.controls().enableZoom = true;
    instance.controls().minDistance = 180;
    instance.controls().maxDistance = 500;

    instance.pointOfView({ altitude: 2.6 }, 0);

    globeRef.current = instance;

    const handleResize = (): void => {
      if (!containerRef.current) return;
      instance.width(containerRef.current.clientWidth);
      instance.height(containerRef.current.clientHeight);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      instance._destructor();
      globeRef.current = null;
    };
  }, [onSelect]);

  // Update auto-rotate.
  useEffect(() => {
    const inst = globeRef.current;
    if (!inst) return;
    inst.controls().autoRotate = autoRotate;
    inst.controls().autoRotateSpeed = 0.45;
  }, [autoRotate]);

  // Update points data.
  useEffect(() => {
    const inst = globeRef.current;
    if (!inst) return;
    inst.pointsData(points);
  }, [points]);

  // Update radio markers (htmlElements layer).
  useEffect(() => {
    const inst = globeRef.current;
    if (!inst) return;
    inst.htmlElementsData(radioMarkers);
  }, [radioMarkers]);

  // Highlight selected country marker via DOM class toggle.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const pins = root.querySelectorAll<HTMLElement>(".astra-radio-pin");
    pins.forEach((pin) => {
      const label = pin.getAttribute("aria-label") ?? "";
      const matches = !!(
        selectedCountryIso2 &&
        radioMarkers.find(
          (m) =>
            m.iso2 === selectedCountryIso2 && label.includes(`Radio: ${m.name}`),
        )
      );
      pin.classList.toggle("astra-radio-pin--active", matches);
    });
  }, [selectedCountryIso2, radioMarkers]);

  // Update rings (selected + a few subtle pulsing rings on most-recent events).
  useEffect(() => {
    const inst = globeRef.current;
    if (!inst) return;
    const selected = points.find((p) => p.id === selectedId) ?? null;
    const featured = points.slice(0, 6);
    const rings = [
      ...featured.map((p) => ({
        lat: p.lat,
        lng: p.lng,
        maxR: 4,
        color: p.color,
      })),
      ...(selected
        ? [
            {
              lat: selected.lat,
              lng: selected.lng,
              maxR: 8,
              color: "#ffffff",
            },
          ]
        : []),
    ];
    inst
      .ringsData(rings)
      .ringColor((d: object) => {
        const item = d as { color: string };
        return (t: number) => {
          const c = hexToRgb(item.color);
          return `rgba(${c.r},${c.g},${c.b},${1 - t})`;
        };
      })
      .ringMaxRadius("maxR")
      .ringPropagationSpeed(2.4)
      .ringRepeatPeriod(1200);

    if (selected) {
      inst.pointOfView(
        { lat: selected.lat, lng: selected.lng, altitude: 1.8 },
        1000,
      );
    }
  }, [points, selectedId]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    />
  );
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = hex.replace("#", "");
  const full =
    m.length === 3
      ? m
          .split("")
          .map((c) => c + c)
          .join("")
      : m;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}
