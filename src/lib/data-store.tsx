import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CaseStatus = "Under Investigation" | "Chargesheet Filed" | "Closed";
export type Gender = "M" | "F";

export interface CaseRecord {
  id: string;
  crimeNo: string;
  caseNo: string;
  firNo?: string;
  registeredDate: string;
  district: string;
  policeStation: string;
  officer: string;
  crimeCategory: string;
  crimeSubType: string;
  gravity?: string;
  court?: string | number;
  status: CaseStatus;
  briefFacts: string;
  latitude: number;
  longitude: number;
  victimName: string;
  victimAge: number;
  victimGender: Gender;
  accusedName: string;
  accusedAge: number;
  accusedGender: Gender;
}

export const CASE_COLUMNS: (keyof CaseRecord)[] = [
  "crimeNo", "caseNo", "firNo", "registeredDate", "district", "policeStation",
  "officer", "crimeCategory", "crimeSubType", "gravity", "status", "briefFacts",
  "latitude", "longitude",
  "victimName", "victimAge", "victimGender",
  "accusedName", "accusedAge", "accusedGender",
];

const STORAGE_KEY = "namma-kavacha:cases:v2";
const SEED_URL = "/data/cases.json";

interface Ctx {
  cases: CaseRecord[];
  loading: boolean;
  addCase: (c: Omit<CaseRecord, "id">) => void;
  updateCase: (id: string, patch: Partial<CaseRecord>) => void;
  removeCase: (id: string) => void;
  replaceAll: (rows: CaseRecord[]) => void;
  reset: () => Promise<void>;
}

const DataCtx = createContext<Ctx | null>(null);

async function fetchSeed(): Promise<CaseRecord[]> {
  try {
    const res = await fetch(SEED_URL);
    if (!res.ok) return [];
    return (await res.json()) as CaseRecord[];
  } catch {
    return [];
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (raw) {
          const parsed = JSON.parse(raw) as CaseRecord[];
          if (!cancelled) {
            setCases(parsed);
            setLoading(false);
            return;
          }
        }
        const seed = await fetchSeed();
        if (!cancelled) {
          setCases(seed);
          setLoading(false);
        }
      } catch {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (loading) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cases)); } catch { /* ignore */ }
  }, [cases, loading]);

  const value = useMemo<Ctx>(() => ({
    cases,
    loading,
    addCase: (c) => setCases((prev) => [{ ...c, id: `c${Date.now()}` }, ...prev]),
    updateCase: (id, patch) => setCases((prev) => prev.map((c) => c.id === id ? { ...c, ...patch } : c)),
    removeCase: (id) => setCases((prev) => prev.filter((c) => c.id !== id)),
    replaceAll: (rows) => setCases(rows),
    reset: async () => {
      const seed = await fetchSeed();
      setCases(seed);
    },
  }), [cases, loading]);

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

export function useCases() {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("useCases must be used inside DataProvider");
  return ctx;
}
