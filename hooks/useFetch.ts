"use client";

import { useEffect, useState } from "react";
import { api, errMsg, extractList } from "@/lib/reboot-api";

/**
 * Kumukuha ng data mula sa backend.
 * - path = null → hindi pa kukuha (hal. hindi pa naka-login)
 * - list = true → ginagawang array ang response
 */
export function useFetch<T>(path: string | null, opts: { list?: boolean } = {}) {
  const list = opts.list ?? false;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api<unknown>(path)
      .then((d) => {
        if (cancelled) return;
        setData((list ? extractList(d) : d) as T);
        setError("");
      })
      .catch((e) => {
        if (!cancelled) setError(errMsg(e));
      });
    return () => {
      cancelled = true;
    };
  }, [path, list, tick]);

  return {
    data,
    error,
    loading: path !== null && data === null && !error,
    reload: () => setTick((t) => t + 1),
  };
}