"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";
import type { Meta } from "./types";

const MetaContext = createContext<Meta | null>(null);

/** Loads the signed-in user and the model definitions once for the whole panel. */
export function MetaProvider({ children }: { children: React.ReactNode }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Meta>("/admin/meta").then(setMeta, (e: Error) => setError(e.message));
  }, []);
  if (error) return <p className="p-8 text-danger">{error}</p>;
  if (!meta) return <p className="p-8 text-muted" role="status">Loading…</p>;
  return <MetaContext.Provider value={meta}>{children}</MetaContext.Provider>;
}

export function useMeta() {
  const m = useContext(MetaContext);
  if (!m) throw new Error("useMeta outside MetaProvider");
  return m;
}
