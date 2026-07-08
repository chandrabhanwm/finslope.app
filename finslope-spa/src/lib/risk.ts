// Verbatim port of FINSLOPE risk profiler.

export interface RiskBand {
  min: number;
  max: number;
  tag: "Conservative" | "Moderate Conservative" | "Moderate" | "Aggressive";
  note: string;
}

export const RISK_BANDS: RiskBand[] = [
  { min: 6, max: 10, tag: "Conservative", note: "Capital protection comes first. We will lean debt-heavy on shorter goals and keep equity exposure modest even on long-horizon goals." },
  { min: 11, max: 15, tag: "Moderate Conservative", note: "Comfortable with some volatility, but capital protection still matters. A balanced mix, tilted toward debt on near-term goals." },
  { min: 16, max: 19, tag: "Moderate", note: "Comfortable with market swings for long-term goals. A balanced equity-debt mix scaled by each goal timeline." },
  { min: 20, max: 24, tag: "Aggressive", note: "Comfortable with high volatility in pursuit of higher long-term growth. We can lean equity-heavy on goals with longer runways." },
];

export interface RiskQuestion {
  id: number;
  label: string;
  hint: string;
  options: { pts: 1 | 2 | 3 | 4; text: string }[];
}

export const RISK_QUESTIONS: RiskQuestion[] = [
  {
    id: 1,
    label: "How long have you been investing in mutual funds or equities?",
    hint: "Your experience level changes how we think about allocation",
    options: [
      { pts: 1, text: "Less than 1 year" },
      { pts: 2, text: "1–5 years" },
      { pts: 3, text: "5–10 years" },
      { pts: 4, text: "10+ years" },
    ],
  },
  {
    id: 2,
    label: "Imagine your portfolio dropped 20% in three months. What would you do?",
    hint: "Be honest — what you'd actually do, not what sounds right",
    options: [
      { pts: 1, text: "Sell everything to stop further loss" },
      { pts: 2, text: "Sell a portion to reduce exposure" },
      { pts: 3, text: "Hold and wait it out" },
      { pts: 4, text: "Invest more while prices are low" },
    ],
  },
  {
    id: 3,
    label: "When you think about your investments, what matters most to you?",
    hint: "There's no wrong answer here",
    options: [
      { pts: 1, text: "Protecting my capital, even with low returns" },
      { pts: 2, text: "Steady, predictable growth" },
      { pts: 3, text: "Balanced growth with some ups and downs" },
      { pts: 4, text: "Maximum growth, even with high volatility" },
    ],
  },
  {
    id: 4,
    label: "How would you describe your income stability right now?",
    hint: "This affects how much risk your overall situation can absorb",
    options: [
      { pts: 1, text: "Variable / uncertain" },
      { pts: 2, text: "Stable but single source" },
      { pts: 3, text: "Stable with some additional income" },
      { pts: 4, text: "Multiple stable income sources" },
    ],
  },
  {
    id: 5,
    label: "When might you need a significant portion of this money?",
    hint: "Short-term needs change the entire investment approach",
    options: [
      { pts: 1, text: "Within 3 years" },
      { pts: 2, text: "3–5 years" },
      { pts: 3, text: "5–10 years" },
      { pts: 4, text: "10+ years" },
    ],
  },
  {
    id: 6,
    label: "Do you have an emergency fund separate from your investments?",
    hint: "This is the foundation everything else rests on",
    options: [
      { pts: 1, text: "No emergency fund yet" },
      { pts: 2, text: "Partial (1–3 months)" },
      { pts: 3, text: "Adequate (4–6 months)" },
      { pts: 4, text: "Fully funded (6+ months)" },
    ],
  },
];

export function scoreRisk(answers: Record<number, number>): {
  score: number;
  band: RiskBand;
} | null {
  const keys = Object.keys(answers);
  if (keys.length < 6) return null;
  const score = Object.values(answers).reduce((a, b) => a + b, 0);
  const band = RISK_BANDS.find((b) => score >= b.min && score <= b.max) || RISK_BANDS[1];
  return { score, band };
}

export const RISK_AHA: Record<RiskBand["tag"], string> = {
  Conservative: "Conservative investors often over-protect short-term goals at the cost of long-term growth. Your blueprint will balance both.",
  "Moderate Conservative": "70% of moderate investors underestimate how much inflation erodes their retirement corpus over 20 years. Your blueprint accounts for this.",
  Moderate: "A moderate profile is the most common among Indian salaried investors — but goal timelines matter more than risk profile for allocation.",
  Aggressive: "Aggressive investors often concentrate too heavily in equity. Goal-based allocation means even aggressive profiles need debt for short-term goals.",
};
