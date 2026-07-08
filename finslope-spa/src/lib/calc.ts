// Verbatim port of FINSLOPE math from the source HTML.
// DO NOT change formulas — these are the calculations users rely on.

export type Alloc =
  | "100% Debt"
  | "100% Equity"
  | "25/75"
  | "40/60"
  | "50/50"
  | "60/40"
  | "75/25"
  | "90/10"
  | "";

export interface AllocSplit {
  eq: number;
  debt: number;
}

export function parseAlloc(a: string): AllocSplit {
  if (a === "100% Debt") return { eq: 0, debt: 100 };
  if (a === "100% Equity") return { eq: 100, debt: 0 };
  const p = a.split("/");
  if (p.length === 2) {
    const e = +p[0];
    const d = +p[1];
    if (!isNaN(e) && !isNaN(d)) return { eq: e, debt: d };
  }
  return { eq: 60, debt: 40 };
}

export function fmtAlloc(a: string): string {
  if (!a || a === "") return "—";
  if (a === "100% Debt") return "100%(D)";
  if (a === "100% Equity") return "100%(E)";
  const p = a.split("/");
  if (p.length === 2) return `${p[0]}(E)/${p[1]}(D)`;
  return a;
}

// Auto-assign allocation based on timeline when user hasn't picked one
export function getDefaultAlloc(years: number): string {
  if (years <= 0) return "100% Debt";
  if (years <= 2) return "100% Debt";
  if (years <= 4) return "25/75";
  if (years <= 6) return "40/60";
  if (years <= 10) return "60/40";
  if (years <= 15) return "75/25";
  return "90/10";
}

export function blended(alloc: string, eqRate: number, drRate: number): number {
  const er = isNaN(eqRate) ? 12 : eqRate;
  const dr = isNaN(drRate) ? 6 : drRate;
  const { eq, debt } = parseAlloc(alloc);
  return (eq / 100) * er + (debt / 100) * dr;
}

export function calcFV(c: number, y: number, i: number): number {
  return y <= 0 ? c : c * Math.pow(1 + i / 100, y);
}

export function calcSIP(fv: number, y: number, r: number): number {
  if (y <= 0) return 0;
  const n = y * 12;
  const m = r / 100 / 12;
  return m === 0 ? fv / n : (fv * m) / (Math.pow(1 + m, n) - 1);
}

export function fmt(n: number): string {
  if (isNaN(n) || n === 0) return "—";
  if (n >= 1e7) return "₹" + (n / 1e7).toFixed(2) + " Cr";
  if (n >= 1e5) return "₹" + (n / 1e5).toFixed(2) + " L";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function fmtRaw(n: number): string {
  if (!n || isNaN(n)) return "—";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function yearsCaption(years: number | string): string {
  if (years === "" || years === null || years === undefined) return "";
  const y = +years;
  if (isNaN(y)) return "";
  if (y === 0) return "immediate";
  return "in " + y + (y === 1 ? " year" : " years");
}

// Priority-weighted SIP adjustment used by the align/dashboard flow.
// If total required SIP exceeds surplus, we scale down Low/Med priority goals first.
export interface AlignedGoal {
  name: string;
  cost: number;
  years: number;
  inflation: number;
  fv: number;
  alloc: string;
  ret: number;
  sip: number;
  priority: "Top" | "Medium" | "Low" | "";
  notes?: string;
  funds?: string[];
}

export function adjustSIPToSurplus(rows: AlignedGoal[], surplus: number) {
  const totalSIP = rows.reduce((s, r) => s + (r.sip || 0), 0);
  if (surplus <= 0 || totalSIP <= surplus) {
    return { rows: rows.slice(), adjustedSIP: totalSIP, gap: surplus - totalSIP };
  }
  // Scale down Low first, then Medium, keeping Top intact.
  const groups = { Top: [] as AlignedGoal[], Medium: [] as AlignedGoal[], Low: [] as AlignedGoal[] };
  rows.forEach((r) => {
    (groups[r.priority as "Top" | "Medium" | "Low"] || groups.Medium).push(r);
  });
  const topSum = groups.Top.reduce((s, r) => s + r.sip, 0);
  let remaining = Math.max(0, surplus - topSum);
  const medSum = groups.Medium.reduce((s, r) => s + r.sip, 0);
  const lowSum = groups.Low.reduce((s, r) => s + r.sip, 0);
  const scaleMed = medSum > 0 ? Math.min(1, remaining / (medSum + lowSum)) : 1;
  const medScaled = groups.Medium.map((r) => ({ ...r, sip: r.sip * scaleMed }));
  remaining = Math.max(0, remaining - medSum * scaleMed);
  const scaleLow = lowSum > 0 ? Math.min(1, remaining / lowSum) : 1;
  const lowScaled = groups.Low.map((r) => ({ ...r, sip: r.sip * scaleLow }));
  const merged = [...groups.Top, ...medScaled, ...lowScaled];
  const adjustedSIP = merged.reduce((s, r) => s + r.sip, 0);
  return { rows: merged, adjustedSIP, gap: surplus - adjustedSIP };
}
