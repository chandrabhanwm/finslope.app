import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useWizard } from "@/state/WizardContext";
import { RISK_QUESTIONS, RISK_AHA, scoreRisk } from "@/lib/risk";
import { StickyCTA } from "@/components/ui/StickyCTA";

export const Route = createFileRoute("/risk")({
  component: RiskPage,
});

function RiskPage() {
  const nav = useNavigate();
  const { state, patch } = useWizard();
  const [i, setI] = useState(() => {
    for (let q = 0; q < RISK_QUESTIONS.length; q++) {
      if (!state.riskAnswers[RISK_QUESTIONS[q].id]) return q;
    }
    return RISK_QUESTIONS.length; // result page
  });
  const scored = useMemo(() => scoreRisk(state.riskAnswers), [state.riskAnswers]);
  const done = i >= RISK_QUESTIONS.length;

  const select = (qId: number, pts: number) => {
    patch({ riskAnswers: { ...state.riskAnswers, [qId]: pts } });
    setTimeout(() => setI((v) => Math.min(v + 1, RISK_QUESTIONS.length)), 220);
  };

  const back = () => {
    if (i === 0) return nav({ to: "/personal" });
    setI(i - 1);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-5 py-6">
      <div className="safe-top flex items-center justify-between">
        <button onClick={back} className="fs-tap flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.07]" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.08) inset" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(246,243,238,0.6)" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        {!done && (
          <div className="h-1 flex-1 mx-4 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[color:var(--g4)] to-[color:var(--gold)] transition-all duration-500"
              style={{ width: `${(Math.min(i, RISK_QUESTIONS.length) / RISK_QUESTIONS.length) * 100}%` }} />
          </div>
        )}
        {!done && (
          <div className="fs-label text-[color:var(--paper)]/60 shrink-0">
            {Math.min(i + 1, RISK_QUESTIONS.length)} / {RISK_QUESTIONS.length}
          </div>
        )}
      </div>

      {/* Quote card + headline — only on first question */}
      {i === 0 && !done && (
        <>
          <div className="relative mt-4 mb-5 overflow-hidden rounded-2xl" style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.09) 0%,rgba(255,255,255,0.04) 50%,rgba(0,0,0,0.1) 100%)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 8px 32px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.12) inset", padding: "16px 20px" }}>
            <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-2xl" style={{ height: "55%", background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)" }} />
            <div className="pointer-events-none absolute -top-5 -right-3 h-24 w-24" style={{ background: "radial-gradient(ellipse,rgba(61,122,85,0.2),transparent 70%)" }} />
            <p className="relative text-center font-serif italic leading-relaxed text-[color:var(--paper)]/85" style={{ fontSize: 15 }}>
              "Your risk profile isn't about how much risk you can take —{" "}
              <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>it's about your peace of mind when markets move.</em>"
            </p>
          </div>
          <div className="mb-1 flex items-center gap-2.5">
            <div className="h-px w-5 bg-[color:var(--g4)]" />
            <span className="fs-label text-[color:var(--g4)]">Risk · Understanding your comfort zone</span>
          </div>
          <h2 className="mb-5 font-serif text-[28px] leading-snug text-[color:var(--paper)]">
            How do you really feel{" "}
            <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>about risk?</em>
          </h2>
        </>
      )}
      {!done ? (
        <QuestionCard
          qIdx={i}
          selected={state.riskAnswers[RISK_QUESTIONS[i].id]}
          onSelect={(pts) => select(RISK_QUESTIONS[i].id, pts)}
        />
      ) : (
        <ResultCard />
      )}

      {done && (
        <StickyCTA
          hint={scored ? `Risk score: ${scored.score}/24` : undefined}
          onClick={() => nav({ to: "/plan" })}
        >
          See your goals →
        </StickyCTA>
      )}
    </div>
  );
}

function QuestionCard({
  qIdx,
  selected,
  onSelect,
}: {
  qIdx: number;
  selected?: number;
  onSelect: (pts: number) => void;
}) {
  const q = RISK_QUESTIONS[qIdx];
  return (
    <div className="fs-enter mt-10 pb-24" key={qIdx}>
      <div className="fs-label mb-3 text-[color:var(--gold-l)]">
        Question {String(qIdx + 1).padStart(2, "0")}
      </div>
      <h2 className="font-serif text-[28px] leading-[1.15] text-[color:var(--paper)]">{q.label}</h2>
      <p className="mt-2 text-xs italic text-[color:var(--paper)]/50">{q.hint}</p>
      <div className="mt-6 space-y-2.5">
        {q.options.map((opt) => {
          const active = selected === opt.pts;
          return (
            <button
              key={opt.pts}
              onClick={() => onSelect(opt.pts)}
              className={`fs-tap flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left text-sm transition-all ${
                active
                  ? "border-[color:var(--gold)] bg-[color:var(--gold)]/15 text-[color:var(--paper)]"
                  : "border-white/10 bg-white/[0.03] text-[color:var(--paper)]/85 hover:border-white/25"
              }`}
            >
              <span>{opt.text}</span>
              <span
                className={`ml-3 h-5 w-5 shrink-0 rounded-full border-2 ${
                  active ? "border-[color:var(--gold)] bg-[color:var(--gold)]" : "border-white/25"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ResultCard() {
  const { state } = useWizard();
  const scored = scoreRisk(state.riskAnswers);
  if (!scored) return null;
  return (
    <div className="fs-enter mt-10 pb-32">
      <div className="fs-card-cream relative overflow-hidden p-7">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[color:var(--g3)] via-[color:var(--gold)] to-[color:var(--gold-l)]" />
        <div className="fs-label text-[color:var(--muted-fs)]">Your risk profile</div>
        <h2 className="mt-2 font-serif text-[36px] leading-[1.05] text-[color:var(--ink)]">
          {scored.band.tag}
        </h2>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="fs-num text-4xl text-[color:var(--gold)]">{scored.score}</span>
          <span className="text-xs uppercase tracking-widest text-[color:var(--muted-fs)]">/ 24</span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[color:var(--slate)]">{scored.band.note}</p>
      </div>
      <div className="mt-4 rounded-2xl border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/10 p-4">
        <div className="fs-label mb-1.5 text-[color:var(--gold-l)]">Insight</div>
        <p className="text-sm leading-relaxed text-[color:var(--paper)]/85">
          {RISK_AHA[scored.band.tag]}
        </p>
      </div>
    </div>
  );
}
