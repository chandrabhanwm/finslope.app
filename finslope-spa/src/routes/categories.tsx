import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { useWizard, type Goal } from "@/state/WizardContext";
import {
  blended,
  calcFV,
  calcSIP,
  fmt,
  fmtAlloc,
  type AlignedGoal,
} from "@/lib/calc";
import {
  ALL_FUNDS,
  BUCKET_META,
  getCatBucket,
  getDefaultFunds,
  type Fund,
} from "@/lib/categories";
import { X, Plus } from "lucide-react";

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
      const grown =
        years > 0
          ? existing * share * Math.pow(1 + ret / 100, years)
          : existing * share;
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
      };
    });
  }, [state.goals, eqRate, drRate, existing]);

  // Each goal's selected funds (stored in goal.funds)
  const getFunds = (goalId: string, years: number): string[] => {
    const g = state.goals.find((g) => g.id === goalId);
    return g?.funds?.length ? g.funds : getDefaultFunds(years);
  };

  const setFunds = (goalId: string, funds: string[]) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === goalId ? { ...g, funds } : g)),
    }));
  };

  const priOrder: Record<string, number> = { Top: 0, Medium: 1, Low: 2 };
  const sortedGoals = [...state.goals].sort(
    (a, b) => (priOrder[a.priority] ?? 3) - (priOrder[b.priority] ?? 3),
  );

  if (state.goals.length === 0) {
    return (
      <AppShell subtitle="Step 05 · Categories" title="Fund categories">
        <div className="fs-card mt-4 p-8 text-center text-sm text-[color:var(--paper)]/60">
          Add goals and align them first.
        </div>
      </AppShell>
    );
  }

  const modalGoalId =
    modalIdx !== null ? sortedGoals[modalIdx]?.id : null;
  const modalGoal =
    modalGoalId != null ? rows[state.goals.findIndex((g) => g.id === modalGoalId)] : null;

  return (
    <>
      <AppShell subtitle="Step 05 · Categories" title="The right fund for every goal.">
        <p className="mt-1 text-sm text-[color:var(--paper)]/60">
          Short goals need safety. Long goals need growth. We've auto-matched each goal — tap to customise.
        </p>

        {/* Summary table */}
        <div className="fs-card mt-4 overflow-hidden">
          <div className="border-b border-white/8 bg-[color:var(--g2)]/60 px-4 py-3">
            <div className="fs-label text-[color:var(--gold-l)]">Goal-Fund Map</div>
          </div>
          <div className="divide-y divide-white/6">
            {sortedGoals.map((goal) => {
              const row = rows[state.goals.findIndex((g) => g.id === goal.id)];
              const funds = getFunds(goal.id, row?.years ?? 0);
              const b = getCatBucket(row?.years ?? 0);
              const meta = BUCKET_META[b];
              return (
                <div key={goal.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[color:var(--paper)]">
                      {goal.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/50">
                      {meta.label} · {row ? fmt(row.sip) : "—"}/mo
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    {funds.slice(0, 2).map((f) => (
                      <FundChip key={f} label={f} />
                    ))}
                    {funds.length > 2 && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[color:var(--paper)]/60">
                        +{funds.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Goal cards */}
        <div className="mt-5 space-y-4">
          {sortedGoals.map((goal, idx) => {
            const row = rows[state.goals.findIndex((g) => g.id === goal.id)];
            const years = row?.years ?? 0;
            const b = getCatBucket(years);
            const meta = BUCKET_META[b];
            const funds = getFunds(goal.id, years);
            const priColor =
              goal.priority === "Top"
                ? "var(--gold)"
                : goal.priority === "Medium"
                  ? "var(--g4)"
                  : "var(--muted-fs)";
            return (
              <div key={goal.id} className="fs-card overflow-hidden">
                {/* Top accent strip */}
                <div className="h-1 w-full" style={{ background: priColor }} />
                {/* Card header */}
                <div className="border-b border-white/8 px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-serif text-lg text-[color:var(--paper)]">
                        {goal.name}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-3 text-[10px] text-[color:var(--paper)]/55">
                        <span>{years === 0 ? "Immediate" : `${years} yrs`}</span>
                        <span>{row ? fmt(row.fv) : "—"} target</span>
                        <span>{fmtAlloc(goal.alloc || "")}</span>
                        {goal.priority && (
                          <span className="font-bold" style={{ color: priColor }}>
                            {goal.priority}
                          </span>
                        )}
                      </div>
                    </div>
                    {row?.sip ? (
                      <div className="text-right">
                        <div className="fs-label text-[color:var(--paper)]/50">Monthly SIP</div>
                        <div className="fs-num text-lg text-[color:var(--gold-l)]">
                          {fmt(row.sip)}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
                {/* Bucket banner */}
                <div className="flex items-center gap-2 border-b border-white/6 bg-white/[0.02] px-4 py-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: meta.dotColor }}
                  />
                  <span className="fs-label text-[color:var(--paper)]/80">{meta.label} Bucket</span>
                  <span className="ml-auto text-[10px] text-[color:var(--paper)]/45">
                    {meta.desc}
                  </span>
                </div>
                {/* Fund chips */}
                <div className="p-4">
                  <div className="fs-label mb-2 text-[color:var(--paper)]/60">Fund Categories</div>
                  <div className="flex flex-wrap gap-1.5">
                    {funds.map((f) => (
                      <button
                        key={f}
                        onClick={() =>
                          setFunds(
                            goal.id,
                            funds.filter((x) => x !== f),
                          )
                        }
                        className="fs-tap flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] text-[color:var(--paper)]/85"
                      >
                        <FundDot fund={ALL_FUNDS.find((x) => x.label === f)} />
                        {f}
                        <X size={10} className="ml-0.5 opacity-50" />
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        setModalIdx(sortedGoals.findIndex((g) => g.id === goal.id))
                      }
                      className="fs-tap flex items-center gap-1 rounded-full border border-dashed border-white/25 px-2.5 py-1 text-[11px] text-[color:var(--paper)]/55"
                    >
                      <Plus size={11} />
                      Add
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

      {/* Fund picker modal */}
      {modalIdx !== null && modalGoal && modalGoalId && (
        <FundModal
          goal={sortedGoals[modalIdx]}
          row={modalGoal}
          selected={getFunds(modalGoalId, modalGoal.years)}
          onDone={(funds) => {
            setFunds(modalGoalId, funds);
            setModalIdx(null);
          }}
          onClose={() => setModalIdx(null)}
        />
      )}
    </>
  );
}

function FundDot({ fund }: { fund?: Fund }) {
  const colors: Record<Fund["cls"], string> = {
    liquid: "#1E6B3A",
    debt: "#1A3A6B",
    balanced: "#8B4A00",
    equity: "#5B1A8B",
    mid: "#8B0050",
    small: "#8B3A00",
  };
  return (
    <span
      className="h-2 w-2 rounded-full"
      style={{ background: fund ? colors[fund.cls] : "#666" }}
    />
  );
}

function FundChip({ label }: { label: string }) {
  const fund = ALL_FUNDS.find((f) => f.label === label);
  const bgColors: Record<string, string> = {
    liquid: "bg-emerald-900/40 text-emerald-300",
    debt: "bg-blue-900/40 text-blue-300",
    balanced: "bg-amber-900/40 text-amber-300",
    equity: "bg-purple-900/40 text-purple-300",
    mid: "bg-pink-900/40 text-pink-300",
    small: "bg-orange-900/40 text-orange-300",
  };
  const cls = fund ? bgColors[fund.cls] : "bg-white/10 text-white/70";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${cls}`}>
      {label}
    </span>
  );
}

function FundModal({
  goal,
  row,
  selected,
  onDone,
  onClose,
}: {
  goal: Goal;
  row: AlignedGoal;
  selected: string[];
  onDone: (funds: string[]) => void;
  onClose: () => void;
}) {
  const b = getCatBucket(row.years);
  const [picked, setPicked] = useState<string[]>(selected);
  const recommended = ALL_FUNDS.filter((f) => f.bucket === b);
  const others = ALL_FUNDS.filter((f) => f.bucket !== b);
  const toggle = (label: string) =>
    setPicked((p) =>
      p.includes(label) ? p.filter((x) => x !== label) : [...p, label],
    );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
      <div className="fs-enter w-full max-w-[520px] overflow-y-auto rounded-t-[28px] border border-white/10 bg-[color:var(--g1)] p-5 pb-8 max-h-[88dvh]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <div className="fs-label mb-1 text-[color:var(--gold-l)]">{goal.name}</div>
        <h3 className="font-serif text-2xl">Select Fund Categories</h3>

        <div className="mt-5">
          <div className="fs-label mb-3 text-[color:var(--paper)]/60">
            Recommended for {BUCKET_META[b].label}
          </div>
          <div className="space-y-2">
            {recommended.map((f) => (
              <FundOption
                key={f.label}
                fund={f}
                checked={picked.includes(f.label)}
                onToggle={() => toggle(f.label)}
              />
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="fs-label mb-3 text-[color:var(--paper)]/60">Other options</div>
          <div className="space-y-2">
            {others.map((f) => (
              <FundOption
                key={f.label}
                fund={f}
                checked={picked.includes(f.label)}
                onToggle={() => toggle(f.label)}
              />
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <button
            onClick={onClose}
            className="fs-tap h-12 flex-1 rounded-[16px] border border-white/15 text-xs uppercase tracking-widest"
          >
            Cancel
          </button>
          <button
            onClick={() => onDone(picked)}
            className="fs-btn-gold fs-tap h-12 flex-[2] rounded-[16px] text-xs uppercase tracking-widest"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function FundOption({
  fund,
  checked,
  onToggle,
}: {
  fund: Fund;
  checked: boolean;
  onToggle: () => void;
}) {
  const bgColors: Record<Fund["cls"], string> = {
    liquid: "bg-emerald-900/30 text-emerald-300 border-emerald-800/50",
    debt: "bg-blue-900/30 text-blue-300 border-blue-800/50",
    balanced: "bg-amber-900/30 text-amber-300 border-amber-800/50",
    equity: "bg-purple-900/30 text-purple-300 border-purple-800/50",
    mid: "bg-pink-900/30 text-pink-300 border-pink-800/50",
    small: "bg-orange-900/30 text-orange-300 border-orange-800/50",
  };
  return (
    <button
      onClick={onToggle}
      className={`fs-tap flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
        checked
          ? "border-[color:var(--gold)]/50 bg-[color:var(--gold)]/10"
          : "border-white/8 bg-white/[0.03]"
      }`}
    >
      <div
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          checked
            ? "border-[color:var(--gold)] bg-[color:var(--gold)]"
            : "border-white/30"
        }`}
      >
        {checked && <span className="text-[8px] text-[color:var(--ink)] font-bold">✓</span>}
      </div>
      <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${bgColors[fund.cls]}`}>
        {fund.label}
      </span>
    </button>
  );
}
