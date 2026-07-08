import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { useWizard, type Goal } from "@/state/WizardContext";
import { blended, calcFV, calcSIP, fmt, fmtAlloc, fmtRaw, getDefaultAlloc, type AlignedGoal } from "@/lib/calc";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/align")({
  component: AlignPage,
});

const ALLOC_OPTIONS = [
  "100% Debt", "25/75", "40/60", "50/50",
  "60/40", "75/25", "90/10", "100% Equity",
];

function AlignPage() {
  const nav = useNavigate();
  const { state, setState, patch } = useWizard();
  const eqRate = parseFloat(state.eqRate) || 12;
  const drRate = parseFloat(state.drRate) || 6;
  const investment = parseFloat(state.surplus) || 0;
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
      const existingShare = existing * share;
      const grownExisting = years > 0 ? existingShare * Math.pow(1 + ret / 100, years) : existingShare;
      const remainingFV = Math.max(0, fv - grownExisting);
      const sip = alloc ? calcSIP(remainingFV, years, ret) : 0;
      return {
        name: g.name, cost: +g.cost || 0, years,
        inflation: +(g.inflation || 0), fv, alloc, ret, sip,
        priority: (g.priority || "") as AlignedGoal["priority"],
        notes: g.notes,
      };
    });
  }, [state.goals, eqRate, drRate, existing]);

  const totalFV = rows.reduce((a, r) => a + r.fv, 0);
  const totalSIP = rows.reduce((a, r) => a + r.sip, 0);
  const gap = investment - totalSIP;

  const setAlloc = (id: string, alloc: string) => {
    setState((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, alloc } : g)) }));
  };

  return (
    <>
      <AppShell
        title="Align"
        left={
          <button onClick={() => nav({ to: "/plan" })} className="fs-tap flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-[color:var(--paper)]/70">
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
            "Your money doesn't know what it's for.{" "}
            <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>Your plan does.</em>"
          </p>
        </div>

        {/* Step label + headline */}
        <div className="mb-1 flex items-center gap-2.5">
          <div className="h-px w-5 bg-[color:var(--g4)]" />
          <span className="fs-label text-[color:var(--g4)]">Align · Making sense of it all</span>
        </div>
        <h2 className="mb-1 font-serif text-[28px] leading-snug text-[color:var(--paper)]">
          Every goal deserves{" "}
          <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>its own strategy.</em>
        </h2>
        <p className="mb-5 text-[13px] italic leading-relaxed text-[color:var(--paper)]/40">
          Map each goal to a monthly SIP — we'll show you if it's feasible.
        </p>

        {/* Inputs card */}
        <div className="relative overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-br from-white/[0.07] to-white/[0.03]" style={{ boxShadow: "0 1px 0 rgba(255,255,255,0.08) inset, 0 4px 16px rgba(0,0,0,0.2)" }}>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-2xl bg-gradient-to-b from-white/[0.06] to-transparent" />
          <div className="p-4">
            <div className="fs-label mb-3 text-[color:var(--paper)]">Let's walk with your numbers</div>
            <div className="grid grid-cols-2 gap-3">
              <MoneyInput label="Monthly investible amount" value={state.surplus} onChange={(v) => patch({ surplus: v })} placeholder="0" />
              <MoneyInput label="Existing investments" value={state.existing} onChange={(v) => patch({ existing: v })} placeholder="0" />
            </div>
    
          </div>
        </div>

        {/* Summary strip */}
        <div className="mt-3 flex overflow-hidden rounded-xl border border-white/8 bg-white/[0.03]">
          <div className="flex-1 px-4 py-3 text-center">
            <div className="fs-label text-[color:var(--paper)]/50">Total corpus</div>
            <div className="fs-num mt-1 text-xl text-[color:var(--gold-l)]">{fmt(totalFV)}</div>
            {existing > 0 && (
              <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/50">
                Existing: {fmt(existing)} invested
              </div>
            )}
          </div>
          <div className="w-px bg-white/10" />
          <div className="flex-1 px-4 py-3 text-center">
            <div className="fs-label text-[color:var(--paper)]/50">Required SIP</div>
            <div className="fs-num mt-1 text-xl text-[color:var(--gold-l)]">{fmt(totalSIP)}</div>
            {investment > 0 && (
              <div className={`mt-0.5 text-[10px] font-semibold ${gap >= 0 ? "text-[color:var(--pos)]" : "text-[color:var(--warn)]"}`}>
                {gap >= 0 ? `✓ ₹${Math.round(gap).toLocaleString("en-IN")} surplus` : `✗ ₹${Math.round(Math.abs(gap)).toLocaleString("en-IN")} short`}
              </div>
            )}
            {!investment && <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/40">vs. your investible amount</div>}
          </div>
        </div>

        {state.goals.length === 0 && (
          <div className="fs-card mt-4 p-5 text-center text-sm text-[color:var(--paper)]/60">
            Add goals first to align them.
          </div>
        )}

        <div className="mt-3 space-y-2">
          {rows.map((r, i) => (
            <AlignCard key={state.goals[i].id} row={r} onAlloc={(a) => setAlloc(state.goals[i].id, a)} />
          ))}
        </div>

        {/* Disclaimer — bottom of screen */}
        <div className="mt-6 mb-2 border-t border-white/6 pt-4">
          <p className="text-[9px] leading-relaxed text-[color:var(--paper)]/28 italic">
            Return assumptions — Equity: {eqRate}% p.a. · Debt: {drRate}% p.a. · Based on historical data only. Past performance does not guarantee future results, and these historical return assumptions may vary significantly from actual future market performance.
          </p>
        </div>
      </AppShell>

      {state.goals.length > 0 && (
        <StickyCTA hint={`${rows.filter((r) => r.alloc).length}/${rows.length} goals allocated`} onClick={() => nav({ to: "/categories" })}>
          See Fund Categories →
        </StickyCTA>
      )}
    </>
  );
}

function MoneyInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <div className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-[color:var(--paper)]/45">{label}</div>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-[10px] text-[color:var(--paper)]/40">₹</span>
        <input
          type="number" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.06] pl-5 pr-2 text-xs text-[color:var(--paper)] outline-none focus:border-[color:var(--gold)]/50"
        />
      </div>
    </div>
  );
}

