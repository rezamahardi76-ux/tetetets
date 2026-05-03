/**
 * Tiny client for the radio-browser.info open API.
 * Docs: https://www.radio-browser.info/
 *
 * The service has multiple mirrors; we try a primary then fall back to others.
 */

export interface RadioStation {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  tags: string;
  country: string;
  countrycode: string;
  language: string;
  votes: number;
  codec: string;
  bitrate: number;
  hls: number;
  /** 1 if last connectivity check was OK. */
  lastcheckok: number;
  ssl_error: number;
  geo_lat: number | null;
  geo_long: number | null;
}

const MIRRORS = [
  "https://de1.api.radio-browser.info",
  "https://at1.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
];

interface FetchOpts {
  signal?: AbortSignal;
}

async function tryJson<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  let lastError: unknown = null;
  for (const base of MIRRORS) {
    try {
      const res = await fetch(`${base}${path}`, { signal: opts.signal });
      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status} from ${base}`);
        continue;
      }
      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      lastError = err;
    }
  }
  throw new Error(
    "All radio-browser mirrors failed: " +
      (lastError instanceof Error ? lastError.message : String(lastError)),
    { cause: lastError instanceof Error ? lastError : undefined },
  );
}

/** Cleans up the dataset to only include playable HTTPS streams. */
function sanitize(stations: RadioStation[]): RadioStation[] {
  return stations
    .filter(
      (s) =>
        s.lastcheckok === 1 &&
        s.url_resolved &&
        s.url_resolved.startsWith("https://") &&
        !s.ssl_error,
    )
    .slice(0, 200);
}

export async function fetchTopStations(
  limit = 60,
  signal?: AbortSignal,
): Promise<RadioStation[]> {
  const data = await tryJson<RadioStation[]>(
    `/json/stations/topvote/${limit}?hidebroken=true`,
    { signal },
  );
  return sanitize(data);
}

export interface SearchOpts {
  name?: string;
  tag?: string;
  country?: string;
  countrycode?: string;
  limit?: number;
  signal?: AbortSignal;
}

export async function searchStations(
  opts: SearchOpts,
): Promise<RadioStation[]> {
  const params = new URLSearchParams({
    hidebroken: "true",
    order: "votes",
    reverse: "true",
    limit: String(opts.limit ?? 60),
  });
  if (opts.name) params.set("name", opts.name);
  if (opts.tag) params.set("tag", opts.tag);
  if (opts.country) params.set("country", opts.country);
  if (opts.countrycode) params.set("countrycode", opts.countrycode);
  const data = await tryJson<RadioStation[]>(
    `/json/stations/search?${params.toString()}`,
    { signal: opts.signal },
  );
  return sanitize(data);
}

export interface RadioCountry {
  name: string;
  iso_3166_1: string;
  stationcount: number;
}

export async function fetchCountries(
  signal?: AbortSignal,
): Promise<RadioCountry[]> {
  const data = await tryJson<RadioCountry[]>("/json/countries", { signal });
  return data
    .filter((c) => c.iso_3166_1 && c.iso_3166_1.length === 2 && c.stationcount > 0)
    .sort((a, b) => b.stationcount - a.stationcount);
}

/** Records a click for a station — helps the global ranking. */
export function reportStationClick(stationuuid: string): void {
  if (!stationuuid) return;
  // Fire-and-forget; ignore errors.
  fetch(`${MIRRORS[0]}/json/url/${encodeURIComponent(stationuuid)}`).catch(
    () => {},
  );
}
