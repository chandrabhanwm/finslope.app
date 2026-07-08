// Verbatim port of the fund categories & horizon-bucketing.

export interface Fund {
  label: string;
  cls: "liquid" | "debt" | "balanced" | "equity" | "mid" | "small";
  bucket: 0 | 1 | 2 | 3;
}

export const ALL_FUNDS: Fund[] = [
  { label: "Liquid Fund", cls: "liquid", bucket: 0 },
  { label: "Savings Account", cls: "liquid", bucket: 0 },
  { label: "Short Duration Debt Fund", cls: "debt", bucket: 1 },
  { label: "Fixed Deposit", cls: "debt", bucket: 1 },
  { label: "Balanced/Hybrid Fund", cls: "balanced", bucket: 2 },
  { label: "Largecap Fund", cls: "balanced", bucket: 2 },
  { label: "Flexicap Fund", cls: "equity", bucket: 2 },
  { label: "Flexicap/Multicap Fund", cls: "equity", bucket: 3 },
  { label: "Midcap Fund", cls: "mid", bucket: 3 },
  { label: "Smallcap Fund", cls: "small", bucket: 3 },
];

export const BUCKET_META = [
  { label: "Immediate", desc: "Capital preservation · no lock-in", dotColor: "#1E6B3A" },
  { label: "1–3 Years", desc: "Safety first · minimal growth", dotColor: "#4A6FBF" },
  { label: "3–6 Years", desc: "Balanced growth · moderate risk", dotColor: "#F0A030" },
  { label: "6+ Years", desc: "Maximum compounding · equity led", dotColor: "#9B50DB" },
];

export function getCatBucket(years: number): 0 | 1 | 2 | 3 {
  if (years <= 0) return 0;
  if (years <= 3) return 1;
  if (years <= 6) return 2;
  return 3;
}

export function getDefaultFunds(years: number): string[] {
  const b = getCatBucket(years);
  return ALL_FUNDS.filter((f) => f.bucket === b).map((f) => f.label);
}
