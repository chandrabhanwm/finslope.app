import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useWizard } from "@/state/WizardContext";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { Welcome } from "@/features/welcome/Welcome";
import { calcFV } from "@/lib/calc";

export const Route = createFileRoute("/")({
  component: IndexPage,
});

// Demo data matching the HTML's S1_INIT defaults
const DEMO_GOALS = [
  { name: "Child Education",   cost: 2000000, years: 12, inflation: 8, priority: "Medium" as const },
  { name: "Vacation",          cost: 200000,  years: 2,  inflation: 8, priority: "Low" as const },
  { name: "Home Down Payment", cost: 1500000, years: 5,  inflation: 8, priority: "Top" as const },
  { name: "Emergency Fund",    cost: 1200000, years: 0,  inflation: 0, priority: "Medium" as const },
  { name: "Retirement",        cost: 14400000,years: 25, inflation: 6, priority: "Medium" as const },
  { name: "Car Purchase",      cost: 1500000, years: 3,  inflation: 5, priority: "Top" as const },
];

function IndexPage() {
  const { userId, ready, state, setState } = useWizard();
  const nav = useNavigate();
  const [loading, setLoading] = useState(!ready);

  if (!ready) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <div className="fs-label animate-pulse text-[color:var(--paper)]/60">Loading…</div>
        <div className="h-0.5 w-10 overflow-hidden rounded-full bg-[color:var(--paper)]/10">
          <div className="h-full w-full animate-pulse rounded-full bg-[color:var(--g3)]" />
        </div>
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => startDemo()}
            className="rounded-full border border-white/15 bg-[color:var(--g2)] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[color:var(--paper)]"
          >
            ▶ Walk Through
          </button>
          <button
            onClick={() => jumpToDashboard()}
            className="rounded-full border border-[color:var(--g3)]/40 bg-[color:var(--g3)]/15 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[color:var(--g4)]"
          >
            ⚡ Jump to Dashboard
          </button>
        </div>
        <div className="text-[10px] text-[color:var(--paper)]/40">No login required</div>
      </div>
    );
  }

  function startDemo() {
    setState((s) => ({
      ...s,
      personal: { name: "Demo User", age: "35", profession: "Software Engineer", email: "demo@finslope.com", mobile: "" },
      riskAnswers: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 },
      goals: DEMO_GOALS.map((g, i) => ({ ...g, id: `demo-${i}`, notes: "" })),
      surplus: "50000",
      existing: "500000",
      eqRate: "12",
      drRate: "6",
    }));
    nav({ to: "/personal" });
  }

  function jumpToDashboard() {
    setState((s) => ({
      ...s,
      personal: { name: "Demo User", age: "35", profession: "Software Engineer", email: "demo@finslope.com", mobile: "" },
      riskAnswers: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 },
      goals: DEMO_GOALS.map((g, i) => ({
        ...g,
        id: `demo-${i}`,
        notes: "",
        alloc: g.years <= 3 ? "100% Debt" : g.years <= 6 ? "60/40" : "75/25",
      })),
      surplus: "50000",
      existing: "500000",
      eqRate: "12",
      drRate: "6",
    }));
    nav({ to: "/dashboard" });
  }

  if (!userId) {
    return (
      <div>
        <AuthScreen />
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-white/8 bg-[color:var(--g0)]/95 backdrop-blur-lg">
          <div className="mx-auto flex max-w-[520px] flex-col gap-2 p-4">
            <div className="fs-label text-center text-[color:var(--paper)]/50">Or try without an account</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={startDemo}
                className="h-11 rounded-2xl border border-white/15 bg-white/[0.05] text-xs font-bold uppercase tracking-widest text-[color:var(--paper)]"
              >
                ▶ Walk Through
              </button>
              <button
                onClick={jumpToDashboard}
                className="h-11 rounded-2xl border border-[color:var(--g3)]/40 bg-[color:var(--g3)]/15 text-xs font-bold uppercase tracking-widest text-[color:var(--g4)]"
              >
                ⚡ Dashboard Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state.goals.length > 0) return <Navigate to="/plan" />;
  return <Welcome />;
}
