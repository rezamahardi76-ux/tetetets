import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchCountries,
  fetchTopStations,
  reportStationClick,
  searchStations,
  type RadioCountry,
  type RadioStation,
} from "../api/radio";

export type RadioStatus = "idle" | "loading" | "playing" | "paused" | "error";

export interface RadioCountrySelection {
  iso2: string;
  name: string;
}

interface UseRadio {
  // Catalogue
  stations: RadioStation[];
  catalogueLoading: boolean;
  catalogueError: string | null;
  query: string;
  setQuery: (q: string) => void;
  selectedCountry: RadioCountrySelection | null;
  setSelectedCountry: (c: RadioCountrySelection | null) => void;
  refreshCatalogue: () => void;

  // Country stats (for the globe overlay)
  countries: RadioCountry[];

  // Player
  current: RadioStation | null;
  status: RadioStatus;
  errorMessage: string | null;
  volume: number;
  setVolume: (v: number) => void;
  play: (station: RadioStation) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
}

export function useRadio(): UseRadio {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState<string | null>(null);
  const [query, setQueryState] = useState("");
  const [selectedCountry, setSelectedCountryState] =
    useState<RadioCountrySelection | null>(null);
  const [countries, setCountries] = useState<RadioCountry[]>([]);
  const [tick, setTick] = useState(0);

  const [current, setCurrent] = useState<RadioStation | null>(null);
  const [status, setStatus] = useState<RadioStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [volume, setVolumeState] = useState(0.7);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Lazily create the <audio> element once.
  useEffect(() => {
    const el = new Audio();
    el.preload = "none";
    el.crossOrigin = "anonymous";
    el.volume = volume;
    audioRef.current = el;
    const onPlaying = (): void => setStatus("playing");
    const onPause = (): void =>
      setStatus((s) => (s === "loading" ? s : "paused"));
    const onWaiting = (): void => setStatus("loading");
    const onError = (): void => {
      setStatus("error");
      setErrorMessage(
        "Stream tidak bisa dimainkan (mungkin offline atau diblok).",
      );
    };
    el.addEventListener("playing", onPlaying);
    el.addEventListener("pause", onPause);
    el.addEventListener("waiting", onWaiting);
    el.addEventListener("error", onError);
    return () => {
      el.removeEventListener("playing", onPlaying);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("waiting", onWaiting);
      el.removeEventListener("error", onError);
      el.pause();
      el.src = "";
      audioRef.current = null;
    };
    // volume only used for initial value; subsequent updates handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Volume sync.
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Country list (one-time fetch for the globe overlay).
  useEffect(() => {
    const ctrl = new AbortController();
    fetchCountries(ctrl.signal)
      .then((list) => setCountries(list))
      .catch(() => {
        /* non-fatal */
      });
    return () => ctrl.abort();
  }, []);

  // Fetch catalogue (initial + when query/country changes — debounced).
  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;
    const trimmed = query.trim();
    const handle = window.setTimeout(
      () => {
        const promise = selectedCountry
          ? searchStations({
              countrycode: selectedCountry.iso2,
              name: trimmed || undefined,
              limit: 80,
              signal: ctrl.signal,
            })
          : trimmed.length === 0
            ? fetchTopStations(60, ctrl.signal)
            : searchStations({
                name: trimmed,
                limit: 60,
                signal: ctrl.signal,
              });
        promise
          .then((list) => {
            if (cancelled) return;
            setStations(list);
            setCatalogueError(null);
          })
          .catch((err: unknown) => {
            if (cancelled) return;
            if (err instanceof DOMException && err.name === "AbortError")
              return;
            setCatalogueError(
              err instanceof Error ? err.message : "Radio mirror unreachable",
            );
          })
          .finally(() => {
            if (!cancelled) setCatalogueLoading(false);
          });
      },
      trimmed.length === 0 ? 0 : 350,
    );
    return () => {
      cancelled = true;
      ctrl.abort();
      window.clearTimeout(handle);
    };
  }, [query, selectedCountry, tick]);

  const setQuery = useCallback((q: string) => {
    setCatalogueLoading(true);
    setQueryState(q);
  }, []);

  const setSelectedCountry = useCallback(
    (c: RadioCountrySelection | null) => {
      setCatalogueLoading(true);
      setSelectedCountryState(c);
    },
    [],
  );

  const refreshCatalogue = useCallback(() => {
    setCatalogueLoading(true);
    setTick((t) => t + 1);
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.min(1, Math.max(0, v)));
  }, []);

  const play = useCallback((station: RadioStation) => {
    setErrorMessage(null);
    setCurrent(station);
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.src = station.url_resolved || station.url;
    setStatus("loading");
    el.play()
      .then(() => reportStationClick(station.stationuuid))
      .catch(() => {
        setStatus("error");
        setErrorMessage("Stream gagal dibuka. Coba stasiun lain.");
      });
  }, []);

  const toggle = useCallback(() => {
    const el = audioRef.current;
    if (!el || !current) return;
    if (el.paused) {
      setStatus("loading");
      el.play().catch(() => setStatus("error"));
    } else {
      el.pause();
    }
  }, [current]);

  const advance = useCallback(
    (delta: number) => {
      if (stations.length === 0) return;
      const idx = current
        ? stations.findIndex((s) => s.stationuuid === current.stationuuid)
        : -1;
      const next =
        stations[(idx + delta + stations.length) % stations.length];
      if (next) play(next);
    },
    [stations, current, play],
  );

  const next = useCallback(() => advance(1), [advance]);
  const prev = useCallback(() => advance(-1), [advance]);

  return useMemo(
    () => ({
      stations,
      catalogueLoading,
      catalogueError,
      query,
      setQuery,
      selectedCountry,
      setSelectedCountry,
      refreshCatalogue,
      countries,
      current,
      status,
      errorMessage,
      volume,
      setVolume,
      play,
      toggle,
      next,
      prev,
    }),
    [
      stations,
      catalogueLoading,
      catalogueError,
      query,
      setQuery,
      selectedCountry,
      setSelectedCountry,
      refreshCatalogue,
      countries,
      current,
      status,
      errorMessage,
      volume,
      setVolume,
      play,
      toggle,
      next,
      prev,
    ],
  );
}
