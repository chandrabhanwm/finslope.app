import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { useWizard, type Goal } from "@/state/WizardContext";
import { blended, calcFV, calcSIP, fmt, fmtAlloc, fmtRaw, type AlignedGoal } from "@/lib/calc";

export const Route = createFileRoute("/align")({
  component: AlignPage,
});

const ALLOC_OPTIONS = [
  "100% Debt",
  "25/75",
  "40/60",
  "50/50",
  "60/40",
  "75/25",
  "90/10",
  "100% Equity",
];

function AlignPage() {
  const nav = useNavigate();
  const { state, setState, patch } = useWizard();
  const eqRate = parseFloat(state.eqRate) || 12;
  const drRate = parseFloat(state.drRate) || 6;
  const surplus = parseFloat(state.surplus) || 0;
  const existing = parseFloat(state.existing) || 0;

  const rows = useMemo<AlignedGoal[]>(() => {
    const fvs = state.goals.map((g) =>
      g.cost !== "" && g.years !== "" && g.inflation !== "" ? calcFV(+g.cost, +g.years, +g.inflation) : 0,
    );
    const totalFV = fvs.reduce((a, b) => a + b, 0);
    return state.goals.map((g, i) => {
      const alloc = g.alloc || "";
      const fv = fvs[i];
      const years = +(g.years || 0);
      const ret = alloc ? blended(alloc, eqRate, drRate) : 0;
      const share = totalFV > 0 ? fv / totalFV : 0;
      const existingShare = existing * share;
      const grownExisting = years > 0 ? existingShare * Math.pow(1 + ret / 100, years) : existingShare;
      const remainingFV = Math.max(0, fv - grownExisting);
      const sip = alloc ? calcSIP(remainingFV, years, ret) : 0;
      return {
        name: g.name,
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

  const totalFV = rows.reduce((a, r) => a + r.fv, 0);
  const totalSIP = rows.reduce((a, r) => a + r.sip, 0);
  const gap = surplus - totalSIP;

  const setAlloc = (id: string, alloc: string) => {
    setState((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, alloc } : g)) }));
  };

  return (
    <>
      <AppShell subtitle="Step 04 · Align" title="Money → goals">
        <div className="fs-card-cream mt-2 p-5">
          <div className="fs-label text-[color:var(--muted-fs)]">Your inputs</div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <MoneyInput
              label="Monthly surplus"
              value={state.surplus}
              onChange={(v) => patch({ surplus: v })}
              placeholder="42000"
            />
            <MoneyInput
              label="Existing corpus"
              value={state.existing}
              onChange={(v) => patch({ existing: v })}
              placeholder="0"
            />
            <MoneyInput
              label="Equity return %"
              value={state.eqRate}
              onChange={(v) => patch({ eqRate: v })}
              placeholder="12"
              noPrefix
            />
            <MoneyInput
              label="Debt return %"
              value={state.drRate}
              onChange={(v) => patch({ drRate: v })}
              placeholder="6"
              noPrefix
            />
          </div>
        </div>

        <div className="fs-card mt-4 flex divide-x divide-white/10 p-4">
          <Stat k="Total corpus" v={fmt(totalFV)} />
          <Stat
            k="Required SIP"
            v={fmt(totalSIP)}
            tone={surplus > 0 ? (gap >= 0 ? "pos" : "neg") : "gold"}
            note={
              surplus > 0
                ? gap >= 0
                  ? `✓ ₹${Math.round(gap).toLocaleString("en-IN")} left`
                  : `✗ Short ₹${Math.round(Math.abs(gap)).toLocaleString("en-IN")}`
                : "vs. your surplus"
            }
          />
        </div>

        {state.goals.length === 0 && (
          <div className="fs-card mt-4 p-5 text-center text-sm text-[color:var(--paper)]/60">
            Add goals first to align them.
          </div>
        )}

        <div className="mt-4 space-y-3">
          {rows.map((r, i) => (
            <AlignCard
              key={state.goals[i].id}
              row={r}
              onAlloc={(a) => setAlloc(state.goals[i].id, a)}
            />
          ))}
        </div>
      </AppShell>
      {state.goals.length > 0 && (
        <StickyCTA
          hint={`${rows.filter((r) => r.alloc).length}/${rows.length} goals allocated`}
          onClick={() => nav({ to: "/categories" })}
        >
          See Fund Categories →
        </StickyCTA>
      )}
    </>
  );
}

function MoneyInput({
  label,
  value,
  onChange,
  placeholder,
  noPrefix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  noPrefix?: boolean;
}) {
  return (
    <div>
      <div className="fs-label mb-1.5 text-[color:var(--muted-fs)]">{label}</div>
      <div className="relative">
        {!noPrefix && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[color:var(--muted-fs)]">
            ₹
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`h-11 w-full rounded-xl border border-black/10 bg-white text-sm text-[color:var(--ink)] outline-none focus:border-[color:var(--gold)] ${
            noPrefix ? "px-3" : "pl-7 pr-3"
          }`}
        />
      </div>
    </div>
  );
}

function Stat({
  k,
  v,
  tone = "gold",
  note,
}: {
  k: string;
  v: string;
  tone?: "gold" | "pos" | "neg";
  note?: string;
}) {
  const color =
    tone === "pos" ? "var(--pos)" : tone === "neg" ? "var(--warn)" : "var(--gold-l)";
  return (
    <div className="flex-1 px-3 text-center first:pl-0 last:pr-0">
      <div className="fs-label text-[color:var(--paper)]/60">{k}</div>
      <div className="fs-num mt-1 text-2xl" style={{ color }}>
        {v}
      </div>
      {note && <div className="mt-1 text-[10px] text-[color:var(--paper)]/60">{note}</div>}
    </div>
  );
}

function AlignCard({ row, onAlloc }: { row: AlignedGoal; onAlloc: (a: string) => void }) {
  const priColor =
    row.priority === "Top"
      ? "var(--gold)"
      : row.priority === "Medium"
        ? "var(--g4)"
        : "var(--muted-fs)";
  return (
    <div className="fs-card relative overflow-hidden p-4">
      <div className="absolute inset-y-0 left-0 w-1" style={{ background: priColor }} />
      <div className="flex items-start justify-between gap-3 pl-2">
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-[color:var(--paper)]" style={{ fontFamily: "var(--font-heading)" }}>
            {row.name || "Untitled"}
          </div>
          <div className="mt-0.5 text-[11px] text-[color:var(--paper)]/55">
            {row.years === 0 ? "Immediate" : `${row.years} yrs away`} · {fmtRaw(row.cost)} today · {row.inflation}% infl
          </div>
        </div>
        <div className="text-right">
          <div className="fs-label text-[color:var(--paper)]/50">Future value</div>
          <div className="fs-num text-xl text-[color:var(--gold-l)]">{fmt(row.fv)}</div>
        </div>
      </div>

      <div className="mt-4 pl-2">
        <div className="fs-label mb-2 text-[color:var(--paper)]/60">Allocation</div>
        <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {ALLOC_OPTIONS.map((a) => {
            const active = row.alloc === a;
            return (
              <button
                key={a}
                onClick={() => onAlloc(a)}
                className={`fs-tap shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                  active
                    ? "border-[color:var(--gold)] bg-[color:var(--gold)]/15 text-[color:var(--gold-l)]"
                    : "border-white/10 bg-white/[0.04] text-[color:var(--paper)]/60"
                }`}
              >
                {fmtAlloc(a)}
              </button>
            );
          })}
        </div>
      </div>

      {row.alloc && (
        <div className="mt-3 grid grid-cols-2 divide-x divide-white/10 border-t border-white/10 pt-3 pl-2">
          <div>
            <div className="fs-label text-[color:var(--paper)]/50">Blended return</div>
            <div className="fs-num text-lg text-[color:var(--paper)]">{row.ret.toFixed(1)}%</div>
          </div>
          <div className="pl-3">
            <div className="fs-label text-[color:var(--paper)]/50">Monthly SIP</div>
            <div className="fs-num text-lg text-[color:var(--gold-l)]">{fmt(row.sip)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
