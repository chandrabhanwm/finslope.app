import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Wallet, Layers, LayoutGrid, PieChart, User } from "lucide-react";

const TABS = [
  { to: "/plan",       label: "Plan",      Icon: Wallet },
  { to: "/align",      label: "Align",     Icon: Layers },
  { to: "/categories", label: "Funds",     Icon: LayoutGrid },
  { to: "/dashboard",  label: "Dashboard", Icon: PieChart },
  { to: "/profile",    label: "Profile",   Icon: User },
] as const;

export function AppShell({
  children,
  title,
  subtitle,
  left,
  right,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col">
      {(title || subtitle || left || right) && (
        <header className="safe-top sticky top-0 z-30 flex items-center gap-3 bg-[color:var(--g0)]/95 px-4 pb-3 backdrop-blur-xl border-b border-white/[0.06]" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.4)" }}>
          {left && <div className="shrink-0">{left}</div>}
          <div className="min-w-0 flex-1">
            {subtitle && <div className="fs-label truncate text-[color:var(--paper)]/50">{subtitle}</div>}
            {title && (
              <h1 className="font-serif text-xl leading-tight text-[color:var(--paper)]">{title}</h1>
            )}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </header>
      )}
      <main className="fs-enter pb-tabs relative flex-1 px-4">{children}</main>
      <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
        <div className="pointer-events-auto mx-4 mb-3 grid w-full max-w-[520px] grid-cols-5 gap-1 rounded-[28px] border border-white/[0.12] bg-[color:var(--g1)]/90 p-2 backdrop-blur-xl" style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.1) inset" }}>
          {TABS.map(({ to, label, Icon }) => {
            const active = pathname === to || pathname.startsWith(to + "/");
            return (
              <Link
                key={to}
                to={to}
                className={`fs-tap flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-semibold tracking-wider uppercase ${
                  active ? "bg-[color:var(--g0)] text-[color:var(--gold-l)]" : "text-[color:var(--paper)]/55"
                }`}
              >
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
