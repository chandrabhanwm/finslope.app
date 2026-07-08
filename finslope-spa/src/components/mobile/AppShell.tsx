import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Wallet, Layers, LayoutGrid, PieChart, User } from "lucide-react";
import { useState } from "react";
import { useWizard } from "@/state/WizardContext";

const TABS = [
  { to: "/plan",       label: "Plan",      Icon: Wallet,     needsGoals: false },
  { to: "/align",      label: "Align",     Icon: Layers,     needsGoals: true  },
  { to: "/categories", label: "Funds",     Icon: LayoutGrid, needsGoals: true  },
  { to: "/dashboard",  label: "Dashboard", Icon: PieChart,   needsGoals: true  },
  { to: "/profile",    label: "Profile",   Icon: User,       needsGoals: false },
] as const;

export function AppShell({
  children, title, subtitle, left, right,
}: {
  children: ReactNode; title?: string; subtitle?: string; left?: ReactNode; right?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state } = useWizard();
  const [showPopup, setShowPopup] = useState(false);
  const hasGoals = state.goals.length > 0;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col">
      {(title || subtitle || left || right) && (
        <header className="safe-top sticky top-0 z-30 flex items-center gap-3 bg-[color:var(--g0)]/95 px-4 pb-3 backdrop-blur-xl border-b border-white/[0.06]" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.4)" }}>
          {left && <div className="shrink-0">{left}</div>}
          <div className="min-w-0 flex-1">
            {subtitle && <div className="fs-label truncate text-[color:var(--paper)]/50">{subtitle}</div>}
            {title && <h1 className="font-serif text-xl leading-tight text-[color:var(--paper)]">{title}</h1>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </header>
      )}
      <main className="fs-enter pb-tabs relative flex-1 px-4">{children}</main>

      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6" onClick={() => setShowPopup(false)}>
          <div className="relative w-full max-w-[340px] overflow-hidden rounded-2xl" style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.09),rgba(255,255,255,0.03))", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.12) inset" }} onClick={(e) => e.stopPropagation()}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-2xl" style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.08),transparent)" }} />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent)" }} />
            <div className="p-6 text-center relative">
              <div className="mb-3 text-3xl">🎯</div>
              <h3 className="font-serif text-xl text-[color:var(--paper)]">Add a life goal first</h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--paper)]/55">Start by adding at least one goal on the Plan screen before moving forward.</p>
              <button onClick={() => setShowPopup(false)} className="mt-5 w-full rounded-xl py-3 text-sm font-bold uppercase tracking-widest text-[color:var(--paper)]"
                style={{ background: "linear-gradient(145deg,#1B3A27,#071A0E)", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 4px 12px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.08) inset" }}>
                Go to Plan
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
        <div className="pointer-events-auto mx-4 mb-3 grid w-full max-w-[520px] grid-cols-5 gap-1 rounded-[28px] border border-white/[0.12] bg-[color:var(--g1)]/90 p-2 backdrop-blur-xl" style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.1) inset" }}>
          {TABS.map(({ to, label, Icon, needsGoals }) => {
            const active = pathname === to || pathname.startsWith(to + "/");
            const blocked = needsGoals && !hasGoals;
            return blocked ? (
              <button key={to} onClick={() => setShowPopup(true)} className="fs-tap flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-semibold tracking-wider uppercase text-[color:var(--paper)]/35">
                <Icon size={17} strokeWidth={1.8} />
                <span className="leading-none" style={{ fontFamily: "var(--font-heading)" }}>{label}</span>
              </button>
            ) : (
              <Link key={to} to={to} className={`fs-tap flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-semibold tracking-wider uppercase ${active ? "bg-[color:var(--g0)] text-[color:var(--gold-l)]" : "text-[color:var(--paper)]/55"}`}>
                <Icon size={17} strokeWidth={active ? 2.4 : 1.8} />
                <span className="leading-none" style={{ fontFamily: "var(--font-heading)" }}>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
