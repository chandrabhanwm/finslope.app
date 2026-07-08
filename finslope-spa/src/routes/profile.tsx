import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/mobile/AppShell";
import { useWizard } from "@/state/WizardContext";
import { fmt } from "@/lib/calc";
import { LogOut, RotateCcw, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { state, userEmail, signOut, setState } = useWizard();
  const nav = useNavigate();

  const totalGoals = state.goals.length;
  const totalFV = state.goals.reduce((s, g) => {
    if (g.cost === "" || g.years === "" || g.inflation === "") return s;
    return s + (+g.cost) * Math.pow(1 + (+g.inflation) / 100, +g.years);
  }, 0);

  function handleReset() {
    if (!confirm("Reset everything and start over? This cannot be undone.")) return;
    setState(() => ({
      personal: { name: "", age: "", profession: "", email: "", mobile: "" },
      riskAnswers: {},
      riskProfile: null,
      goals: [],
      surplus: "",
      existing: "",
      eqRate: "12",
      drRate: "6",
    }));
    nav({ to: "/" });
  }

  return (
    <AppShell subtitle="Account" title="Profile">
      {/* Profile info */}
      <div className="fs-card-cream mt-2 p-5">
        <div className="fs-label text-[color:var(--muted-fs)]">Signed in as</div>
        <div className="mt-1 truncate text-lg font-semibold text-[color:var(--ink)]">
          {userEmail || "Guest (demo mode)"}
        </div>
      </div>

      {/* Personal details */}
      <div className="fs-card mt-4 divide-y divide-white/8">
        <Row k="Name" v={state.personal.name || "—"} />
        <Row k="Age" v={state.personal.age || "—"} />
        <Row k="Profession" v={state.personal.profession || "—"} />
        <Row k="Risk Profile" v={state.riskProfile?.tag || "Not taken"} highlight={!!state.riskProfile} />
        <Row k="Goals" v={totalGoals > 0 ? `${totalGoals} goals` : "None yet"} />
        {totalFV > 0 && <Row k="Total Corpus" v={fmt(totalFV)} highlight />}
        {state.surplus && <Row k="Monthly Surplus" v={fmt(parseFloat(state.surplus))} highlight />}
      </div>

      {/* Risk score breakdown */}
      {state.riskProfile && (
        <div className="fs-card mt-4 p-4">
          <div className="fs-label mb-2 text-[color:var(--paper)]/60">Risk Score</div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl text-[color:var(--gold-l)]">
              {Object.values(state.riskAnswers).reduce((a, b) => a + b, 0)}
            </span>
            <span className="text-xs text-[color:var(--paper)]/50">/ 24 · {state.riskProfile.tag}</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[color:var(--g4)] to-[color:var(--gold)]"
              style={{
                width: `${(Object.values(state.riskAnswers).reduce((a, b) => a + b, 0) / 24) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 space-y-3">
        {userEmail && (
          <button
            onClick={async () => { await signOut(); nav({ to: "/" }); }}
            className="fs-tap flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5"
          >
            <LogOut size={18} className="text-[color:var(--paper)]/60" />
            <span className="flex-1 text-left text-sm font-medium text-[color:var(--paper)]/85">Sign Out</span>
            <ChevronRight size={14} className="text-[color:var(--paper)]/30" />
          </button>
        )}

        <button
          onClick={handleReset}
          className="fs-tap flex w-full items-center gap-3 rounded-2xl border border-[color:var(--warn)]/20 bg-[color:var(--warn)]/5 px-4 py-3.5"
        >
          <RotateCcw size={18} className="text-[color:var(--warn)]/70" />
          <span className="flex-1 text-left text-sm font-medium text-[color:var(--warn)]/80">
            Reset Everything
          </span>
          <ChevronRight size={14} className="text-[color:var(--warn)]/30" />
        </button>
      </div>

      {/* Regulatory footer */}
      <div className="mt-8 pb-4 text-center text-[10px] leading-relaxed text-[color:var(--paper)]/30">
        <div>AMFI Registered MFD · ARN-32987</div>
        <div>Not a SEBI Investment Adviser · Finslope.com</div>
        <div className="mt-2">Wealthslope Distributors Pvt Ltd</div>
      </div>
    </AppShell>
  );
}

function Row({
  k,
  v,
  highlight,
}: {
  k: string;
  v: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-xs text-[color:var(--paper)]/55">{k}</span>
      <span
        className={`text-sm font-medium ${highlight ? "text-[color:var(--gold-l)]" : "text-[color:var(--paper)]/85"}`}
      >
        {v}
      </span>
    </div>
  );
}
