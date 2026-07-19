// Mock data modeled after the CaseMaster ER diagram.
export type CaseStatus = "Under Investigation" | "Chargesheeted" | "Closed" | "Pending Trial";
export type Severity = "Low" | "Medium" | "High" | "Critical";

export interface FIR {
  id: string;
  firNumber: string;
  title: string;
  district: string;
  policeStation: string;
  status: CaseStatus;
  severity: Severity;
  officer: string;
  registeredAt: string;
  actSections: string[];
  victims: number;
  accused: number;
}

export const kpis = [
  { label: "Active FIRs", value: "12,438", delta: "+3.2%", trend: "up" as const, hint: "vs last week" },
  { label: "Chargesheeted", value: "4,921", delta: "+1.1%", trend: "up" as const, hint: "MTD" },
  { label: "Pending > 90d", value: "1,204", delta: "-4.8%", trend: "down" as const, hint: "improving" },
  { label: "Critical Alerts", value: "37", delta: "+8", trend: "up" as const, hint: "last 24h" },
];

export const crimeTrend = [
  { month: "Jan", registered: 820, closed: 610 },
  { month: "Feb", registered: 932, closed: 680 },
  { month: "Mar", registered: 901, closed: 720 },
  { month: "Apr", registered: 1034, closed: 812 },
  { month: "May", registered: 1120, closed: 905 },
  { month: "Jun", registered: 1080, closed: 940 },
  { month: "Jul", registered: 1210, closed: 998 },
  { month: "Aug", registered: 1290, closed: 1044 },
  { month: "Sep", registered: 1180, closed: 1010 },
];

export const crimeByCategory = [
  { name: "Property", value: 4320 },
  { name: "Cyber", value: 2180 },
  { name: "Violent", value: 1640 },
  { name: "Narcotics", value: 980 },
  { name: "Other", value: 1520 },
];

export const districtHotspots = [
  { district: "Bengaluru City", cases: 3421, change: 6.2 },
  { district: "Mysuru", cases: 1284, change: -2.1 },
  { district: "Mangaluru", cases: 986, change: 3.4 },
  { district: "Hubballi-Dharwad", cases: 812, change: 1.2 },
  { district: "Belagavi", cases: 745, change: -0.8 },
  { district: "Kalaburagi", cases: 690, change: 4.7 },
];

export const recentFIRs: FIR[] = [
  {
    id: "1",
    firNumber: "FIR/2026/BLR/00421",
    title: "Vehicle theft — Koramangala 6th Block",
    district: "Bengaluru City",
    policeStation: "Koramangala PS",
    status: "Under Investigation",
    severity: "Medium",
    officer: "SI R. Prakash",
    registeredAt: "2026-07-18T09:12:00Z",
    actSections: ["IPC 379", "IPC 411"],
    victims: 1,
    accused: 2,
  },
  {
    id: "2",
    firNumber: "FIR/2026/MYS/00119",
    title: "Cyber fraud — UPI phishing ring",
    district: "Mysuru",
    policeStation: "Cyber Crime PS",
    status: "Under Investigation",
    severity: "High",
    officer: "Insp. K. Anitha",
    registeredAt: "2026-07-18T05:41:00Z",
    actSections: ["IT Act 66C", "IT Act 66D", "IPC 420"],
    victims: 14,
    accused: 3,
  },
  {
    id: "3",
    firNumber: "FIR/2026/BLR/00417",
    title: "House break-in — Jayanagar",
    district: "Bengaluru City",
    policeStation: "Jayanagar PS",
    status: "Chargesheeted",
    severity: "Medium",
    officer: "SI M. Iqbal",
    registeredAt: "2026-07-17T22:03:00Z",
    actSections: ["IPC 457", "IPC 380"],
    victims: 1,
    accused: 4,
  },
  {
    id: "4",
    firNumber: "FIR/2026/MNG/00088",
    title: "Assault outside nightclub",
    district: "Mangaluru",
    policeStation: "Pandeshwar PS",
    status: "Under Investigation",
    severity: "High",
    officer: "PI D. Shetty",
    registeredAt: "2026-07-17T19:48:00Z",
    actSections: ["IPC 324", "IPC 34"],
    victims: 2,
    accused: 5,
  },
  {
    id: "5",
    firNumber: "FIR/2026/BLR/00415",
    title: "Narcotics seizure — Whitefield",
    district: "Bengaluru City",
    policeStation: "Whitefield PS",
    status: "Pending Trial",
    severity: "Critical",
    officer: "ACP S. Rao",
    registeredAt: "2026-07-17T14:15:00Z",
    actSections: ["NDPS 20(b)", "NDPS 25"],
    victims: 0,
    accused: 3,
  },
  {
    id: "6",
    firNumber: "FIR/2026/HBL/00072",
    title: "ATM skimming — Vidyanagar branch",
    district: "Hubballi-Dharwad",
    policeStation: "Vidyanagar PS",
    status: "Under Investigation",
    severity: "High",
    officer: "SI V. Patil",
    registeredAt: "2026-07-17T08:26:00Z",
    actSections: ["IPC 420", "IT Act 66"],
    victims: 22,
    accused: 2,
  },
];

export const alerts = [
  { id: "a1", type: "Pattern", text: "3 similar UPI phishing FIRs across Mysuru in 48h — possible ring.", severity: "High" as const },
  { id: "a2", type: "Overdue", text: "128 investigations crossed 90-day threshold this week.", severity: "Medium" as const },
  { id: "a3", type: "Hotspot", text: "Koramangala vehicle-theft cluster up 42% MoM.", severity: "High" as const },
  { id: "a4", type: "Officer Load", text: "SI R. Prakash assigned 18 open cases (avg 7).", severity: "Low" as const },
];
