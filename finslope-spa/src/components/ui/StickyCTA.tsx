import type { ReactNode } from "react";

export function StickyCTA({
  children, hint, disabled, onClick,
}: {
  children: ReactNode; hint?: ReactNode; disabled?: boolean; onClick?: () => void;
}) {
  return (
    <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-3">
      <div className="pointer-events-auto flex w-full max-w-[520px] flex-col items-stretch gap-2 rounded-[28px] border border-white/10 bg-[color:var(--g1)]/92 p-3 backdrop-blur-xl" style={{ boxShadow: "0 16px 40px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.06) inset" }}>
        {hint && <div className="fs-label text-center text-[color:var(--paper)]/70">{hint}</div>}
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className="fs-tap relative h-14 overflow-hidden rounded-full text-sm font-bold uppercase tracking-[0.14em] text-[color:var(--paper)] disabled:cursor-not-allowed disabled:opacity-40"
          style={{
            fontFamily: "var(--font-heading)",
            background: "linear-gradient(145deg,#1e4a2a,#071A0E)",
            border: "1px solid rgba(255,255,255,0.15)",
            boxShadow: "0 6px 24px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.12) inset",
          }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full" style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
          <span className="relative">{children}</span>
        </button>
      </div>
    </div>
  );
}
