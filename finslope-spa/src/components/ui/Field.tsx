import type { InputHTMLAttributes } from "react";

export function Field({
  label,
  hint,
  prefix,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  prefix?: string;
}) {
  return (
    <label className="block">
      {label && <div className="fs-label mb-2">{label}</div>}
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[color:var(--paper)]/60">
            {prefix}
          </span>
        )}
        <input
          {...rest}
          className={`fs-input h-14 w-full ${prefix ? "pl-9" : ""} ${className ?? ""}`}
        />
      </div>
      {hint && (
        <div className="mt-2 text-xs text-[color:var(--paper)]/50">{hint}</div>
      )}
    </label>
  );
}
