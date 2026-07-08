import { useNavigate } from "@tanstack/react-router";
import { useWizard } from "@/state/WizardContext";
import { ArrowRight, Lock } from "lucide-react";

const STEPS = [
  {
    n: "01",
    color: "rgba(255,255,255,.25)",
    title: "Plan",
    desc: "Map every life goal with a cost, timeline, and priority. Your goals, not templates.",
    badge: null,
  },
  {
    n: "02",
    color: "#E8B84B",
    title: "Align",
    desc: "Every goal gets its own allocation — equity or debt — based on how far away it is.",
    badge: "✓ The core differentiator",
  },
  {
    n: "03",
    color: "rgba(255,255,255,.25)",
    title: "Simplify",
    desc: "Get your Portfolio Blueprint, goal dashboard, and a plan built around your life.",
    badge: null,
  },
];

const STATS = [
  { val: "83", unit: "%", label: "of investors\nare misaligned" },
  { val: "6", unit: "–9", label: "goals most\npeople carry" },
  { val: "3", unit: "", label: "they actually\nplan for" },
];

export function Welcome() {
  const nav = useNavigate();
  const { userEmail, signOut } = useWizard();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[520px]">
      {/* Top bar */}
      <div className="safe-top flex items-center justify-between px-5 pt-4 pb-3">
        <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight: 900, fontSize: 20, letterSpacing: "-0.04em", textTransform: "uppercase" as const }}>
          <span style={{ color: "#F6F3EE" }}>FIN</span><span style={{ color: "#3D7A55" }}>SLOPE.COM</span>
        </div>
        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="truncate max-w-[130px] text-[10px] text-[color:var(--paper)]/50">{userEmail}</span>
          )}
          <button
            onClick={() => signOut()}
            className="text-[10px] uppercase tracking-widest text-[color:var(--paper)]/50"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="px-5 pb-5">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[color:var(--g0)] px-3 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--g3)]" />
          <span className="font-heading text-[9px] font-bold uppercase tracking-[0.18em] text-[color:var(--g3)]">
            PAS Framework™ by Finslope
          </span>
        </div>

        <div className="font-serif text-base italic text-[color:var(--paper)]/60 leading-relaxed mb-2">
          Most investors don't have an investment problem.
        </div>
        <div className="mb-1 h-0.5 w-7 rounded-full bg-gradient-to-r from-[color:var(--g3)] to-transparent" />
        <h1 className="font-serif text-[32px] leading-[1.1] text-[color:var(--paper)] mb-4">
          They have an<br />
          <em className="text-[color:var(--g4)] font-serif">Alignment Problem.</em>
        </h1>

        <p className="font-serif text-sm italic leading-relaxed text-[color:var(--paper)]/60 mb-6 max-w-[360px]">
          You don't need more funds. You need a structure where every investment is working toward a specific life goal — with a timeline, an allocation, and an investible amount that actually makes sense.
        </p>

        {/* 3-step journey */}
        <div className="mb-6 rounded-2xl border border-white/8 bg-gradient-to-br from-[color:var(--g2)] to-[color:var(--g0)] p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-[color:var(--g3)]/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative">
            <div className="font-serif text-base text-[color:var(--paper)] mb-4">
              Three stages. <em className="text-[color:var(--gold-l)]">One complete blueprint.</em>
            </div>
            <div className="space-y-0">
              {STEPS.map((s, i) => (
                <div
                  key={s.n}
                  className={`flex items-start gap-3 py-3 ${i < STEPS.length - 1 ? "border-b border-white/7" : ""}`}
                >
                  <div className="font-serif text-xs shrink-0 w-5" style={{ color: s.color }}>{s.n}</div>
                  <div>
                    <div
                      className="font-heading text-[11px] font-bold uppercase tracking-[0.06em] mb-1"
                      style={{ color: s.color === "#E8B84B" ? "#E8B84B" : "rgba(255,255,255,.8)" }}
                    >
                      {s.title}
                    </div>
                    <div className="text-[11px] text-[color:var(--paper)]/40 leading-relaxed">{s.desc}</div>
                    {s.badge && (
                      <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[color:var(--g3)]/40 bg-[color:var(--g3)]/30 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[color:var(--g4)]">
                        {s.badge}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="mb-6 grid grid-cols-3 gap-2">
          {STATS.map((s) => (
            <div
              key={s.val}
              className="rounded-xl border border-white/8 bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-3"
            >
              <div className="font-serif text-2xl text-[color:var(--paper)] leading-none">
                {s.val}
                {s.unit && <em className="text-sm text-[color:var(--g4)] not-italic">{s.unit}</em>}
              </div>
              <div className="mt-1 font-heading text-[8px] font-bold uppercase tracking-wider text-[color:var(--paper)]/45 whitespace-pre-line leading-[1.4]">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => nav({ to: "/personal" })}
          className="fs-tap relative mb-4 flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full text-sm font-bold uppercase tracking-widest text-[color:var(--paper)]"
          style={{ background: "linear-gradient(145deg,#1e4a2a,#071A0E)", border: "1px solid rgba(255,255,255,0.15)", boxShadow: "0 6px 20px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.12) inset" }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full" style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
          <span className="relative">Align My Goals</span>
          <ArrowRight size={16} className="relative" />
        </button>

        {/* Trust */}
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-[color:var(--paper)]/40">
          <Lock size={10} />
          <span>Your data is private and never shared</span>
        </div>

        <div className="mt-3 text-center text-[10px] text-[color:var(--paper)]/30">
          AMFI Registered MFD · ARN-32987 · Not a SEBI Investment Adviser · Finslope.com
        </div>
      </div>
    </div>
  );
}
