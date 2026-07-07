import type { ReactNode } from "react";

export function StickyCTA({
  children,
  hint,
  disabled,
  onClick,
  variant = "gold",
}: {
  children: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  variant?: "gold" | "ghost";
}) {
  return (
    <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-3">
      <div className="pointer-events-auto flex w-full max-w-[520px] flex-col items-stretch gap-2 rounded-[28px] border border-white/10 bg-[color:var(--g1)]/92 p-3 shadow-[0_16px_40px_rgba(0,0,0,.45)] backdrop-blur-xl">
        {hint && (
          <div className="fs-label text-center text-[color:var(--paper)]/70">{hint}</div>
        )}
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={`fs-tap h-14 rounded-[20px] text-sm font-bold uppercase tracking-[0.14em] ${
            variant === "gold"
              ? "fs-btn-gold disabled:cursor-not-allowed disabled:opacity-40"
              : "border border-white/15 bg-transparent text-[color:var(--paper)] disabled:opacity-40"
          }`}
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {children}
        </button>
      </div>
    </div>
  );
}
