import { useEffect, useMemo, useRef } from "react";
import Globe from "globe.gl";
import type { GlobeInstance } from "globe.gl";
import type { EonetEvent } from "../api/eonet";
import { getEventPoint } from "../api/eonet";
import { getCategoryMeta } from "../lib/categoryMeta";

export interface GlobePoint {
  id: string;
  lat: number;
  lng: number;
  size: number;
  color: string;
  glow: string;
  event: EonetEvent;
}

interface EarthGlobeProps {
  events: EonetEvent[];
  selectedId: string | null;
  onSelect: (event: EonetEvent | null) => void;
  autoRotate?: boolean;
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
}: EarthGlobeProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<GlobeInstance | null>(null);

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

  // Initialize globe once.
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const instance = new Globe(el, { animateIn: true })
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
