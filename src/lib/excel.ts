import * as XLSX from "xlsx";
import { CASE_COLUMNS, type CaseRecord, type CaseStatus, type Gender } from "./data-store";

export function exportCasesToExcel(cases: CaseRecord[], filename = "namma-kavacha-cases.xlsx") {
  const rows = cases.map((c) => {
    const r: Record<string, unknown> = {};
    for (const k of CASE_COLUMNS) r[k] = c[k];
    return r;
  });
  const ws = XLSX.utils.json_to_sheet(rows, { header: CASE_COLUMNS as string[] });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Cases");
  XLSX.writeFile(wb, filename);
}

export function downloadTemplate() {
  const example: Record<string, string | number> = {
    crimeNo: "104430099202600999",
    caseNo: "202600999",
    registeredDate: "2026-07-20",
    district: "Bengaluru",
    policeStation: "Police Station 1",
    officer: "Sneha",
    crimeCategory: "Cyber Fraud",
    crimeSubType: "Identity Theft",
    status: "Under Investigation",
    briefFacts: "Sample case — replace with real facts",
    latitude: 12.9716,
    longitude: 77.5946,
    victimName: "Asha",
    victimAge: 30,
    victimGender: "F",
    accusedName: "Rohit",
    accusedAge: 34,
    accusedGender: "M",
  };
  const ws = XLSX.utils.json_to_sheet([example], { header: CASE_COLUMNS as string[] });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Cases");
  XLSX.writeFile(wb, "namma-kavacha-template.xlsx");
}

const VALID_STATUS: CaseStatus[] = ["Under Investigation", "Chargesheet Filed", "Closed"];

function coerceStatus(v: unknown): CaseStatus {
  const s = String(v ?? "").trim();
  return (VALID_STATUS as string[]).includes(s) ? (s as CaseStatus) : "Under Investigation";
}
function coerceGender(v: unknown): Gender {
  const s = String(v ?? "").trim().toUpperCase();
  return s === "F" ? "F" : "M";
}
function num(v: unknown, d = 0): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : d;
}
function str(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

export async function importCasesFromFile(file: File): Promise<CaseRecord[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" });
  return raw
    .filter((r) => str(r.crimeNo) || str(r.caseNo))
    .map((r, i) => ({
      id: `c${Date.now()}-${i}`,
      crimeNo: str(r.crimeNo),
      caseNo: str(r.caseNo),
      registeredDate: str(r.registeredDate) || new Date().toISOString().slice(0, 10),
      district: str(r.district) || "Bengaluru",
      policeStation: str(r.policeStation) || "Police Station 1",
      officer: str(r.officer) || "Unassigned",
      crimeCategory: str(r.crimeCategory) || "Other",
      crimeSubType: str(r.crimeSubType) || str(r.crimeCategory) || "Other",
      status: coerceStatus(r.status),
      briefFacts: str(r.briefFacts),
      latitude: num(r.latitude, 12.97),
      longitude: num(r.longitude, 77.59),
      victimName: str(r.victimName),
      victimAge: num(r.victimAge, 0),
      victimGender: coerceGender(r.victimGender),
      accusedName: str(r.accusedName),
      accusedAge: num(r.accusedAge, 0),
      accusedGender: coerceGender(r.accusedGender),
    }));
}
