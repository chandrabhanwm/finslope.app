import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useWizard } from "@/state/WizardContext";
import { Field } from "@/components/ui/Field";
import { StickyCTA } from "@/components/ui/StickyCTA";

export const Route = createFileRoute("/personal")({
  component: PersonalPage,
});

const STEPS = [
  { key: "name", label: "First — what should we call you?", sub: "Everything we build together will carry your name on it.", placeholder: "Your name", type: "text" as const },
  { key: "age", label: "How old are you?", sub: "Age shapes your entire strategy — short horizons and long ones need very different approaches.", placeholder: "e.g. 34", type: "number" as const },
  { key: "profession", label: "What do you do for a living?", sub: "Income stability is one of the most underrated inputs in goal planning.", placeholder: "e.g. Engineer", type: "text" as const },
  { key: "email", label: "Where do we send your blueprint?", sub: "Your personalised report goes here when it's ready. Nothing else.", placeholder: "you@example.com", type: "email" as const },
] as const;

function PersonalPage() {
  const nav = useNavigate();
  const { state, patch } = useWizard();
  const [i, setI] = useState(() => {
    const p = state.personal;
    if (!p.name) return 0;
    if (!p.age) return 1;
    if (!p.profession) return 2;
    if (!p.email) return 3;
    return 0;
  });
  const step = STEPS[i];
  const val = state.personal[step.key];

  const next = () => {
    if (!String(val).trim()) return;
    if (i < STEPS.length - 1) setI(i + 1);
    else nav({ to: "/risk" });
  };
  const back = () => (i > 0 ? setI(i - 1) : nav({ to: "/" }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-6 py-6">
      <div className="safe-top flex items-center justify-between">
        <button onClick={back} className="fs-tap fs-label text-[color:var(--paper)]/60">
          ← Back
        </button>
        <div className="flex gap-1.5">
          {STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-all ${
                idx <= i ? "w-6 bg-[color:var(--gold)]" : "w-3 bg-white/15"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-10">
        <div className="fs-label mb-4 text-[color:var(--gold-l)]">
          Step {String(i + 1).padStart(2, "0")} / {STEPS.length}
        </div>
        <h1 className="font-serif text-[34px] leading-[1.08] text-[color:var(--paper)]">
          {step.label}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--paper)]/65">{step.sub}</p>
        <div className="mt-8">
          <Field
            autoFocus
            type={step.type}
            placeholder={step.placeholder}
            value={val}
            onChange={(e) => patch({ personal: { ...state.personal, [step.key]: e.target.value } })}
            onKeyDown={(e) => e.key === "Enter" && next()}
          />
        </div>
      </div>

      <StickyCTA disabled={!String(val).trim()} onClick={next}>
        {i < STEPS.length - 1 ? "Continue →" : "To risk profile →"}
      </StickyCTA>
    </div>
  );
}
