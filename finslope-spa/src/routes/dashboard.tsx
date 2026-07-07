import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/mobile/AppShell";
import { StickyCTA } from "@/components/ui/StickyCTA";
import { useWizard } from "@/state/WizardContext";
import { blended, calcFV, calcSIP, fmt, adjustSIPToSurplus, type AlignedGoal } from "@/lib/calc";
import { Doughnut } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";

Chart.register(ArcElement, Tooltip, Legend);

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const PRI_COLORS = {
  Top: "#C8960C",
  Medium: "#3D7A55",
  Low: "#7A8C7E",
  "": "#3A4A3E",
} as const;

function DashboardPage() {
  const { state } = useWizard();
  const nav = useNavigate();

  const eqRate = parseFloat(state.eqRate) || 12;
  const drRate = parseFloat(state.drRate) || 6;
  const surplus = parseFloat(state.surplus) || 0;
  const existing = parseFloat(state.existing) || 0;

  const rows = useMemo<AlignedGoal[]>(() => {
    const fvs = state.goals.map((g) =>
      g.cost !== "" && g.years !== "" && g.inflation !== "" ? calcFV(+g.cost, +g.years, +g.inflation) : 0,
    );
    const totalFV = fvs.reduce((a, b) => a + b, 0);
    return state.goals.map((g, i) => {
      const alloc = g.alloc || "";
      const fv = fvs[i];
      const years = +(g.years || 0);
      const ret = alloc ? blended(alloc, eqRate, drRate) : 0;
      const share = totalFV > 0 ? fv / totalFV : 0;
      const grown = years > 0 ? existing * share * Math.pow(1 + ret / 100, years) : existing * share;
      const remaining = Math.max(0, fv - grown);
      const sip = alloc ? calcSIP(remaining, years, ret) : 0;
      return {
        name: g.name || "Untitled",
        cost: +g.cost || 0,
        years,
        inflation: +(g.inflation || 0),
        fv,
        alloc,
        ret,
        sip,
        priority: (g.priority || "") as AlignedGoal["priority"],
      };
    });
  }, [state.goals, eqRate, drRate, existing]);

  const totalFV = rows.reduce((a, r) => a + r.fv, 0);
  const totalSIP = rows.reduce((a, r) => a + r.sip, 0);
  const { rows: adjusted, adjustedSIP, gap } = adjustSIPToSurplus(rows, surplus);

  if (state.goals.length === 0) {
    return (
      <AppShell subtitle="Portfolio" title="Your dashboard">
        <div className="fs-card mt-4 p-8 text-center">
          <p className="text-sm text-[color:var(--paper)]/65">
            You haven't added any goals yet.
          </p>
          <Link to="/plan" className="fs-btn-gold fs-tap mt-5 inline-flex h-11 items-center rounded-full px-5 text-xs uppercase tracking-widest">
            Add your first goal
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <>
      <AppShell subtitle={`Hi ${state.personal.name || "there"}`} title="Your blueprint">
        <HeroKPI totalSIP={totalSIP} adjustedSIP={adjustedSIP} surplus={surplus} gap={gap} />
        <DonutCard rows={adjusted} totalSIP={adjustedSIP} />
        <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniKPI k="Corpus" v={fmt(totalFV)} />
          <MiniKPI k="Goals" v={String(state.goals.length)} />
          <MiniKPI
            k="Risk"
            v={state.riskProfile?.tag.split(" ")[0] ?? "—"}
          />
        </div>

        <h3 className="mt-6 font-serif text-xl">By priority</h3>
        {(["Top", "Medium", "Low"] as const).map((pri) => {
          const g = adjusted.filter((r) => r.priority === pri);
          if (g.length === 0) return null;
          const sip = g.reduce((s, r) => s + r.sip, 0);
          return (
            <div key={pri} className="fs-card mt-3 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: PRI_COLORS[pri] }}
                  />
                  <span className="fs-label text-[color:var(--paper)]/80">
                    {pri} priority · {g.length}
                  </span>
                </div>
                <span className="fs-num text-lg text-[color:var(--gold-l)]">{fmt(sip)}/mo</span>
              </div>
              <div className="mt-3 divide-y divide-white/8">
                {g.map((r, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="text-sm font-medium text-[color:var(--paper)]">{r.name}</div>
                      <div className="text-[11px] text-[color:var(--paper)]/55">
                        {r.years} yrs · {fmt(r.fv)} · {r.alloc || "—"}
                      </div>
                    </div>
                    <div className="fs-num text-base text-[color:var(--paper)]">{fmt(r.sip)}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </AppShell>
      <StickyCTA onClick={() => nav({ to: "/blueprint" })}>Generate blueprint →</StickyCTA>
    </>
  );
}

function HeroKPI({
  totalSIP,
  adjustedSIP,
  surplus,
  gap,
}: {
  totalSIP: number;
  adjustedSIP: number;
  surplus: number;
  gap: number;
}) {
  const showAdjustment = surplus > 0 && totalSIP > surplus;
  return (
    <div className="fs-card-cream relative mt-3 overflow-hidden p-6">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[color:var(--g3)] via-[color:var(--gold)] to-[color:var(--gold-l)]" />
      <div className="fs-label text-[color:var(--muted-fs)]">
        {showAdjustment ? "Adjusted monthly SIP" : "Required monthly SIP"}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="fs-num text-5xl text-[color:var(--ink)]">
          {fmt(adjustedSIP)}
        </div>
        {showAdjustment && (
          <div className="text-xs text-[color:var(--muted-fs)] line-through">{fmt(totalSIP)}</div>
        )}
      </div>
      {surplus > 0 && (
        <div
          className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold"
          style={{
            background: gap >= 0 ? "rgba(30,107,58,.12)" : "rgba(192,57,43,.12)",
            color: gap >= 0 ? "var(--pos)" : "var(--warn)",
          }}
        >
          {gap >= 0
            ? `₹${Math.round(gap).toLocaleString("en-IN")} left of your ₹${Math.round(surplus).toLocaleString("en-IN")} surplus`
            : `₹${Math.round(Math.abs(gap)).toLocaleString("en-IN")} short — Low/Med goals scaled`}
        </div>
      )}
    </div>
  );
}

function MiniKPI({ k, v }: { k: string; v: string }) {
  return (
    <div className="fs-card p-3 text-center">
      <div className="fs-label text-[color:var(--paper)]/55">{k}</div>
      <div className="fs-num mt-1 text-lg text-[color:var(--paper)]">{v}</div>
    </div>
  );
}

function DonutCard({ rows, totalSIP }: { rows: AlignedGoal[]; totalSIP: number }) {
  const withSIP = rows.filter((r) => r.sip > 0);
  if (withSIP.length === 0) {
    return (
      <div className="fs-card mt-3 p-6 text-center text-sm text-[color:var(--paper)]/60">
        Pick allocations on the Align tab to see your split.
      </div>
    );
  }
  const data = {
    labels: withSIP.map((r) => r.name),
    datasets: [
      {
        data: withSIP.map((r) => r.sip),
        backgroundColor: withSIP.map((r) => PRI_COLORS[r.priority]),
        borderColor: "rgba(0,0,0,0)",
        borderWidth: 2,
      },
    ],
  };
  return (
    <div className="fs-card mt-3 p-5">
      <div className="fs-label mb-3 text-[color:var(--paper)]/60">Where your SIP goes</div>
      <div className="relative mx-auto h-52 w-52">
        <Doughnut
          data={data}
          options={{
            cutout: "72%",
            plugins: { legend: { display: false }, tooltip: { enabled: true } },
            maintainAspectRatio: false,
          }}
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="fs-label text-[color:var(--paper)]/55">/mo</div>
          <div className="fs-num text-xl text-[color:var(--gold-l)]">{fmt(totalSIP)}</div>
        </div>
      </div>
      <div className="mt-4 space-y-1.5">
        {withSIP.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: PRI_COLORS[r.priority] }}
              />
              <span className="truncate text-[color:var(--paper)]/80">{r.name}</span>
            </div>
            <span className="fs-num text-[color:var(--paper)]">{fmt(r.sip)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
