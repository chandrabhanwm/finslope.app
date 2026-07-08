import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { Field } from "@/components/ui/Field";
import { useWizard, type Goal } from "@/state/WizardContext";
import { calcFV, fmt, yearsCaption } from "@/lib/calc";
import { Plus, Trash2, GraduationCap, Home, Plane, Umbrella, Sparkles, Car, ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/plan")({
  component: PlanPage,
});

const SUGGESTED: { name: string; Icon: typeof Home; priority: Goal["priority"] }[] = [
  { name: "Home Down Payment", Icon: Home, priority: "Top" },
  { name: "Child Education", Icon: GraduationCap, priority: "Medium" },
  { name: "Retirement", Icon: Sparkles, priority: "Medium" },
  { name: "Emergency Fund", Icon: Umbrella, priority: "Top" },
  { name: "Vacation", Icon: Plane, priority: "Low" },
  { name: "Car Purchase", Icon: Car, priority: "Medium" },
];

function PlanPage() {
  const nav = useNavigate();
  const { state, setState, state: s } = useWizard();
  const [modal, setModal] = useState<{ open: boolean; prefill?: Partial<Goal> }>({ open: false });

  const rows = s.goals;
  const totals = useMemo(() => {
    const totalFV = rows.reduce(
      (sum, r) => sum + (r.cost !== "" ? calcFV(+r.cost, +(r.years || 0), +(r.inflation || 0)) : 0),
      0,
    );
    const byPri = (p: Goal["priority"]) =>
      rows.filter((r) => r.priority === p).reduce(
        (sum, r) => sum + (r.cost !== "" ? calcFV(+r.cost, +(r.years || 0), +(r.inflation || 0)) : 0),
        0,
      );
    return {
      totalFV,
      count: rows.length,
      top: { c: rows.filter((r) => r.priority === "Top").length, fv: byPri("Top") },
      med: { c: rows.filter((r) => r.priority === "Medium").length, fv: byPri("Medium") },
      low: { c: rows.filter((r) => r.priority === "Low").length, fv: byPri("Low") },
    };
  }, [rows]);

  const addGoal = (g: Partial<Goal>) => {
    const goal: Goal = {
      id: crypto.randomUUID(),
      name: g.name ?? "",
      cost: g.cost ?? "",
      years: g.years ?? "",
      inflation: g.inflation ?? 7,
      priority: g.priority ?? "Medium",
      notes: g.notes ?? "",
    };
    setState((st) => ({ ...st, goals: [...st.goals, goal] }));
  };

  const updateGoal = (id: string, patch: Partial<Goal>) => {
    setState((st) => ({ ...st, goals: st.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  };

  const removeGoal = (id: string) => {
    setState((st) => ({ ...st, goals: st.goals.filter((g) => g.id !== id) }));
  };

  return (
    <>
      <AppShell
        title="Goals"
        left={
          <button onClick={() => nav({ to: "/risk" })} className="fs-tap flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-[color:var(--paper)]/70">
            <ChevronLeft size={18} />
          </button>
        }
        right={
          <button
            onClick={() => setModal({ open: true })}
            className="fs-tap flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--gold)] text-[color:var(--ink)]"
          >
            <Plus size={18} strokeWidth={2.4} />
          </button>
        }
      >
        {/* Quote Card */}
        <div className="relative mt-3 mb-5 overflow-hidden rounded-2xl" style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.09) 0%,rgba(255,255,255,0.04) 50%,rgba(0,0,0,0.1) 100%)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 8px 32px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.12) inset", padding: "16px 20px" }}>
          <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-2xl" style={{ height: "55%", background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)" }} />
          <div className="pointer-events-none absolute -top-5 -right-3 h-24 w-24" style={{ background: "radial-gradient(ellipse,rgba(61,122,85,0.2),transparent 70%)" }} />
          <p className="relative text-center font-serif italic leading-relaxed text-[color:var(--paper)]/85" style={{ fontSize: 15 }}>
            "The best investment is in the{" "}
            <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>life you want to live.</em>
            {" "}Name your goals — we'll do the math."
          </p>
        </div>

        {/* Step label + headline */}
        <div className="mb-1 flex items-center gap-2.5">
          <div className="h-px w-5 bg-[color:var(--g4)]" />
          <span className="fs-label text-[color:var(--g4)]">Plan · Your Life Goals</span>
        </div>
        <h2 className="mb-1 font-serif text-[28px] leading-snug text-[color:var(--paper)]">
          What are you{" "}
          <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>actually investing for?</em>
        </h2>
        <p className="mb-5 text-[13px] italic leading-relaxed text-[color:var(--paper)]/40">
          Think beyond investments — think about your life goals.
        </p>

        {/* Hero — Total Corpus */}
        {rows.length > 0 && (
          <div className="relative mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[color:var(--g2)] to-[color:var(--g0)] p-5 text-center">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--gold)]/50 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(200,150,12,0.12),transparent_70%)]" />
            <div className="relative">
              <div className="fs-label mb-1 text-[color:var(--paper)]/50">Total Corpus Needed</div>
              <div className="font-serif text-[42px] leading-none text-[color:var(--gold-l)]" style={{ textShadow: "0 0 40px rgba(232,184,75,0.3)" }}>
                {fmt(totals.totalFV)}
              </div>
              <div className="mt-1.5 text-xs text-[color:var(--paper)]/45">
                across {totals.count} goal{totals.count !== 1 ? "s" : ""}
              </div>
              {/* Priority mini strip */}
              <div className="mt-3 flex items-center justify-center gap-4">
                {totals.top.c > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--gold)]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--gold)]/70">{totals.top.c} Top</span>
                  </div>
                )}
                {totals.med.c > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--g4)]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--g4)]/80">{totals.med.c} Medium</span>
                  </div>
                )}
                {totals.low.c > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--muted-fs)]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--muted-fs)]/80">{totals.low.c} Low</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {rows.length === 0 && (
          <div className="mt-2 overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-br from-white/[0.05] to-white/[0.02]">
            <div className="p-4">
              <div className="fs-label text-[color:var(--gold-l)]">Quick add</div>
              <h3 className="mt-1 font-serif text-lg text-[color:var(--paper)]">Start with a common goal</h3>
            </div>
            <div className="grid grid-cols-2 gap-px bg-white/6">
              {SUGGESTED.map(({ name, Icon, priority }) => (
                <button
                  key={name}
                  onClick={() => setModal({ open: true, prefill: { name, priority } })}
                  className="fs-tap flex items-center gap-2.5 bg-[color:var(--g1)] px-3 py-3 text-left transition-colors hover:bg-white/[0.06]"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[color:var(--gold)]/12 text-[color:var(--gold-l)]">
                    <Icon size={15} />
                  </div>
                  <span className="text-[11px] font-semibold leading-tight text-[color:var(--paper)]/85">{name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Goal cards — compact glossy */}
        {rows.length > 0 && (
          <div className="mt-3 space-y-2">
            {rows.map((g) => (
              <GoalCard key={g.id} goal={g} onChange={(p) => updateGoal(g.id, p)} onRemove={() => removeGoal(g.id)} />
            ))}
            <button
              onClick={() => setModal({ open: true })}
              className="fs-tap flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 py-3 text-xs font-semibold text-[color:var(--paper)]/55"
            >
              <Plus size={14} /> Add another goal
            </button>
          </div>
        )}
      </AppShell>

      {rows.length > 0 && (
        <StickyCTA onClick={() => nav({ to: "/align" })}>
          Align money to goals →
        </StickyCTA>
      )}

      {modal.open && (
        <AddGoalModal
          prefill={modal.prefill}
          onClose={() => setModal({ open: false })}
          onSave={(g) => { addGoal(g); setModal({ open: false }); }}
        />
      )}
    </>
  );
}

// ── Compact glossy goal card ──
function GoalCard({ goal, onChange, onRemove }: { goal: Goal; onChange: (p: Partial<Goal>) => void; onRemove: () => void }) {
  const fv = goal.cost !== "" && goal.years !== "" && goal.inflation !== ""
    ? calcFV(+goal.cost, +goal.years, +goal.inflation) : null;
  const priColor = goal.priority === "Top" ? "var(--gold)" : goal.priority === "Medium" ? "var(--g4)" : goal.priority === "Low" ? "var(--muted-fs)" : "transparent";

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.03]" style={{ boxShadow: "0 1px 0 rgba(255,255,255,0.08) inset, 0 4px 16px rgba(0,0,0,0.2)" }}>
      {/* Gloss overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/[0.06] to-transparent" />
      {/* Priority strip */}
      <div className="absolute inset-y-0 left-0 w-0.5 rounded-l-xl" style={{ background: priColor }} />

      <div className="pl-3 pr-2.5 pt-2.5 pb-2">
        {/* Name row */}
        <div className="flex items-center gap-2">
          <input
            value={goal.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Name this goal"
            className="flex-1 bg-transparent text-sm font-semibold text-[color:var(--paper)] outline-none placeholder:text-[color:var(--paper)]/30"
            style={{ fontFamily: "var(--font-heading)" }}
          />
          <button onClick={onRemove} className="fs-tap flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5 text-[color:var(--paper)]/35 hover:text-red-400">
            <Trash2 size={11} />
          </button>
        </div>

        {/* Input row */}
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <MiniInput label="Cost (₹)" prefix="₹" value={goal.cost} onChange={(v) => onChange({ cost: v as any })} />
          <MiniInput label="Years" value={goal.years} onChange={(v) => onChange({ years: v as any })} />
          <MiniInput label="Infl %" value={goal.inflation} onChange={(v) => onChange({ inflation: v as any })} />
        </div>

        {/* Footer row */}
        <div className="mt-2 flex items-center justify-between">
          <div>
            {fv !== null ? (
              <div className="fs-num text-base text-[color:var(--gold-l)]">{fmt(fv)}</div>
            ) : (
              <div className="text-[11px] italic text-[color:var(--paper)]/30">Enter details</div>
            )}
            {fv !== null && goal.years !== "" && (
              <div className="text-[9px] text-[color:var(--paper)]/35">{yearsCaption(goal.years)}</div>
            )}
          </div>
          <PriPicker value={goal.priority} onChange={(p) => onChange({ priority: p })} />
        </div>
      </div>
    </div>
  );
}

