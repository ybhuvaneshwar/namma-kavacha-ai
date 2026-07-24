import type { CaseRecord } from "@/lib/data-store";

/** Build a compact, LLM-friendly context slice from the live case store. */
export function buildCaseContext(cases: CaseRecord[], query: string, limit = 20): string {
  const q = query.trim().toLowerCase();
  const scored = cases
    .map((c) => {
      const hay = `${c.firNo ?? ""} ${c.crimeNo} ${c.crimeCategory} ${c.crimeSubType} ${c.district} ${c.policeStation} ${c.accusedName} ${c.victimName} ${c.briefFacts}`.toLowerCase();
      let score = 0;
      if (q) for (const term of q.split(/\s+/).filter(Boolean)) if (hay.includes(term)) score += 1;
      return { c, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked = (q ? scored.filter((s) => s.score > 0) : scored).slice(0, limit).map((s) => s.c);
  const chosen = picked.length ? picked : cases.slice(0, limit);

  // Aggregate stats
  const byCat = new Map<string, number>();
  const byDist = new Map<string, number>();
  const byStatus = new Map<string, number>();
  for (const c of cases) {
    byCat.set(c.crimeCategory, (byCat.get(c.crimeCategory) ?? 0) + 1);
    byDist.set(c.district, (byDist.get(c.district) ?? 0) + 1);
    byStatus.set(c.status, (byStatus.get(c.status) ?? 0) + 1);
  }
  const top = (m: Map<string, number>, n = 5) =>
    Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} (${v})`).join(", ");

  const lines: string[] = [];
  lines.push(`Registry snapshot: ${cases.length} FIRs total.`);
  lines.push(`Top categories: ${top(byCat)}.`);
  lines.push(`Top districts: ${top(byDist)}.`);
  lines.push(`Status split: ${Array.from(byStatus.entries()).map(([k, v]) => `${k}: ${v}`).join(" · ")}.`);
  lines.push("");
  lines.push(`Relevant cases (${chosen.length}):`);
  for (const c of chosen) {
    lines.push(
      `- ${c.firNo || c.crimeNo} | ${c.registeredDate} | ${c.district}/${c.policeStation} | ${c.crimeCategory}/${c.crimeSubType} | ${c.status}${c.gravity ? ` (${c.gravity})` : ""} | Accused: ${c.accusedName} | Victim: ${c.victimName} | ${c.briefFacts.slice(0, 160)}`
    );
  }
  return lines.join("\n").slice(0, 7500);
}
