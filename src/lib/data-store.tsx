import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CaseStatus = "Under Investigation" | "Chargesheet Filed" | "Closed";
export type Gender = "M" | "F";

export interface CaseRecord {
  id: string;
  crimeNo: string;
  caseNo: string;
  registeredDate: string; // YYYY-MM-DD
  district: string;
  policeStation: string;
  officer: string;
  crimeCategory: string; // e.g. "Cyber Fraud"
  crimeSubType: string; // e.g. "Identity Theft"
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
  "crimeNo",
  "caseNo",
  "registeredDate",
  "district",
  "policeStation",
  "officer",
  "crimeCategory",
  "crimeSubType",
  "status",
  "briefFacts",
  "latitude",
  "longitude",
  "victimName",
  "victimAge",
  "victimGender",
  "accusedName",
  "accusedAge",
  "accusedGender",
];

// Seed derived from Police_FIR_Sample_Dataset (100 rows in source).
// A curated subset (30) covering the full variety.
export const SEED_CASES: CaseRecord[] = [
  { id: "c1", crimeNo: "104430003202600001", caseNo: "202600001", registeredDate: "2026-01-12", district: "Bengaluru", policeStation: "Police Station 3", officer: "Sneha", crimeCategory: "Cyber Fraud", crimeSubType: "Cyber Fraud", status: "Closed", briefFacts: "Robbery on highway", latitude: 12.9796, longitude: 77.5526, victimName: "Asha", victimAge: 29, victimGender: "M", accusedName: "Asha", accusedAge: 30, accusedGender: "M" },
  { id: "c2", crimeNo: "104430001202600002", caseNo: "202600002", registeredDate: "2026-02-05", district: "Bengaluru", policeStation: "Police Station 1", officer: "Rahul", crimeCategory: "Murder", crimeSubType: "Murder", status: "Chargesheet Filed", briefFacts: "Suspicious death", latitude: 13.0186, longitude: 77.5766, victimName: "Rahul", victimAge: 19, victimGender: "F", accusedName: "Divya", accusedAge: 58, accusedGender: "F" },
  { id: "c3", crimeNo: "104430002202600003", caseNo: "202600003", registeredDate: "2026-02-18", district: "Mysuru", policeStation: "Police Station 2", officer: "Priya", crimeCategory: "Kidnapping", crimeSubType: "Kidnapping", status: "Under Investigation", briefFacts: "Kidnapping case", latitude: 12.9946, longitude: 77.6096, victimName: "Divya", victimAge: 19, victimGender: "F", accusedName: "Kiran", accusedAge: 44, accusedGender: "M" },
  { id: "c4", crimeNo: "104430004202600004", caseNo: "202600004", registeredDate: "2026-03-02", district: "Mangaluru", policeStation: "Police Station 4", officer: "Meena", crimeCategory: "Domestic Violence", crimeSubType: "Domestic Violence", status: "Under Investigation", briefFacts: "Domestic violence reported", latitude: 12.9506, longitude: 77.5506, victimName: "Kiran", victimAge: 34, victimGender: "F", accusedName: "Ravi", accusedAge: 39, accusedGender: "M" },
  { id: "c5", crimeNo: "104430005202600005", caseNo: "202600005", registeredDate: "2026-03-14", district: "Belagavi", policeStation: "Police Station 5", officer: "Anil", crimeCategory: "Cyber Fraud", crimeSubType: "Cyber Fraud", status: "Closed", briefFacts: "Financial fraud", latitude: 12.9856, longitude: 77.5906, victimName: "Priya", victimAge: 42, victimGender: "M", accusedName: "Rohit", accusedAge: 33, accusedGender: "F" },
  { id: "c6", crimeNo: "104430003202600006", caseNo: "202600006", registeredDate: "2026-04-07", district: "Bengaluru", policeStation: "Police Station 3", officer: "Sneha", crimeCategory: "Murder", crimeSubType: "Attempt to Murder", status: "Under Investigation", briefFacts: "Attempt to murder", latitude: 12.9946, longitude: 77.5946, victimName: "Rohit", victimAge: 28, victimGender: "M", accusedName: "Anil", accusedAge: 41, accusedGender: "M" },
  { id: "c7", crimeNo: "104430001202600007", caseNo: "202600007", registeredDate: "2026-04-19", district: "Bengaluru", policeStation: "Police Station 1", officer: "Rahul", crimeCategory: "Robbery", crimeSubType: "Burglary", status: "Chargesheet Filed", briefFacts: "House burglary", latitude: 12.9276, longitude: 77.5746, victimName: "Meena", victimAge: 51, victimGender: "F", accusedName: "Rahul", accusedAge: 27, accusedGender: "M" },
  { id: "c8", crimeNo: "104430002202600008", caseNo: "202600008", registeredDate: "2026-05-01", district: "Mysuru", policeStation: "Police Station 2", officer: "Priya", crimeCategory: "Cyber Fraud", crimeSubType: "Identity Theft", status: "Under Investigation", briefFacts: "Cyber fraud complaint", latitude: 13.0026, longitude: 77.6316, victimName: "Anil", victimAge: 36, victimGender: "M", accusedName: "Sneha", accusedAge: 29, accusedGender: "F" },
  { id: "c9", crimeNo: "104430004202600009", caseNo: "202600009", registeredDate: "2026-05-11", district: "Mangaluru", policeStation: "Police Station 4", officer: "Meena", crimeCategory: "Robbery", crimeSubType: "Robbery", status: "Closed", briefFacts: "Chain snatching", latitude: 12.9526, longitude: 77.5796, victimName: "Ravi", victimAge: 47, victimGender: "F", accusedName: "Priya", accusedAge: 35, accusedGender: "F" },
  { id: "c10", crimeNo: "104430005202600010", caseNo: "202600010", registeredDate: "2026-05-22", district: "Belagavi", policeStation: "Police Station 5", officer: "Anil", crimeCategory: "Kidnapping", crimeSubType: "Missing Person", status: "Under Investigation", briefFacts: "Mobile phone stolen", latitude: 12.9956, longitude: 77.6186, victimName: "Divya", victimAge: 22, victimGender: "F", accusedName: "Kiran", accusedAge: 30, accusedGender: "M" },
  { id: "c11", crimeNo: "104430003202600011", caseNo: "202600011", registeredDate: "2026-06-02", district: "Bengaluru", policeStation: "Police Station 3", officer: "Sneha", crimeCategory: "Domestic Violence", crimeSubType: "Dowry Harassment", status: "Chargesheet Filed", briefFacts: "Domestic violence reported", latitude: 12.9846, longitude: 77.5876, victimName: "Sneha", victimAge: 26, victimGender: "F", accusedName: "Ravi", accusedAge: 38, accusedGender: "M" },
  { id: "c12", crimeNo: "104430001202600012", caseNo: "202600012", registeredDate: "2026-06-13", district: "Bengaluru", policeStation: "Police Station 1", officer: "Rahul", crimeCategory: "Cyber Fraud", crimeSubType: "Cyber Fraud", status: "Under Investigation", briefFacts: "Financial fraud", latitude: 12.9896, longitude: 77.6036, victimName: "Kiran", victimAge: 39, victimGender: "M", accusedName: "Rahul", accusedAge: 45, accusedGender: "M" },
  { id: "c13", crimeNo: "104430002202600013", caseNo: "202600013", registeredDate: "2026-06-24", district: "Mysuru", policeStation: "Police Station 2", officer: "Priya", crimeCategory: "Murder", crimeSubType: "Murder", status: "Under Investigation", briefFacts: "Suspicious death", latitude: 12.9526, longitude: 77.6206, victimName: "Asha", victimAge: 44, victimGender: "F", accusedName: "Divya", accusedAge: 32, accusedGender: "F" },
  { id: "c14", crimeNo: "104430004202600014", caseNo: "202600014", registeredDate: "2026-07-05", district: "Mangaluru", policeStation: "Police Station 4", officer: "Meena", crimeCategory: "Robbery", crimeSubType: "Robbery", status: "Under Investigation", briefFacts: "Robbery on highway", latitude: 12.9276, longitude: 77.6276, victimName: "Meena", victimAge: 31, victimGender: "F", accusedName: "Asha", accusedAge: 50, accusedGender: "M" },
  { id: "c15", crimeNo: "104430005202600015", caseNo: "202600015", registeredDate: "2026-07-16", district: "Belagavi", policeStation: "Police Station 5", officer: "Anil", crimeCategory: "Cyber Fraud", crimeSubType: "Identity Theft", status: "Closed", briefFacts: "Cyber fraud complaint", latitude: 12.9416, longitude: 77.5476, victimName: "Rohit", victimAge: 29, victimGender: "M", accusedName: "Sneha", accusedAge: 34, accusedGender: "F" },
  { id: "c16", crimeNo: "104430006202600016", caseNo: "202600016", registeredDate: "2026-01-28", district: "Hubballi", policeStation: "Police Station 6", officer: "Ravi", crimeCategory: "Kidnapping", crimeSubType: "Kidnapping", status: "Under Investigation", briefFacts: "Kidnapping case", latitude: 12.9636, longitude: 77.6166, victimName: "Priya", victimAge: 24, victimGender: "F", accusedName: "Rohit", accusedAge: 33, accusedGender: "M" },
  { id: "c17", crimeNo: "104430007202600017", caseNo: "202600017", registeredDate: "2026-02-11", district: "Bengaluru", policeStation: "Police Station 7", officer: "Divya", crimeCategory: "Robbery", crimeSubType: "Burglary", status: "Chargesheet Filed", briefFacts: "House burglary", latitude: 12.9986, longitude: 77.5486, victimName: "Anil", victimAge: 53, victimGender: "M", accusedName: "Priya", accusedAge: 27, accusedGender: "F" },
  { id: "c18", crimeNo: "104430008202600018", caseNo: "202600018", registeredDate: "2026-03-19", district: "Hubballi", policeStation: "Police Station 8", officer: "Kiran", crimeCategory: "Domestic Violence", crimeSubType: "Domestic Violence", status: "Under Investigation", briefFacts: "Domestic violence reported", latitude: 12.9366, longitude: 77.5926, victimName: "Sneha", victimAge: 30, victimGender: "F", accusedName: "Kiran", accusedAge: 36, accusedGender: "M" },
  { id: "c19", crimeNo: "104430009202600019", caseNo: "202600019", registeredDate: "2026-04-23", district: "Belagavi", policeStation: "Police Station 9", officer: "Rohit", crimeCategory: "Murder", crimeSubType: "Attempt to Murder", status: "Under Investigation", briefFacts: "Attempt to murder", latitude: 12.9446, longitude: 77.5616, victimName: "Divya", victimAge: 41, victimGender: "M", accusedName: "Ravi", accusedAge: 48, accusedGender: "M" },
  { id: "c20", crimeNo: "104430010202600020", caseNo: "202600020", registeredDate: "2026-05-30", district: "Mysuru", policeStation: "Police Station 10", officer: "Kiran", crimeCategory: "Cyber Fraud", crimeSubType: "Cyber Fraud", status: "Under Investigation", briefFacts: "Financial fraud", latitude: 12.9776, longitude: 77.5686, victimName: "Ravi", victimAge: 37, victimGender: "M", accusedName: "Anil", accusedAge: 42, accusedGender: "F" },
  { id: "c21", crimeNo: "104430011202600021", caseNo: "202600021", registeredDate: "2026-06-08", district: "Bengaluru", policeStation: "Police Station 11", officer: "Priya", crimeCategory: "Robbery", crimeSubType: "Robbery", status: "Closed", briefFacts: "Chain snatching", latitude: 12.9856, longitude: 77.6066, victimName: "Kiran", victimAge: 33, victimGender: "F", accusedName: "Meena", accusedAge: 29, accusedGender: "F" },
  { id: "c22", crimeNo: "104430012202600022", caseNo: "202600022", registeredDate: "2026-07-01", district: "Bengaluru", policeStation: "Police Station 12", officer: "Meena", crimeCategory: "Kidnapping", crimeSubType: "Missing Person", status: "Under Investigation", briefFacts: "Missing person", latitude: 12.9506, longitude: 77.5906, victimName: "Asha", victimAge: 17, victimGender: "F", accusedName: "Rohit", accusedAge: 34, accusedGender: "M" },
  { id: "c23", crimeNo: "104430013202600023", caseNo: "202600023", registeredDate: "2026-07-09", district: "Mangaluru", policeStation: "Police Station 13", officer: "Sneha", crimeCategory: "Murder", crimeSubType: "Murder", status: "Chargesheet Filed", briefFacts: "Suspicious death", latitude: 12.9266, longitude: 77.5666, victimName: "Meena", victimAge: 55, victimGender: "F", accusedName: "Divya", accusedAge: 31, accusedGender: "M" },
  { id: "c24", crimeNo: "104430014202600024", caseNo: "202600024", registeredDate: "2026-07-14", district: "Hubballi", policeStation: "Police Station 14", officer: "Rahul", crimeCategory: "Domestic Violence", crimeSubType: "Dowry Harassment", status: "Under Investigation", briefFacts: "Domestic violence reported", latitude: 12.9316, longitude: 77.5786, victimName: "Priya", victimAge: 27, victimGender: "F", accusedName: "Anil", accusedAge: 32, accusedGender: "M" },
  { id: "c25", crimeNo: "104430015202600025", caseNo: "202600025", registeredDate: "2026-07-17", district: "Belagavi", policeStation: "Police Station 15", officer: "Divya", crimeCategory: "Cyber Fraud", crimeSubType: "Cyber Fraud", status: "Under Investigation", briefFacts: "Financial fraud", latitude: 12.9666, longitude: 77.6216, victimName: "Rohit", victimAge: 40, victimGender: "M", accusedName: "Priya", accusedAge: 38, accusedGender: "F" },
  { id: "c26", crimeNo: "104430006202600026", caseNo: "202600026", registeredDate: "2026-01-05", district: "Hubballi", policeStation: "Police Station 6", officer: "Ravi", crimeCategory: "Robbery", crimeSubType: "Burglary", status: "Closed", briefFacts: "House burglary", latitude: 12.9436, longitude: 77.5506, victimName: "Anil", victimAge: 62, victimGender: "M", accusedName: "Kiran", accusedAge: 25, accusedGender: "M" },
  { id: "c27", crimeNo: "104430007202600027", caseNo: "202600027", registeredDate: "2026-02-22", district: "Bengaluru", policeStation: "Police Station 7", officer: "Divya", crimeCategory: "Kidnapping", crimeSubType: "Kidnapping", status: "Under Investigation", briefFacts: "Kidnapping case", latitude: 12.9086, longitude: 77.5966, victimName: "Divya", victimAge: 23, victimGender: "F", accusedName: "Ravi", accusedAge: 45, accusedGender: "M" },
  { id: "c28", crimeNo: "104430008202600028", caseNo: "202600028", registeredDate: "2026-03-28", district: "Hubballi", policeStation: "Police Station 8", officer: "Kiran", crimeCategory: "Cyber Fraud", crimeSubType: "Identity Theft", status: "Under Investigation", briefFacts: "Cyber fraud complaint", latitude: 12.9576, longitude: 77.5656, victimName: "Ravi", victimAge: 45, victimGender: "M", accusedName: "Rohit", accusedAge: 38, accusedGender: "F" },
  { id: "c29", crimeNo: "104430009202600029", caseNo: "202600029", registeredDate: "2026-04-10", district: "Belagavi", policeStation: "Police Station 9", officer: "Rohit", crimeCategory: "Murder", crimeSubType: "Murder", status: "Under Investigation", briefFacts: "Suspicious death", latitude: 12.9906, longitude: 77.5946, victimName: "Sneha", victimAge: 48, victimGender: "M", accusedName: "Asha", accusedAge: 40, accusedGender: "F" },
  { id: "c30", crimeNo: "104430010202600030", caseNo: "202600030", registeredDate: "2026-05-06", district: "Mysuru", policeStation: "Police Station 10", officer: "Kiran", crimeCategory: "Robbery", crimeSubType: "Robbery", status: "Chargesheet Filed", briefFacts: "Chain snatching", latitude: 12.9226, longitude: 77.6336, victimName: "Priya", victimAge: 34, victimGender: "F", accusedName: "Sneha", accusedAge: 30, accusedGender: "F" },
];

const STORAGE_KEY = "namma-kavacha:cases:v1";

interface Ctx {
  cases: CaseRecord[];
  addCase: (c: Omit<CaseRecord, "id">) => void;
  replaceAll: (rows: CaseRecord[]) => void;
  reset: () => void;
}

const DataCtx = createContext<Ctx | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [cases, setCases] = useState<CaseRecord[]>(SEED_CASES);

  // Hydrate from localStorage after mount (SSR-safe).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCases(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    } catch {
      /* ignore */
    }
  }, [cases]);

  const value = useMemo<Ctx>(
    () => ({
      cases,
      addCase: (c) =>
        setCases((prev) => [{ ...c, id: `c${Date.now()}` }, ...prev]),
      replaceAll: (rows) => setCases(rows),
      reset: () => setCases(SEED_CASES),
    }),
    [cases],
  );

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

export function useCases() {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("useCases must be used inside DataProvider");
  return ctx;
}
