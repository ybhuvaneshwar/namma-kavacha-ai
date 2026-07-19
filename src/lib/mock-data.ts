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

export interface PersonOfInterest {
  id: string;
  name: string;
  alias?: string;
  age: number;
  district: string;
  riskScore: number;
  status: "Wanted" | "Under Watch" | "In Custody" | "Cleared";
  linkedCases: number;
  lastSeen: string;
  tags: string[];
}

export const persons: PersonOfInterest[] = [
  { id: "p1", name: "Manoj K.", alias: "Mannu", age: 32, district: "Bengaluru City", riskScore: 92, status: "Wanted", linkedCases: 7, lastSeen: "Whitefield, 2d ago", tags: ["Narcotics", "Ring Leader"] },
  { id: "p2", name: "Rehana B.", alias: "—", age: 28, district: "Mysuru", riskScore: 78, status: "Under Watch", linkedCases: 4, lastSeen: "Nazarbad, 6h ago", tags: ["Cyber", "Money Mule"] },
  { id: "p3", name: "Suresh P.", age: 45, district: "Mangaluru", riskScore: 64, status: "In Custody", linkedCases: 3, lastSeen: "Pandeshwar PS", tags: ["Assault"] },
  { id: "p4", name: "Aftab S.", alias: "Chotu", age: 24, district: "Bengaluru City", riskScore: 88, status: "Wanted", linkedCases: 5, lastSeen: "KR Market, 1d ago", tags: ["Theft", "Repeat Offender"] },
  { id: "p5", name: "Deepa R.", age: 36, district: "Hubballi-Dharwad", riskScore: 71, status: "Under Watch", linkedCases: 2, lastSeen: "Vidyanagar, 12h ago", tags: ["Fraud"] },
  { id: "p6", name: "Vikram J.", age: 29, district: "Belagavi", riskScore: 55, status: "Cleared", linkedCases: 1, lastSeen: "Tilakwadi", tags: ["Witness"] },
];

export const linkGraph = {
  nodes: [
    { id: "n1", label: "Manoj K.", type: "person", x: 20, y: 30 },
    { id: "n2", label: "Aftab S.", type: "person", x: 70, y: 20 },
    { id: "n3", label: "Rehana B.", type: "person", x: 30, y: 75 },
    { id: "n4", label: "FIR/BLR/00415", type: "case", x: 50, y: 45 },
    { id: "n5", label: "KA-01-AB-2231", type: "vehicle", x: 82, y: 60 },
    { id: "n6", label: "+91 98••••3421", type: "phone", x: 15, y: 55 },
    { id: "n7", label: "UPI@icici", type: "account", x: 60, y: 82 },
  ],
  edges: [
    { from: "n1", to: "n4", label: "accused" },
    { from: "n2", to: "n4", label: "accused" },
    { from: "n1", to: "n5", label: "owns" },
    { from: "n2", to: "n5", label: "seen in" },
    { from: "n1", to: "n6", label: "uses" },
    { from: "n3", to: "n7", label: "controls" },
    { from: "n4", to: "n7", label: "transaction" },
    { from: "n3", to: "n4", label: "linked" },
  ],
};

export const analyticsByHour = Array.from({ length: 24 }, (_, h) => ({
  hour: `${h.toString().padStart(2, "0")}:00`,
  incidents: Math.round(20 + 30 * Math.sin((h - 6) / 3.5) + Math.random() * 12 + (h > 18 || h < 3 ? 25 : 0)),
}));

export const clearanceRate = [
  { district: "Bengaluru", rate: 71 },
  { district: "Mysuru", rate: 66 },
  { district: "Mangaluru", rate: 74 },
  { district: "Hubballi", rate: 62 },
  { district: "Belagavi", rate: 69 },
  { district: "Kalaburagi", rate: 58 },
];

export const reports = [
  { id: "r1", title: "Weekly Crime Digest — Bengaluru City", type: "Recurring", generatedAt: "2026-07-18", author: "Analytics Bot", pages: 24 },
  { id: "r2", title: "UPI Phishing Ring — Deep Dive", type: "Investigation", generatedAt: "2026-07-17", author: "Insp. K. Anitha", pages: 42 },
  { id: "r3", title: "Narcotics Corridor Analysis — Coastal KA", type: "Intelligence", generatedAt: "2026-07-15", author: "SIT Unit 3", pages: 68 },
  { id: "r4", title: "Overdue Investigations Audit — Q2", type: "Compliance", generatedAt: "2026-07-12", author: "IG Office", pages: 18 },
  { id: "r5", title: "Cyber Fraud Trend Report — H1 2026", type: "Analytics", generatedAt: "2026-07-10", author: "Cyber Cell HQ", pages: 96 },
];

export const roles = [
  { role: "Investigator", users: 4218, permissions: ["view_case", "edit_case", "add_evidence"], scope: "Assigned cases" },
  { role: "Analyst", users: 312, permissions: ["view_all_cases", "run_analytics", "export_report"], scope: "District" },
  { role: "Supervisor", users: 186, permissions: ["approve_chargesheet", "reassign", "view_audit"], scope: "Sub-division" },
  { role: "Admin", users: 24, permissions: ["manage_users", "manage_roles", "system_config"], scope: "Statewide" },
];

export const auditLog = [
  { id: "l1", who: "SI R. Prakash", action: "Updated FIR/2026/BLR/00421", when: "2 min ago", ip: "10.42.1.18" },
  { id: "l2", who: "Insp. K. Anitha", action: "Added evidence to FIR/2026/MYS/00119", when: "18 min ago", ip: "10.44.2.7" },
  { id: "l3", who: "ACP S. Rao", action: "Approved chargesheet FIR/2026/BLR/00415", when: "1 h ago", ip: "10.42.9.2" },
  { id: "l4", who: "Admin Console", action: "Role 'Analyst' granted to 3 users", when: "3 h ago", ip: "10.10.0.4" },
];
