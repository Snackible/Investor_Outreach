"use client";

import { useCallback, useEffect, useState } from "react";

const cache = new Map<string, Promise<unknown>>();

function load(action: string, fresh: boolean) {
  if (fresh) cache.delete(action);
  let p = cache.get(action);
  if (!p) {
    p = fetch(`/api/analysis?action=${action}${fresh ? "&fresh=1" : ""}`).then(async (r) => {
      const json = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(json.error ?? "Couldn't load this data.");
      return json;
    });
    cache.set(action, p);
    p.catch(() => cache.delete(action));
  }
  return p;
}

export function useSheet<T>(action: string) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: true });
  const run = useCallback(
    (fresh: boolean) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      load(action, fresh)
        .then((d) => setState({ data: d as T, error: null, loading: false }))
        .catch((e: Error) => setState({ data: null, error: e.message, loading: false }));
    },
    [action],
  );
  useEffect(() => run(false), [run]);
  return { ...state, reload: () => run(true) };
}
