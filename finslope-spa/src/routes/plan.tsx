import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { Field } from "@/components/ui/Field";
import { useWizard, type Goal } from "@/state/WizardContext";
import { calcFV, fmt, yearsCaption } from "@/lib/calc";
import { Plus, Trash2, GraduationCap, Home, Plane, Umbrella, Sparkles, Car } from "lucide-react";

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
      (sum, r) =>
        sum + (r.cost !== "" ? calcFV(+r.cost, +(r.years || 0), +(r.inflation || 0)) : 0),
      0,
    );
    const byPri = (p: Goal["priority"]) =>
      rows
        .filter((r) => r.priority === p)
        .reduce(
          (sum, r) =>
            sum + (r.cost !== "" ? calcFV(+r.cost, +(r.years || 0), +(r.inflation || 0)) : 0),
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
        subtitle="Step 03 · Goals"
        title="What are you investing for?"
        right={
          <button
            onClick={() => setModal({ open: true })}
            className="fs-tap flex h-11 w-11 items-center justify-center rounded-full bg-[color:var(--gold)] text-[color:var(--ink)]"
          >
            <Plus size={20} strokeWidth={2.4} />
          </button>
        }
      >
        {rows.length === 0 && (
          <div className="fs-card mt-2 p-5">
            <div className="fs-label text-[color:var(--gold-l)]">Quick add</div>
            <h3 className="mt-2 font-serif text-xl text-[color:var(--paper)]">
              Start with a common goal
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {SUGGESTED.map(({ name, Icon, priority }) => (
                <button
                  key={name}
                  onClick={() => setModal({ open: true, prefill: { name, priority } })}
                  className="fs-tap flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-left"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color:var(--gold)]/15 text-[color:var(--gold-l)]">
                    <Icon size={16} />
                  </div>
                  <span className="text-xs font-semibold text-[color:var(--paper)]/90">{name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {rows.length > 0 && (
          <>
            <StatStrip totals={totals} />
            <div className="mt-4 space-y-3">
              {rows.map((g) => (
                <GoalCard key={g.id} goal={g} onChange={(p) => updateGoal(g.id, p)} onRemove={() => removeGoal(g.id)} />
              ))}
            </div>
            <button
              onClick={() => setModal({ open: true })}
              className="fs-tap mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 py-4 text-sm font-semibold text-[color:var(--paper)]/70"
            >
              <Plus size={16} /> Add another goal
            </button>
          </>
        )}
      </AppShell>

      {rows.length > 0 && (
        <StickyCTA
          hint={`Total corpus needed: ${fmt(totals.totalFV)}`}
          onClick={() => nav({ to: "/align" })}
        >
          Align money to goals →
        </StickyCTA>
      )}

      {modal.open && (
        <AddGoalModal
          prefill={modal.prefill}
          onClose={() => setModal({ open: false })}
          onSave={(g) => {
            addGoal(g);
            setModal({ open: false });
          }}
        />
      )}
    </>
  );
}

function StatStrip({ totals }: { totals: ReturnType<typeof useTotals> }) {
  return (
    <div className="fs-card-cream mt-2 grid grid-cols-4 divide-x divide-black/10 p-4">
      <StatCell k="Goals" v={String(totals.count)} tone="ink" />
      <StatCell k="Top" v={String(totals.top.c)} tone="gold" />
      <StatCell k="Med" v={String(totals.med.c)} tone="ink" />
      <StatCell k="Low" v={String(totals.low.c)} tone="ink" />
    </div>
  );
}
function StatCell({ k, v, tone }: { k: string; v: string; tone: "ink" | "gold" }) {
  return (
    <div className="px-2 text-center first:pl-0 last:pr-0">
      <div className="fs-label text-[color:var(--muted-fs)]">{k}</div>
      <div
        className={`fs-num mt-1 text-2xl ${
          tone === "gold" ? "text-[color:var(--gold)]" : "text-[color:var(--ink)]"
        }`}
      >
        {v}
      </div>
    </div>
  );
}

// tiny helper for the type
function useTotals() {
  return { totalFV: 0, count: 0, top: { c: 0, fv: 0 }, med: { c: 0, fv: 0 }, low: { c: 0, fv: 0 } };
}

function GoalCard({
  goal,
  onChange,
  onRemove,
}: {
  goal: Goal;
  onChange: (p: Partial<Goal>) => void;
  onRemove: () => void;
}) {
  const fv =
    goal.cost !== "" && goal.years !== "" && goal.inflation !== ""
      ? calcFV(+goal.cost, +goal.years, +goal.inflation)
      : null;
  const priColor =
    goal.priority === "Top"
      ? "var(--gold)"
      : goal.priority === "Medium"
        ? "var(--g4)"
        : goal.priority === "Low"
          ? "var(--muted-fs)"
          : "transparent";
  return (
    <div className="fs-card relative overflow-hidden p-4">
      <div className="absolute inset-y-0 left-0 w-1" style={{ background: priColor }} />
      <div className="flex items-start justify-between gap-3 pl-2">
        <input
          value={goal.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Name this goal"
          className="w-full bg-transparent text-lg font-semibold text-[color:var(--paper)] outline-none placeholder:text-[color:var(--paper)]/35"
          style={{ fontFamily: "var(--font-heading)" }}
        />
        <button
          onClick={onRemove}
          className="fs-tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5 text-[color:var(--paper)]/50"
        >
          <Trash2 size={14} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 pl-2">
        <MiniInput label="Cost today" prefix="₹" value={goal.cost} onChange={(v) => onChange({ cost: v as any })} />
        <MiniInput label="Years" value={goal.years} onChange={(v) => onChange({ years: v as any })} />
        <MiniInput label="Infl %" value={goal.inflation} onChange={(v) => onChange({ inflation: v as any })} />
      </div>
      <div className="mt-3 flex items-center justify-between pl-2">
        <div>
          <div className="fs-label text-[color:var(--paper)]/50">
            Future value {yearsCaption(goal.years)}
          </div>
          <div className="fs-num text-2xl text-[color:var(--gold-l)]">
            {fv !== null ? fmt(fv) : "—"}
          </div>
        </div>
        <PriPicker value={goal.priority} onChange={(p) => onChange({ priority: p })} />
      </div>
    </div>
  );
}

function MiniInput({
  label,
  value,
  onChange,
  prefix,
}: {
  label: string;
  value: number | string;
  onChange: (v: string) => void;
  prefix?: string;
}) {
  return (
    <div>
      <div className="fs-label mb-1.5 text-[9px] text-[color:var(--paper)]/45">{label}</div>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-xs text-[color:var(--paper)]/50">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] text-sm text-[color:var(--paper)] outline-none focus:border-[color:var(--gold)] ${
            prefix ? "pl-6 pr-2" : "px-2"
          }`}
        />
      </div>
    </div>
  );
}

function PriPicker({
  value,
  onChange,
}: {
  value: Goal["priority"];
  onChange: (p: Goal["priority"]) => void;
}) {
  const opts: Goal["priority"][] = ["Top", "Medium", "Low"];
  return (
    <div className="flex rounded-full border border-white/10 bg-white/[0.04] p-0.5">
      {opts.map((p) => {
        const active = value === p;
        return (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`fs-tap rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
              active
                ? p === "Top"
                  ? "bg-[color:var(--gold)] text-[color:var(--ink)]"
                  : "bg-white/15 text-[color:var(--paper)]"
                : "text-[color:var(--paper)]/50"
            }`}
          >
            {p}
          </button>
        );
      })}
    </div>
  );
}

function AddGoalModal({
  prefill,
  onClose,
  onSave,
}: {
  prefill?: Partial<Goal>;
  onClose: () => void;
  onSave: (g: Partial<Goal>) => void;
}) {
  const [g, setG] = useState<Partial<Goal>>({
    name: prefill?.name ?? "",
    cost: prefill?.cost ?? "",
    years: prefill?.years ?? "",
    inflation: prefill?.inflation ?? 7,
    priority: prefill?.priority ?? "Medium",
  });
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center">
      <div className="fs-enter w-full max-w-[520px] rounded-t-[28px] border border-white/10 bg-[color:var(--g1)] p-6 pb-8 sm:rounded-[28px]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
        <div className="fs-label mb-1 text-[color:var(--gold-l)]">New goal</div>
        <h3 className="font-serif text-2xl">Tell us about it</h3>
        <div className="mt-5 space-y-3">
          <Field
            label="Goal name"
            value={g.name ?? ""}
            onChange={(e) => setG({ ...g, name: e.target.value })}
            placeholder="e.g. Home down payment"
            autoFocus
          />
          <div className="grid grid-cols-3 gap-2.5">
            <Field
              label="Cost today"
              prefix="₹"
              type="number"
              value={g.cost as number | ""}
              onChange={(e) => setG({ ...g, cost: e.target.value === "" ? "" : +e.target.value })}
            />
            <Field
              label="Years"
              type="number"
              value={g.years as number | ""}
              onChange={(e) => setG({ ...g, years: e.target.value === "" ? "" : +e.target.value })}
            />
            <Field
              label="Infl %"
              type="number"
              value={g.inflation as number | ""}
              onChange={(e) => setG({ ...g, inflation: e.target.value === "" ? "" : +e.target.value })}
            />
          </div>
          <div>
            <div className="fs-label mb-2">Priority</div>
            <div className="flex gap-2">
              {(["Top", "Medium", "Low"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setG({ ...g, priority: p })}
                  className={`fs-tap flex-1 rounded-full border py-2.5 text-xs font-bold uppercase tracking-wider ${
                    g.priority === p
                      ? "border-[color:var(--gold)] bg-[color:var(--gold)]/15 text-[color:var(--gold-l)]"
                      : "border-white/10 bg-white/[0.04] text-[color:var(--paper)]/60"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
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
            onClick={() => onSave(g)}
            disabled={!g.name?.trim()}
            className="fs-btn-gold fs-tap h-12 flex-[2] rounded-[16px] text-xs uppercase tracking-widest disabled:opacity-50"
          >
            Add goal
          </button>
        </div>
      </div>
    </div>
  );
}
