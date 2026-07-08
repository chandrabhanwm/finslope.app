import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { useWizard } from "@/state/WizardContext";
import {
  blended,
  calcFV,
  calcSIP,
  fmt,
  fmtAlloc,
  fmtRaw,
  adjustSIPToSurplus,
  parseAlloc,
  type AlignedGoal,
} from "@/lib/calc";
import { getCatBucket, ALL_FUNDS, BUCKET_META, getDefaultFunds } from "@/lib/categories";
import { Download, ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const PRI_COLORS = {
  Top: "#C8960C",
  Medium: "#3D7A55",
  Low: "#7A8C7E",
  "": "#3A4A3E",
} as const;

// ── Rule-based Executive Summary (5 scenarios) ──
function generateSummary(
  name: string,
  goals: number,
  totalFV: number,
  totalSIP: number,
  investment: number,
  gap: number,
  riskTag: string,
  maxYears: number,
): string {
  const nameStr = name ? `Dear ${name},` : "Dear Investor,";
  const goalStr = `You have ${goals} life goal${goals !== 1 ? "s" : ""} requiring a total corpus of ${fmt(totalFV)}${maxYears > 0 ? ` across a ${maxYears}-year horizon` : ""}.`;
  const riskStr = riskTag ? ` Risk profile: ${riskTag}.` : "";

  // Scenario 4 — No investment amount entered
  if (!investment || investment <= 0) {
    return `${nameStr} ${goalStr} The next step is telling us your monthly investible amount so each goal can be aligned to a specific SIP amount and get your feasibility plan.${riskStr}`;
  }

  const feasPct = totalSIP > 0 ? Math.round((investment / totalSIP) * 100) : 0;
  const investStr = fmt(investment);
  const sipStr = fmt(totalSIP);
  const bufferStr = fmt(Math.abs(gap));

  // Scenario 5 — Investment exceeds SIP (buffer exists)
  if (gap > 0) {
    return `${nameStr} ${goalStr} Your monthly investment of ${investStr} fully covers the ${sipStr} required — leaving a healthy buffer of ${bufferStr} for additional goals or investments.${riskStr}`;
  }

  // Scenario 1 — Covers 90%+
  if (feasPct >= 90) {
    return `${nameStr} ${goalStr} Your monthly investment of ${investStr} comfortably covers the ${sipStr} required — your plan is well-funded and on track.${riskStr}`;
  }

  // Scenario 2 — Covers 60–89%
  if (feasPct >= 60) {
    return `${nameStr} ${goalStr} Your monthly investment of ${investStr} covers ${feasPct}% of the ${sipStr} required — your Top priority goals can be fully funded with minor adjustments to Medium and Low priority goals.${riskStr}`;
  }

  // Scenario 3 — Covers below 60%
  return `${nameStr} ${goalStr} Your monthly investment of ${investStr} currently covers ${feasPct}% of the ${sipStr} required — prioritising your Top goals first and phasing in others over time is recommended.${riskStr}`;
}

function DashboardPage() {
  const { state } = useWizard();
  const reportRef = useRef<HTMLDivElement>(null);

  const eqRate = parseFloat(state.eqRate) || 12;
  const drRate = parseFloat(state.drRate) || 6;
  const investment = parseFloat(state.surplus) || 0;
  const existing = parseFloat(state.existing) || 0;

  const rows = useMemo<AlignedGoal[]>(() => {
    const fvs = state.goals.map((g) =>
      g.cost !== "" && g.years !== "" && g.inflation !== ""
        ? calcFV(+g.cost, +g.years, +g.inflation)
        : 0,
    );
    const totalFV = fvs.reduce((a, b) => a + b, 0);
    return state.goals.map((g, i) => {
      const alloc = g.alloc || "";
      const fv = fvs[i];
      const years = +(g.years || 0);
      const ret = alloc ? blended(alloc, eqRate, drRate) : 0;
      const share = totalFV > 0 ? fv / totalFV : 0;
      const grown = years > 0 ? existing * share * Math.pow(1 + ret / 100, years) : existing * share;
      const sip = alloc ? calcSIP(Math.max(0, fv - grown), years, ret) : 0;
      return {
        name: g.name || "Untitled",
        cost: +g.cost || 0,
        years,
        inflation: +(g.inflation || 0),
        fv,
        alloc,
        ret,
        sip,
        priority: (g.priority || "") as AlignedGoal["priority"],
        notes: g.notes,
        funds: g.funds?.length ? g.funds : getDefaultFunds(years),
      } as AlignedGoal & { funds: string[] };
    });
  }, [state.goals, eqRate, drRate, existing]);

  const { rows: adjusted, adjustedSIP, gap } = adjustSIPToSurplus(rows, investment);
  const totalFV = rows.reduce((a, r) => a + r.fv, 0);
  const totalSIP = adjusted.reduce((a, r) => a + r.sip, 0);
  const maxYears = rows.length ? Math.max(...rows.map((r) => r.years)) : 0;

  const byBucket = useMemo(() => {
    const map = new Map<number, (AlignedGoal & { funds?: string[] })[]>();
    adjusted.forEach((r) => {
      const b = getCatBucket(r.years);
      if (!map.has(b)) map.set(b, []);
      map.get(b)!.push(r as any);
    });
    return map;
  }, [adjusted]);

  // Rule-based executive summary
  const executiveSummary = generateSummary(
    state.personal.name,
    state.goals.length,
    totalFV,
    totalSIP,
    investment,
    gap,
    state.riskProfile?.tag || "",
    maxYears,
  );

  // PDF export
  const handleDownload = async () => {
    if (!(window as any).html2pdf) {
      await new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
        s.onload = () => resolve();
        s.onerror = () => reject();
        document.head.appendChild(s);
      });
    }
    if (!reportRef.current) return;
    const name = state.personal.name || "Client";
    (window as any).html2pdf().set({
      margin: [5, 5],
      filename: `Finslope-Blueprint-${name.replace(/\s+/g, "-")}.pdf`,
      image: { type: "jpeg", quality: 0.97 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: "#0C1A12" },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }).from(reportRef.current).save();
  };

  if (state.goals.length === 0) {
    return (
      <AppShell subtitle="Dashboard" title="Your Dashboard">
        <div className="fs-card mt-4 p-8 text-center text-sm text-[color:var(--paper)]/60">
          Add goals and align them to generate your dashboard.
        </div>
      </AppShell>
    );
  }

  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const gapOk = gap >= 0;
  const feasPct = totalSIP > 0 && investment > 0 ? Math.min(100, Math.round((investment / totalSIP) * 100)) : 0;
  const sortedGoals = [...adjusted].sort((a, b) => a.years - b.years);

  return (
    <AppShell
      subtitle="SIMPLIFY · Your Dashboard"
      title="Dashboard" left={<button onClick={() => nav({ to: "/categories" })} className="fs-tap flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-[color:var(--paper)]/70"><ChevronLeft size={18} /></button>}
      right={
        <button
          onClick={handleDownload}
          className="fs-tap flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/8 px-4 text-[11px] font-bold uppercase tracking-widest"
        >
          <Download size={13} />
          PDF
        </button>
      }
    >
      <div ref={reportRef} className="mt-4">

        {/* Cover */}
        <div className="relative overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-br from-[color:var(--g2)] via-[color:var(--g1)] to-[color:var(--g0)] p-5">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[color:var(--g3)] via-[color:var(--gold)] to-transparent" />
          <div className="flex items-start justify-between">
            <div className="fs-label text-[color:var(--gold)]/70">FINSLOPE.COM · PAS Framework™</div>
            <div className="text-[10px] text-[color:var(--paper)]/40">{today}</div>
          </div>
          <div className="mt-4 font-serif text-3xl text-[color:var(--paper)]">
            {state.personal.name || "Your Dashboard"}
          </div>
          <div className="mt-1 text-xs text-[color:var(--paper)]/50">
            {state.personal.age ? `Age ${state.personal.age} · ` : ""}
            {state.personal.profession || ""}
            {state.riskProfile ? ` · Risk: ${state.riskProfile.tag}` : ""}
            {investment ? ` · Investible: ${fmt(investment)}/mo` : ""}
          </div>
          {state.riskProfile && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/12 px-3 py-1">
              <span className="text-[9px] uppercase tracking-widest text-[color:var(--gold)]/70">Risk</span>
              <span className="text-xs font-bold text-[color:var(--gold-l)]">{state.riskProfile.tag}</span>
            </div>
          )}
          {/* KPI grid */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <KpiBox label="Total Goals" value={String(rows.length)} sub={`${rows.filter(r => r.priority === "Top").length} Top · ${rows.filter(r => r.priority === "Medium").length} Med · ${rows.filter(r => r.priority === "Low").length} Low`} />
            <KpiBox label="Total Corpus" value={fmt(totalFV)} sub="Inflation-adjusted" />
            <KpiBox label="Monthly SIP" value={fmt(totalSIP)} sub={gapOk ? `✓ ${fmt(gap)} buffer` : `✗ ${fmt(Math.abs(gap))} short`} subOk={investment > 0 ? gapOk : undefined} />
            <KpiBox label="Monthly Investible" value={investment ? fmt(investment) : "Not entered"} sub="Your investment capacity" />
          </div>
        </div>

        {/* Executive Summary */}
        <div className="mt-4 rounded-2xl border border-[color:var(--gold)]/25 bg-[color:var(--gold)]/8 p-5">
          <div className="fs-label mb-2 text-[color:var(--gold-l)]">Executive Summary</div>
          <p className="font-serif text-sm italic leading-relaxed text-[color:var(--paper)]/85">
            {executiveSummary}
          </p>
        </div>

        {/* Section 1 — Financial Snapshot */}
        <Section label="Section 1" title="Financial Snapshot">
          <div className="grid grid-cols-2 gap-2">
            <StatBox label="Monthly Investible Amount" value={investment ? fmt(investment) : "Not provided"} sub="Your investment capacity" />
            <StatBox label="Existing Investments" value={existing ? fmt(existing) : "₹0"} sub="Reduces SIP needed" />
            <StatBox label="Equity Return" value={`${eqRate}% p.a.`} sub="Blended into goals" variant="eq" />
            <StatBox label="Debt Return" value={`${drRate}% p.a.`} sub="Blended into goals" variant="dt" />
          </div>
        </Section>

        {/* Section 2 — Complete Goal Register */}
        <Section label="Section 2" title="Complete Goal Register">
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/8 bg-[color:var(--g2)]/60">
                  {["Goal", "Cost Today", "Timeline", "Inflation", "Future Value", "Allocation", "Monthly SIP", "Priority"].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-left font-bold uppercase tracking-wider text-[color:var(--gold)]/70 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {adjusted.map((r, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="px-3 py-2.5 font-semibold text-[color:var(--paper)]">{r.name}</td>
                    <td className="px-3 py-2.5 text-[color:var(--paper)]/70">{fmtRaw(r.cost)}</td>
                    <td className="px-3 py-2.5 text-[color:var(--paper)]/70">{r.years === 0 ? "Immediate" : `${r.years} yrs`}</td>
                    <td className="px-3 py-2.5 text-[color:var(--paper)]/70">{r.inflation}%</td>
                    <td className="px-3 py-2.5 font-semibold text-[color:var(--g4)]">{fmt(r.fv)}</td>
                    <td className="px-3 py-2.5 text-[color:var(--paper)]/70">
                      <div className="flex flex-col gap-0.5">
                        <span>{r.ret.toFixed(1)}%</span>
                        <AllocBar alloc={r.alloc} />
                        <span className="text-[9px] text-[color:var(--paper)]/40">{fmtAlloc(r.alloc)}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-bold text-[color:var(--gold-l)]">{r.years === 0 ? "Lump Sum" : fmt(r.sip)}</td>
                    <td className="px-3 py-2.5"><PriBadge pri={r.priority} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[color:var(--gold)]/30 bg-[color:var(--gold)]/8">
                  <td className="px-3 py-2.5 font-bold text-[color:var(--gold-l)]" colSpan={4}>TOTAL</td>
                  <td className="px-3 py-2.5 font-bold text-[color:var(--g4)]">{fmt(totalFV)}</td>
                  <td className="px-3 py-2.5" />
                  <td className="px-3 py-2.5 font-bold text-[color:var(--gold-l)]">{fmt(totalSIP)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </Section>

        {/* Section 3 — Priority Breakdown & Timeline */}
        <Section label="Section 3" title="Priority Breakdown & Timeline">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="fs-label mb-3 text-[color:var(--paper)]/60">Goal Timeline</div>
              {sortedGoals.map((r, i) => {
                const col = PRI_COLORS[r.priority];
                const isLast = i === sortedGoals.length - 1;
                const curYear = new Date().getFullYear();
                return (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="mt-1 h-3 w-3 shrink-0 rounded-full border-2" style={{ borderColor: col, background: col + "33" }} />
                      {!isLast && <div className="mt-1 w-px flex-1 bg-white/10" style={{ minHeight: 24 }} />}
                    </div>
                    <div className="pb-4">
                      <div className="font-serif text-sm text-[color:var(--paper)]">
                        {r.years === 0 ? "Now · Immediate" : `${curYear + r.years} · ${r.years} yr${r.years > 1 ? "s" : ""}`}
                      </div>
                      <div className="text-[11px] text-[color:var(--paper)]/55">{r.name}</div>
                      <div className="text-[10px] text-[color:var(--paper)]/35">{fmt(r.fv)} target</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="space-y-3">
              {(["Top", "Medium", "Low"] as const).map((pri) => {
                const pRows = adjusted.filter((r) => r.priority === pri);
                if (!pRows.length) return null;
                const pSIP = pRows.reduce((s, r) => s + r.sip, 0);
                const col = PRI_COLORS[pri];
                return (
                  <div key={pri} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ background: col }} />
                        <span className="fs-label" style={{ color: col }}>{pri} Priority</span>
                      </div>
                      <span className="text-[11px] text-[color:var(--paper)]/50">
                        {pRows.length} goal{pRows.length > 1 ? "s" : ""} · {fmt(pSIP)}/mo
                      </span>
                    </div>
                    {pRows.map((r, i) => (
                      <div key={i} className="flex items-center justify-between border-t border-white/6 pt-2 pb-1">
                        <span className="text-xs text-[color:var(--paper)]/80">{r.name}</span>
                        <span className="text-xs font-semibold text-[color:var(--gold-l)]">{r.years === 0 ? "Lump Sum" : fmt(r.sip)}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </Section>

        {/* Section 4 — Goal-by-Goal Breakdown */}
        <Section label="Section 4" title="Goal-by-Goal Breakdown">
          {(["Top", "Medium", "Low"] as const).map((pri) => {
            const pRows = adjusted.filter((r) => r.priority === pri);
            if (!pRows.length) return null;
            const col = PRI_COLORS[pri];
            const pSIP = pRows.reduce((s, r) => s + r.sip, 0);
            return (
              <div key={pri} className="mb-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: col }} />
                  <span className="font-serif text-base text-[color:var(--paper)]">{pri} Priority Goals</span>
                  <span className="text-xs text-[color:var(--paper)]/50">{pRows.length} goal{pRows.length > 1 ? "s" : ""} · {fmt(pSIP)}/mo</span>
                  <div className="ml-2 flex-1 border-t border-white/8" />
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {pRows.map((r, i) => {
                    const goalFunds = (r as any).funds || getDefaultFunds(r.years);
                    return (
                      <div key={i} className="relative overflow-hidden rounded-xl border border-white/8 bg-white/[0.03] p-4">
                        <div className="absolute inset-y-0 left-0 w-1" style={{ background: col }} />
                        <div className="flex items-start justify-between pl-3">
                          <div>
                            <div className="font-serif text-base text-[color:var(--paper)]">{r.name}</div>
                            <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/50">{pri} Priority · {r.years === 0 ? "Immediate" : `${r.years} years`}</div>
                          </div>
                          <div className="text-right">
                            <div className="fs-label text-[color:var(--paper)]/50">{r.years === 0 ? "Required" : "Monthly SIP"}</div>
                            <div className="fs-num text-lg text-[color:var(--gold-l)]">{r.years === 0 ? fmt(r.fv) : fmt(r.sip)}</div>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-3 pl-3">
                          <GoalStat label="Current Cost" value={fmt(r.cost)} />
                          <GoalStat label="Future Value" value={fmt(r.fv)} accent />
                          <GoalStat label="Inflation" value={`${r.inflation}% p.a.`} />
                          <GoalStat label="Blended Return" value={`${r.ret.toFixed(1)}%`} />
                          <GoalStat label="Allocation" value={fmtAlloc(r.alloc)} />
                          <GoalStat label="Timeline" value={r.years === 0 ? "Immediate" : `${r.years} yrs`} />
                        </div>
                        {goalFunds.length > 0 && (
                          <div className="mt-3 pl-3">
                            <div className="fs-label mb-1.5 text-[color:var(--paper)]/50">Fund Categories</div>
                            <div className="flex flex-wrap gap-1">
                              {goalFunds.map((f: string) => (
                                <span key={f} className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-[color:var(--paper)]/75">{f}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {r.notes && (
                          <div className="mt-2 border-t border-white/6 pl-3 pt-2 text-[11px] italic text-[color:var(--paper)]/45">📝 {r.notes}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Section>

        {/* Section 5 — Goal Analysis */}
        <Section label="Section 5" title="Goal Analysis & Feasibility">
          <div className="space-y-2">
            {adjusted.map((r, i) => {
              const pct = totalSIP > 0 ? Math.round((r.sip / totalSIP) * 100) : 0;
              const col = PRI_COLORS[r.priority];
              return (
                <div key={i}>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: col }} />
                      <span className="text-[color:var(--paper)]/85">{r.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[color:var(--paper)]/50">{r.years === 0 ? "Lump Sum" : `${fmt(r.sip)}/mo`}</span>
                      <span className="font-semibold text-[color:var(--paper)]">{r.years === 0 ? "—" : `${pct}%`}</span>
                    </div>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                    <div className="h-full rounded-full" style={{ width: `${r.years === 0 ? 100 : pct}%`, background: col }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.03] p-4">
            <div className="fs-label mb-3 text-[color:var(--paper)]/60">Plan Feasibility</div>
            {[
              ["Total Corpus Required", fmt(totalFV), "var(--gold-l)"],
              ["Monthly SIP Required", fmt(totalSIP), "var(--gold-l)"],
              ["Monthly Investible Amount", investment ? fmt(investment) : "—", "rgba(255,255,255,.8)"],
              [gap >= 0 ? "Buffer" : "Shortfall", fmt(Math.abs(gap)), gap >= 0 ? "var(--pos)" : "var(--warn)"],
              ["Plan Coverage", `${feasPct}%`, gap >= 0 ? "var(--pos)" : "var(--warn)"],
            ].map(([l, v, c]) => (
              <div key={l} className="flex justify-between border-t border-white/6 py-2">
                <span className="text-xs text-[color:var(--paper)]/55">{l}</span>
                <span className="text-xs font-semibold" style={{ color: c as string }}>{v}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Section 6 — Fund Categories by Horizon */}
        <Section label="Section 6" title="Fund Categories by Horizon">
          {[0, 1, 2, 3].map((b) => {
            const goals = byBucket.get(b) || [];
            if (!goals.length) return null;
            const meta = BUCKET_META[b];
            const funds = ALL_FUNDS.filter((f) => f.bucket === b);
            return (
              <div key={b} className="mb-4 rounded-xl border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: meta.dotColor }} />
                  <span className="fs-label text-[color:var(--paper)]/90">{meta.label} Bucket</span>
                </div>
                <div className="mt-0.5 text-[11px] text-[color:var(--paper)]/50">{meta.desc}</div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {funds.map((f) => (
                    <span key={f.label} className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-[11px] text-[color:var(--paper)]/80">{f.label}</span>
                  ))}
                </div>
                <div className="mt-3 border-t border-white/8 pt-3 space-y-1.5">
                  {goals.map((g, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-[color:var(--paper)]/75">{g.name}</span>
                      <span className="fs-num text-[color:var(--gold-l)]">{fmt(g.sip)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </Section>

        {/* Assumptions */}
        <div className="mt-2 flex flex-wrap gap-4 rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3 text-[11px] text-[color:var(--paper)]/50">
          <span className="fs-label text-[color:var(--paper)]/30">Return Assumptions</span>
          <span>Equity: <strong className="text-[color:var(--g4)]">{eqRate}% p.a.</strong></span>
          <span>Debt: <strong className="text-[color:var(--gold-l)]">{drRate}% p.a.</strong></span>
        </div>

        {/* CTA */}
        <div className="relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[color:var(--g2)] to-[color:var(--g0)] p-6 text-center">
          <div className="fs-label mb-2 text-[color:var(--gold)]/70">Your next step</div>
          <h3 className="font-serif text-2xl text-[color:var(--paper)]">Ready to act on this blueprint?</h3>
          <p className="mt-2 text-sm text-[color:var(--paper)]/55">Share it with your advisor or book an alignment session.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button onClick={handleDownload} className="fs-btn-gold fs-tap flex items-center gap-2 rounded-full px-5 py-3 text-xs uppercase tracking-widest">
              <Download size={13} /> Download PDF Blueprint
            </button>
            <a href="https://finslope.com/book" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-xs uppercase tracking-widest text-[color:var(--paper)]/70">
              📅 Book Alignment Session
            </a>
          </div>
        </div>

        {/* SEBI Disclaimer */}
        <div className="mt-4 rounded-xl border border-white/6 bg-white/[0.02] p-4 text-[10px] leading-relaxed text-[color:var(--paper)]/35">
          <strong className="block mb-1 text-[color:var(--paper)]/50 uppercase tracking-wider">Disclaimer</strong>
          This Blueprint is for educational and guidance purposes only and is not investment advice. Mutual Fund investments are subject to market risks. Past performance is not an indicator of future returns. Finslope.com is owned and operated by Wealthslope Distributors Pvt Ltd, an AMFI-registered Mutual Fund Distributor (ARN-32987), and is not a SEBI-registered Investment Adviser. All investment decisions remain entirely the investor's responsibility.
        </div>

      </div>
    </AppShell>
  );
}

// ── Sub-components ──
function Section({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <div className="mb-3 flex items-center gap-3">
        <div className="fs-label text-[color:var(--gold-l)]">{label}</div>
        <h3 className="font-serif text-lg text-[color:var(--paper)]">{title}</h3>
        <div className="flex-1 border-t border-white/8" />
      </div>
      {children}
    </div>
  );
}
function KpiBox({ label, value, sub, subOk }: { label: string; value: string; sub?: string; subOk?: boolean }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[color:var(--g2)]/40 p-3">
      <div className="fs-label text-[color:var(--gold)]/60">{label}</div>
      <div className="mt-1 font-serif text-lg text-[color:var(--gold-l)]">{value}</div>
      {sub && (
        <div className={`mt-0.5 text-[10px] ${subOk === true ? "text-[color:var(--pos)]" : subOk === false ? "text-[color:var(--warn)]" : "text-[color:var(--paper)]/40"}`}>
          {sub}
        </div>
      )}
    </div>
  );
}
function StatBox({ label, value, sub, variant }: { label: string; value: string; sub?: string; variant?: "eq" | "dt" }) {
  const border = variant === "eq" ? "border-[color:var(--g3)]/40 bg-[color:var(--g3)]/10" : variant === "dt" ? "border-[color:var(--gold)]/30 bg-[color:var(--gold)]/8" : "border-white/8 bg-white/[0.03]";
  const valColor = variant === "eq" ? "var(--g4)" : "var(--gold-l)";
  return (
    <div className={`rounded-xl border p-3 ${border}`}>
      <div className="fs-label text-[color:var(--paper)]/50">{label}</div>
      <div className="mt-1 font-serif text-base" style={{ color: valColor }}>{value}</div>
      {sub && <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/35">{sub}</div>}
    </div>
  );
}
function GoalStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <div className="fs-label text-[10px] text-[color:var(--paper)]/35">{label}</div>
      <div className={`mt-0.5 text-xs ${accent ? "font-semibold text-[color:var(--gold-l)]" : "text-[color:var(--paper)]/80"}`}>{value}</div>
    </div>
  );
}
function AllocBar({ alloc }: { alloc: string }) {
  const { eq } = parseAlloc(alloc);
  return (
    <div className="flex h-1 w-16 overflow-hidden rounded-full">
      <div className="bg-[color:var(--g3)]" style={{ width: `${eq}%` }} />
      <div className="bg-[color:var(--gold)]" style={{ width: `${100 - eq}%` }} />
    </div>
  );
}
function PriBadge({ pri }: { pri: string }) {
  const styles: Record<string, string> = {
    Top: "bg-[color:var(--g0)] text-[color:var(--g4)] border border-[color:var(--g3)]",
    Medium: "bg-[#7A5000] text-[color:var(--gold-l)] border border-[color:var(--gold)]",
    Low: "bg-[#4A2010] text-[#F0B07A] border border-[#BF6A30]",
  };
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide ${styles[pri] || "text-[color:var(--paper)]/50"}`}>
      {pri || "—"}
    </span>
  );
}