function Stat({ k, v, tone = "gold", note }: { k: string; v: string; tone?: "gold" | "pos" | "neg"; note?: string }) {
  const color = tone === "pos" ? "var(--pos)" : tone === "neg" ? "var(--warn)" : "var(--gold-l)";
  return (
    <div className="flex-1 px-4 py-3 text-center">
      <div className="fs-label text-[color:var(--paper)]/50">{k}</div>
      <div className="fs-num mt-1 text-xl" style={{ color }}>{v}</div>
      {note && <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/55">{note}</div>}
    </div>
  );
}

function AlignCard({ row, onAlloc }: { row: AlignedGoal; onAlloc: (a: string) => void }) {
  const priColor = row.priority === "Top" ? "var(--gold)" : row.priority === "Medium" ? "var(--g4)" : "var(--muted-fs)";
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.03]" style={{ boxShadow: "0 1px 0 rgba(255,255,255,0.08) inset, 0 4px 16px rgba(0,0,0,0.2)" }}>
      {/* Gloss overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/[0.06] to-transparent" />
      {/* Priority strip */}
      <div className="absolute inset-y-0 left-0 w-0.5 rounded-l-xl" style={{ background: priColor }} />

      <div className="pl-3 pr-3 pt-2.5 pb-2.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[color:var(--paper)]" style={{ fontFamily: "var(--font-heading)" }}>
              {row.name || "Untitled"}
            </div>
            <div className="mt-0.5 text-[10px] text-[color:var(--paper)]/45">
              {row.years === 0 ? "Immediate" : `${row.years} yrs`} · {fmtRaw(row.cost)} · {row.inflation}% infl
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[9px] uppercase tracking-wider text-[color:var(--paper)]/40">Future value</div>
            <div className="fs-num text-base text-[color:var(--gold-l)]">{fmt(row.fv)}</div>
          </div>
        </div>

        {/* Allocation pills */}
        <div className="fs-label mb-1.5 text-[color:var(--paper)]/45">Allocation</div>
        <div className="scrollbar-hide -mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1">
          {ALLOC_OPTIONS.map((a) => {
            const active = row.alloc === a;
            return (
              <button key={a} onClick={() => onAlloc(a)}
                className={`fs-tap shrink-0 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${active ? "border-[color:var(--gold)] bg-[color:var(--gold)]/15 text-[color:var(--gold-l)]" : "border-white/10 bg-white/[0.04] text-[color:var(--paper)]/50"}`}>
                {fmtAlloc(a)}
              </button>
            );
          })}
        </div>

        {/* Result row */}
        {row.alloc && (
          <div className="mt-2 grid grid-cols-2 divide-x divide-white/8 border-t border-white/8 pt-2">
            <div>
              <div className="text-[9px] uppercase tracking-wider text-[color:var(--paper)]/40">Blended return</div>
              <div className="fs-num text-sm text-[color:var(--paper)]">{row.ret.toFixed(1)}%</div>
            </div>
            <div className="pl-3">
              <div className="text-[9px] uppercase tracking-wider text-[color:var(--paper)]/40">Monthly SIP</div>
              <div className="fs-num text-sm text-[color:var(--gold-l)]">{fmt(row.sip)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
