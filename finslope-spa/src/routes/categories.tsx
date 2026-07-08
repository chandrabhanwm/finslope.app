import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { useWizard, type Goal } from "@/state/WizardContext";
import { blended, calcFV, calcSIP, fmt, fmtAlloc, getDefaultAlloc, type AlignedGoal } from "@/lib/calc";
import { ALL_FUNDS, BUCKET_META, getCatBucket, getDefaultFunds, type Fund } from "@/lib/categories";
import { X, Plus, ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  const nav = useNavigate();
  const { state, setState } = useWizard();
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  const eqRate = parseFloat(state.eqRate) || 12;
  const drRate = parseFloat(state.drRate) || 6;
  const existing = parseFloat(state.existing) || 0;

  const rows = useMemo<AlignedGoal[]>(() => {
    const fvs = state.goals.map((g) =>
      g.cost !== "" && g.years !== "" && g.inflation !== "" ? calcFV(+g.cost, +g.years, +g.inflation) : 0,
    );
    const totalFV = fvs.reduce((a, b) => a + b, 0);
    return state.goals.map((g, i) => {
      const alloc = g.alloc || getDefaultAlloc(+(g.years || 0));
      const fv = fvs[i];
      const years = +(g.years || 0);
      const ret = alloc ? blended(alloc, eqRate, drRate) : 0;
      const share = totalFV > 0 ? fv / totalFV : 0;
      const grown = years > 0 ? existing * share * Math.pow(1 + ret / 100, years) : existing * share;
      const sip = alloc ? calcSIP(Math.max(0, fv - grown), years, ret) : 0;
      return {
        name: g.name || "Untitled", cost: +g.cost || 0, years,
        inflation: +(g.inflation || 0), fv, alloc, ret, sip,
        priority: (g.priority || "") as AlignedGoal["priority"],
        notes: g.notes,
      };
    });
  }, [state.goals, eqRate, drRate, existing]);

  const getFunds = (goalId: string, years: number): string[] => {
    const g = state.goals.find((g) => g.id === goalId);
    return g?.funds?.length ? g.funds : getDefaultFunds(years);
  };

  const setFunds = (goalId: string, funds: string[]) => {
    setState((s) => ({ ...s, goals: s.goals.map((g) => (g.id === goalId ? { ...g, funds } : g)) }));
  };

  const priOrder: Record<string, number> = { Top: 0, Medium: 1, Low: 2 };
  const sortedGoals = [...state.goals].sort((a, b) => (priOrder[a.priority] ?? 3) - (priOrder[b.priority] ?? 3));

  if (state.goals.length === 0) {
    return (
      <AppShell title="Fund Categories" left={<button onClick={() => nav({ to: "/align" })} className="fs-tap flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-[color:var(--paper)]/70"><ChevronLeft size={18} /></button>}>
        <div className="fs-card mt-4 p-8 text-center text-sm text-[color:var(--paper)]/60">Add goals and align them first.</div>
      </AppShell>
    );
  }

  const modalGoalId = modalIdx !== null ? sortedGoals[modalIdx]?.id : null;
  const modalRow = modalGoalId != null ? rows[state.goals.findIndex((g) => g.id === modalGoalId)] : null;

  return (
    <>
      <AppShell
        title="Fund Categories"
        left={
          <button onClick={() => nav({ to: "/align" })} className="fs-tap flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-[color:var(--paper)]/70">
            <ChevronLeft size={18} />
          </button>
        }
      >
        {/* Quote Card */}
        <div className="relative mt-3 mb-5 overflow-hidden rounded-2xl" style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.09) 0%,rgba(255,255,255,0.04) 50%,rgba(0,0,0,0.1) 100%)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 8px 32px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.12) inset", padding: "16px 20px" }}>
          <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-2xl" style={{ height: "55%", background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)" }} />
          <div className="pointer-events-none absolute -top-5 -right-3 h-24 w-24" style={{ background: "radial-gradient(ellipse,rgba(61,122,85,0.2),transparent 70%)" }} />
          <p className="relative text-center font-serif italic leading-relaxed text-[color:var(--paper)]/85" style={{ fontSize: 15 }}>
            "The right fund categories for the{" "}
            <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>right goal</em>
            {" "}at the right time."
          </p>
        </div>

        {/* Step label + headline */}
        <div className="mb-1 flex items-center gap-2.5">
          <div className="h-px w-5 bg-[color:var(--g4)]" />
          <span className="fs-label text-[color:var(--g4)]">Funds · The right bucket for every goal</span>
        </div>
        <h2 className="mb-5 font-serif text-[28px] leading-snug text-[color:var(--paper)]">
          Each goal gets{" "}
          <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>the right fund categories.</em>
        </h2>

        {/* Goal cards — no summary table */}
        <div className="mt-3 space-y-2">
          {sortedGoals.map((goal, idx) => {
            const row = rows[state.goals.findIndex((g) => g.id === goal.id)];
            const years = row?.years ?? 0;
            const b = getCatBucket(years);
            const meta = BUCKET_META[b];
            const funds = getFunds(goal.id, years);
            const priColor = goal.priority === "Top" ? "var(--gold)" : goal.priority === "Medium" ? "var(--g4)" : "var(--muted-fs)";

            return (
              <div key={goal.id} className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.03]" style={{ boxShadow: "0 1px 0 rgba(255,255,255,0.08) inset, 0 4px 16px rgba(0,0,0,0.2)" }}>
                {/* Gloss */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/[0.06] to-transparent" />
                {/* Priority strip */}
                <div className="absolute inset-y-0 left-0 w-0.5 rounded-l-xl" style={{ background: priColor }} />

                <div className="pl-3 pr-3 pt-2.5 pb-2.5">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="font-serif text-sm text-[color:var(--paper)]">{goal.name}</div>
                      <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/45">
                        {years === 0 ? "Immediate" : `${years} yrs`} · {row ? fmt(row.fv) : "—"} · {fmtAlloc(goal.alloc || "")}
                        {goal.priority && <span className="ml-1" style={{ color: priColor }}>· {goal.priority}</span>}
                      </div>
                    </div>
                    {row?.sip ? (
                      <div className="text-right shrink-0">
                        <div className="text-[9px] uppercase tracking-wider text-[color:var(--paper)]/40">SIP</div>
                        <div className="fs-num text-sm text-[color:var(--gold-l)]">{fmt(row.sip)}</div>
                      </div>
                    ) : null}
                  </div>

                  {/* Bucket strip — colored band */}
                  <div className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 mb-2" style={{ background: meta.dotColor + "18", border: `1px solid ${meta.dotColor}30` }}>
                    <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: meta.dotColor }} />
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: meta.dotColor }}>{meta.label} Bucket</span>
                    <span className="text-[9px] text-[color:var(--paper)]/40 ml-auto">{meta.desc}</span>
                  </div>

                  {/* Fund chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {funds.map((f) => (
                      <button
                        key={f}
                        onClick={() => setFunds(goal.id, funds.filter((x) => x !== f))}
                        className="fs-tap flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2 py-0.5 text-[10px] text-[color:var(--paper)]/80"
                      >
                        <FundDot fund={ALL_FUNDS.find((x) => x.label === f)} />
                        {f}
                        <X size={9} className="ml-0.5 opacity-40" />
                      </button>
                    ))}
                    <button
                      onClick={() => setModalIdx(sortedGoals.findIndex((g) => g.id === goal.id))}
                      className="fs-tap flex items-center gap-1 rounded-full border border-dashed border-white/20 px-2 py-0.5 text-[10px] text-[color:var(--paper)]/45"
                    >
                      <Plus size={9} /> Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AppShell>

      <StickyCTA onClick={() => nav({ to: "/dashboard" })}>
        View Dashboard →
      </StickyCTA>

      {modalIdx !== null && modalRow && modalGoalId && (
        <FundModal
          goal={sortedGoals[modalIdx]}
          row={modalRow}
          selected={getFunds(modalGoalId, modalRow.years)}
          onDone={(funds) => { setFunds(modalGoalId, funds); setModalIdx(null); }}
          onClose={() => setModalIdx(null)}
        />
      )}
    </>
  );
}

function FundDot({ fund }: { fund?: Fund }) {
  const colors: Record<Fund["cls"], string> = {
    liquid: "#1E6B3A", debt: "#1A3A6B", balanced: "#8B4A00",
    equity: "#5B1A8B", mid: "#8B0050", small: "#8B3A00",
  };
  return <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: fund ? colors[fund.cls] : "#666" }} />;
}

function FundModal({ goal, row, selected, onDone, onClose }: { goal: Goal; row: AlignedGoal; selected: string[]; onDone: (funds: string[]) => void; onClose: () => void }) {
  const b = getCatBucket(row.years);
  const [picked, setPicked] = useState<string[]>(selected);
  const recommended = ALL_FUNDS.filter((f) => f.bucket === b);
  const others = ALL_FUNDS.filter((f) => f.bucket !== b);
  const toggle = (label: string) => setPicked((p) => p.includes(label) ? p.filter((x) => x !== label) : [...p, label]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
      <div className="fs-enter w-full max-w-[520px] overflow-y-auto rounded-t-[28px] border border-white/10 bg-[color:var(--g1)] p-5 pb-8" style={{ maxHeight: "88dvh" }}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <div className="fs-label mb-1 text-[color:var(--gold-l)]">{goal.name}</div>
        <h3 className="font-serif text-xl">Select Fund Categories</h3>
        <div className="mt-4">
          <div className="fs-label mb-2 text-[color:var(--paper)]/50">Recommended for {BUCKET_META[b].label}</div>
          <div className="space-y-1.5">
            {recommended.map((f) => <FundOption key={f.label} fund={f} checked={picked.includes(f.label)} onToggle={() => toggle(f.label)} />)}
          </div>
        </div>
        <div className="mt-4">
          <div className="fs-label mb-2 text-[color:var(--paper)]/50">Other options</div>
          <div className="space-y-1.5">
            {others.map((f) => <FundOption key={f.label} fund={f} checked={picked.includes(f.label)} onToggle={() => toggle(f.label)} />)}
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          <button onClick={onClose} className="fs-tap h-11 flex-1 rounded-[16px] border border-white/15 text-xs uppercase tracking-widest">Cancel</button>
          <button onClick={() => onDone(picked)} className="fs-btn-gold fs-tap h-11 flex-[2] rounded-[16px] text-xs uppercase tracking-widest">Done</button>
        </div>
      </div>
    </div>
  );
}

function FundOption({ fund, checked, onToggle }: { fund: Fund; checked: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className={`fs-tap flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${checked ? "border-[color:var(--gold)]/50 bg-[color:var(--gold)]/8" : "border-white/8 bg-white/[0.03]"}`}>
      <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${checked ? "border-[color:var(--gold)] bg-[color:var(--gold)]" : "border-white/25"}`}>
        {checked && <span className="text-[7px] font-bold text-[color:var(--ink)]">✓</span>}
      </div>
      <span className="text-xs text-[color:var(--paper)]/80">{fund.label}</span>
    </button>
  );
}