function MiniInput({ label, value, onChange, prefix }: { label: string; value: number | string; onChange: (v: string) => void; prefix?: string }) {
  return (
    <div>
      <div className="mb-1 text-[8px] font-bold uppercase tracking-wider text-[color:var(--paper)]/35">{label}</div>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute inset-y-0 left-2 flex items-center text-[10px] text-[color:var(--paper)]/40">{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-8 w-full rounded-lg border border-white/8 bg-white/[0.05] text-xs text-[color:var(--paper)] outline-none focus:border-[color:var(--gold)]/50 ${prefix ? "pl-5 pr-1.5" : "px-2"}`}
        />
      </div>
    </div>
  );
}

function PriPicker({ value, onChange }: { value: Goal["priority"]; onChange: (p: Goal["priority"]) => void }) {
  const opts: { p: Goal["priority"]; color: string }[] = [
    { p: "Top", color: "var(--gold)" },
    { p: "Medium", color: "var(--g4)" },
    { p: "Low", color: "var(--muted-fs)" },
  ];
  return (
    <div className="flex rounded-full border border-white/8 bg-white/[0.04] p-0.5">
      {opts.map(({ p, color }) => {
        const active = value === p;
        return (
          <button
            key={p}
            onClick={() => onChange(p)}
            className="fs-tap rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider transition-all"
            style={active ? { background: color, color: p === "Top" ? "var(--ink)" : "#fff" } : { color: "rgba(255,255,255,0.4)" }}
          >
            {p}
          </button>
        );
      })}
    </div>
  );
}

