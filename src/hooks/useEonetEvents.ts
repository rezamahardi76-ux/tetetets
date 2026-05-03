import { useCallback, useEffect, useState } from "react";
import {
  fetchCategories,
  fetchEvents,
  type EonetCategoriesResponse,
  type EonetEvent,
} from "../api/eonet";

interface UseEonetState {
  events: EonetEvent[];
  categories: EonetCategoriesResponse["categories"];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refetch: () => void;
}

export function useEonetEvents(days = 30, limit = 250): UseEonetState {
  const [events, setEvents] = useState<EonetEvent[]>([]);
  const [categories, setCategories] = useState<
    EonetCategoriesResponse["categories"]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;

    Promise.all([
      fetchEvents({
        status: "open",
        days,
        limit,
        signal: ctrl.signal,
      }),
      fetchCategories(ctrl.signal),
    ])
      .then(([evs, cats]) => {
        if (cancelled) return;
        setEvents(evs);
        setCategories(cats);
        setLastUpdated(new Date());
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message =
          err instanceof Error ? err.message : "Unknown error fetching EONET";
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [days, limit, tick]);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    setTick((t) => t + 1);
  }, []);

  return { events, categories, loading, error, lastUpdated, refetch };
}
