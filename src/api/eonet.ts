// NASA EONET API client.
// API base: https://eonet.gsfc.nasa.gov/api/v3
// Docs: https://eonet.gsfc.nasa.gov/docs/v3

export interface EonetGeometry {
  magnitudeValue?: number | null;
  magnitudeUnit?: string | null;
  date: string;
  type: "Point" | "Polygon" | string;
  // Point: [lon, lat]; Polygon: number[][][]
  coordinates: number[] | number[][] | number[][][];
}

export interface EonetSource {
  id: string;
  url: string;
}

export interface EonetCategory {
  id: string;
  title: string;
}

export interface EonetEvent {
  id: string;
  title: string;
  description?: string | null;
  link: string;
  closed: string | null;
  categories: EonetCategory[];
  sources: EonetSource[];
  geometry: EonetGeometry[];
}

export interface EonetEventsResponse {
  title: string;
  description: string;
  link: string;
  events: EonetEvent[];
}

export interface EonetCategoriesResponse {
  title: string;
  description: string;
  link: string;
  categories: Array<EonetCategory & { description?: string; link?: string }>;
}

const API_BASE = "https://eonet.gsfc.nasa.gov/api/v3";
/** Public CORS-relay used as a fallback when the direct NASA endpoint is
 *  unreachable (e.g. from a restricted network). */
const PROXY_BASE = "https://api.allorigins.win/raw?url=";

/** Race a promise against a timeout that aborts the inner request. */
function fetchWithTimeout(
  url: string,
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): Promise<Response> {
  const ctrl = new AbortController();
  if (externalSignal) {
    if (externalSignal.aborted) ctrl.abort(externalSignal.reason);
    else
      externalSignal.addEventListener("abort", () =>
        ctrl.abort(externalSignal.reason),
      );
  }
  const timer = setTimeout(() => ctrl.abort("timeout"), timeoutMs);
  return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

async function safeJsonFetch<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const url = `${API_BASE}${path}`;
  try {
    const res = await fetchWithTimeout(url, signal, 6500);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    if (
      err instanceof DOMException &&
      err.name === "AbortError" &&
      signal?.aborted
    ) {
      throw err;
    }
    // Fall back to a public CORS proxy. Useful in environments where the
    // direct NASA host isn't reachable.
    const proxied = `${PROXY_BASE}${encodeURIComponent(url)}`;
    const res = await fetchWithTimeout(proxied, signal, 20000);
    if (!res.ok) {
      throw new Error(`Proxy HTTP ${res.status}`, { cause: err });
    }
    return (await res.json()) as T;
  }
}

interface FetchEventsOptions {
  status?: "open" | "closed" | "all";
  /** Limit the most recent events. */
  limit?: number;
  /** Number of past days to include. */
  days?: number;
  /** Filter by category id (e.g. "wildfires"). */
  category?: string;
  /** Optional abort signal. */
  signal?: AbortSignal;
}

export async function fetchEvents(
  options: FetchEventsOptions = {},
): Promise<EonetEvent[]> {
  const params = new URLSearchParams();
  if (options.status) params.set("status", options.status);
  if (options.limit) params.set("limit", String(options.limit));
  if (options.days) params.set("days", String(options.days));

  const path = options.category
    ? `/categories/${encodeURIComponent(options.category)}?${params.toString()}`
    : `/events?${params.toString()}`;

  const data = await safeJsonFetch<EonetEventsResponse>(path, options.signal);
  return data.events ?? [];
}

export async function fetchCategories(
  signal?: AbortSignal,
): Promise<EonetCategoriesResponse["categories"]> {
  const data = await safeJsonFetch<EonetCategoriesResponse>(
    "/categories",
    signal,
  );
  return data.categories ?? [];
}

/** Extracts the most recent point coordinates [lng, lat] from an event. */
export function getEventPoint(
  event: EonetEvent,
): { lng: number; lat: number; date: string } | null {
  if (!event.geometry || event.geometry.length === 0) return null;
  const last = event.geometry[event.geometry.length - 1];
  if (!last) return null;
  if (last.type === "Point" && Array.isArray(last.coordinates)) {
    const [lng, lat] = last.coordinates as number[];
    if (typeof lng === "number" && typeof lat === "number") {
      return { lng, lat, date: last.date };
    }
  }
  if (last.type === "Polygon" && Array.isArray(last.coordinates)) {
    // Take the centroid (rough average of the first ring).
    const ring = (last.coordinates as number[][][])[0];
    if (ring && ring.length > 0) {
      let sumLng = 0;
      let sumLat = 0;
      for (const [lng, lat] of ring) {
        sumLng += lng;
        sumLat += lat;
      }
      return {
        lng: sumLng / ring.length,
        lat: sumLat / ring.length,
        date: last.date,
      };
    }
  }
  return null;
}
