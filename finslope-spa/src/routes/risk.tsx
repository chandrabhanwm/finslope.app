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
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-6 py-6">
      <div className="safe-top flex items-center justify-between">
        <button onClick={back} className="fs-tap fs-label text-[color:var(--paper)]/60">
          ← Back
        </button>
        <div className="fs-label text-[color:var(--paper)]/60">
          {Math.min(i + 1, RISK_QUESTIONS.length)} / {RISK_QUESTIONS.length}
        </div>
      </div>

      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[color:var(--g4)] to-[color:var(--gold)] transition-all duration-500"
          style={{ width: `${(Math.min(i, RISK_QUESTIONS.length) / RISK_QUESTIONS.length) * 100}%` }}
        />
      </div>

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