function AddGoalModal({ prefill, onClose, onSave }: { prefill?: Partial<Goal>; onClose: () => void; onSave: (g: Partial<Goal>) => void }) {
  const [g, setG] = useState<Partial<Goal>>({
    name: prefill?.name ?? "",
    cost: prefill?.cost ?? "",
    years: prefill?.years ?? "",
    inflation: prefill?.inflation ?? 7,
    priority: prefill?.priority ?? "Medium",
  });
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="fs-enter w-full max-w-[520px] rounded-t-[28px] border border-white/10 bg-[color:var(--g1)] p-6 pb-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <div className="fs-label mb-1 text-[color:var(--gold-l)]">New goal</div>
        <h3 className="font-serif text-2xl">Tell us about it</h3>
        <div className="mt-5 space-y-3">
          <Field label="Goal name" value={g.name ?? ""} onChange={(e) => setG({ ...g, name: e.target.value })} placeholder="e.g. Home down payment" autoFocus />
          <div className="grid grid-cols-3 gap-2.5">
            <Field label="Cost today" prefix="₹" type="number" value={g.cost as number | ""} onChange={(e) => setG({ ...g, cost: e.target.value === "" ? "" : +e.target.value })} />
            <Field label="Years" type="number" value={g.years as number | ""} onChange={(e) => setG({ ...g, years: e.target.value === "" ? "" : +e.target.value })} />
            <Field label="Infl %" type="number" value={g.inflation as number | ""} onChange={(e) => setG({ ...g, inflation: e.target.value === "" ? "" : +e.target.value })} />
          </div>
          <div>
            <div className="fs-label mb-2">Priority</div>
            <div className="flex gap-2">
              {(["Top", "Medium", "Low"] as const).map((p) => (
                <button key={p} onClick={() => setG({ ...g, priority: p })}
                  className={`fs-tap flex-1 rounded-full border py-2.5 text-xs font-bold uppercase tracking-wider ${g.priority === p ? "border-[color:var(--gold)] bg-[color:var(--gold)]/15 text-[color:var(--gold-l)]" : "border-white/10 bg-white/[0.04] text-[color:var(--paper)]/60"}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex gap-2">
          <button onClick={onClose} className="fs-tap h-12 flex-1 rounded-[16px] border border-white/15 text-xs uppercase tracking-widest">Cancel</button>
          <button onClick={() => onSave(g)} disabled={!g.name?.trim()} className="fs-btn-gold fs-tap h-12 flex-[2] rounded-[16px] text-xs uppercase tracking-widest disabled:opacity-50">Add goal</button>
        </div>
      </div>
    </div>
  );
}
