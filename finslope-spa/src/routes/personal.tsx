import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useWizard } from "@/state/WizardContext";

export const Route = createFileRoute("/personal")({
  component: PersonalPage,
});

const PROFESSION_OPTIONS = [
  { value: "Salaried", label: "Salaried" },
  { value: "Business", label: "Business" },
];

const STEPS = [
  {
    key: "name" as const,
    stepLabel: "Your journey begins here",
    headline: (name: string) => <>Nice to meet you — what should we <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>call you?</em></>,
    sub: "Everything we build together will carry your name on it.",
    quote: "\"Every plan we've ever seen that failed had one thing in common — it was built for no one in particular. Yours won't be.\"",
    type: "text" as const,
  },
  {
    key: "age" as const,
    stepLabel: "Building your picture",
    headline: (name: string) => <>{name ? `Nice to meet you, ${name}.` : "Nice to meet you."} <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>How old are you?</em></>,
    sub: "Age shapes your entire strategy — short horizons and long ones need very different approaches.",
    quote: "\"Time is the only asset in investing that can't be bought back. Knowing where you are helps us protect every year you have left.\"",
    type: "number" as const,
  },
  {
    key: "profession" as const,
    stepLabel: "Building your picture",
    headline: () => <>What do you <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>do</em> for a living?</>,
    sub: "Income stability is one of the most underrated inputs in goal planning.",
    quote: "\"How you earn changes how you should invest. A salaried professional and a business owner with the same income need completely different strategies.\"",
    type: "select" as const,
  },
] as const;

function PersonalPage() {
  const nav = useNavigate();
  const { state, patch } = useWizard();
  const [i, setI] = useState(() => {
    const p = state.personal;
    if (!p.name) return 0;
    if (!p.age) return 1;
    return 2;
  });

  const step = STEPS[i];
  const val = state.personal[step.key];
  const name = state.personal.name || "";

  const next = () => {
    if (!String(val).trim()) return;
    if (i < STEPS.length - 1) setI(i + 1);
    else nav({ to: "/risk" });
  };
  const back = () => (i > 0 ? setI(i - 1) : nav({ to: "/" }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col" style={{ background: "var(--g0)" }}>

      {/* Top bar */}
      <div className="safe-top flex items-center justify-between px-5 pt-12">
        <button
          onClick={back}
          className="fs-tap flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.07]"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.08) inset" }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(246,243,238,0.6)" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div className="flex gap-1.5">
          {STEPS.map((_, idx) => (
            <span
              key={idx}
              className="h-0.5 rounded-full transition-all duration-300"
              style={{
                width: idx === i ? 28 : 14,
                background: idx < i ? "var(--gold)" : idx === i ? "var(--gold-l)" : "rgba(255,255,255,0.15)",
              }}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 px-5 pt-6 pb-32">

        {/* 3D Glossy Quote Card */}
        <div
          className="relative mb-8 overflow-hidden rounded-[20px]"
          style={{
            background: "linear-gradient(145deg,rgba(255,255,255,0.09) 0%,rgba(255,255,255,0.04) 50%,rgba(0,0,0,0.1) 100%)",
            border: "1px solid rgba(255,255,255,0.14)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.12) inset",
            padding: "22px 20px 20px",
          }}
        >
          {/* Gloss overlay */}
          <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-[20px]" style={{ height: "55%", background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
          {/* Top highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)" }} />
          {/* Ambient glow */}
          <div className="pointer-events-none absolute -top-8 -right-5 h-36 w-36" style={{ background: "radial-gradient(ellipse,rgba(61,122,85,0.25),transparent 70%)" }} />

          {/* Checkmark */}
          <div className="relative mb-3">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3D7A55" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>

          {/* Quote */}
          <p className="relative font-serif italic leading-relaxed text-[color:var(--paper)]/85" style={{ fontSize: 15 }}>
            {step.quote}
          </p>
        </div>

        {/* Step label */}
        <div className="mb-4 flex items-center gap-2.5">
          <div className="h-px w-5" style={{ background: "var(--g4)" }} />
          <span className="fs-label text-[color:var(--g4)]">{step.stepLabel}</span>
        </div>

        {/* Headline — calm serif */}
        <h1 className="mb-2 font-serif leading-snug text-[color:var(--paper)]" style={{ fontSize: 22 }}>
          {step.headline(name)}
        </h1>

        {/* Subtext */}
        <p className="mb-9 text-sm leading-relaxed text-[color:var(--paper)]/45">
          {step.sub}
        </p>

        {/* Input */}
        {step.type === "select" ? (
          <div className="space-y-3">
            {PROFESSION_OPTIONS.map((opt) => {
              const active = val === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => patch({ personal: { ...state.personal, profession: opt.value } })}
                  className="fs-tap relative w-full overflow-hidden rounded-2xl border px-5 py-4 text-left transition-all"
                  style={{
                    border: active ? "1px solid rgba(232,184,75,0.6)" : "1px solid rgba(255,255,255,0.1)",
                    background: active
                      ? "linear-gradient(145deg,rgba(232,184,75,0.12),rgba(232,184,75,0.04))"
                      : "linear-gradient(145deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))",
                    boxShadow: active
                      ? "0 4px 16px rgba(232,184,75,0.15), 0 1px 0 rgba(255,255,255,0.1) inset"
                      : "0 4px 16px rgba(0,0,0,0.3), 0 1px 0 rgba(255,255,255,0.06) inset",
                  }}
                >
                  {/* Gloss */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-2xl" style={{ height: "50%", background: "linear-gradient(180deg,rgba(255,255,255,0.07),transparent)" }} />
                  <div className="relative flex items-center justify-between">
                    <span className="font-serif text-lg text-[color:var(--paper)]">{opt.label}</span>
                    <div
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                      style={{
                        borderColor: active ? "var(--gold)" : "rgba(255,255,255,0.2)",
                        background: active ? "var(--gold)" : "transparent",
                      }}
                    >
                      {active && <span className="text-[8px] font-bold text-[color:var(--ink)]">✓</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* Underline input */
          <div style={{ borderBottom: "1.5px solid rgba(246,243,238,0.2)", paddingBottom: 10, marginBottom: 8 }}>
            <input
              autoFocus
              type={step.type}
              value={val as string}
              onChange={(e) => patch({ personal: { ...state.personal, [step.key]: e.target.value } })}
              onKeyDown={(e) => e.key === "Enter" && next()}
              placeholder={step.key === "name" ? "Your name" : "e.g. 34"}
              className="w-full bg-transparent font-serif text-xl text-[color:var(--paper)] outline-none placeholder:text-[color:var(--paper)]/25"
            />
          </div>
        )}
      </div>

      {/* Continue button — fixed bottom */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 flex justify-center px-5 pb-6">
        <div className="w-full max-w-[520px]">
          <button
            onClick={next}
            disabled={!String(val).trim()}
            className="fs-tap relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full py-4 font-serif text-base text-[color:var(--paper)] transition-all disabled:opacity-40"
            style={{
              background: "linear-gradient(145deg,#1e4a2a,#071A0E)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 6px 24px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.12) inset",
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full" style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
            <span className="relative">{i < STEPS.length - 1 ? "Continue" : "To risk profile"}</span>
            <svg className="relative" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
        </div>
      </div>

    </div>
  );
}
