import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { RiskBand } from "@/lib/risk";
import { scoreRisk } from "@/lib/risk";
import { supabase } from "@/lib/supabase";
import { loadFromCloud, saveToCloud } from "@/lib/plan-storage";

export interface Goal {
  id: string;
  name: string;
  cost: number | "";
  years: number | "";
  inflation: number | "";
  priority: "Top" | "Medium" | "Low" | "";
  notes?: string;
  alloc?: string;
  funds?: string[];
}

export interface RiskProfile {
  score: number;
  tag: RiskBand["tag"];
}

export interface Personal {
  name: string;
  age: string;
  profession: string;
  email: string;
  mobile: string;
}

export interface AppState {
  personal: Personal;
  riskAnswers: Record<number, number>;
  riskProfile: RiskProfile | null;
  goals: Goal[];
  surplus: string;
  existing: string;
  eqRate: string;
  drRate: string;
}

const DEFAULT_STATE: AppState = {
  personal: { name: "", age: "", profession: "", email: "", mobile: "" },
  riskAnswers: {},
  riskProfile: null,
  goals: [],
  surplus: "",
  existing: "",
  eqRate: "12",
  drRate: "6",
};

interface Ctx {
  state: AppState;
  setState: (updater: (s: AppState) => AppState) => void;
  patch: (partial: Partial<AppState>) => void;
  userId: string | null;
  userEmail: string | null;
  ready: boolean;
  signOut: () => Promise<void>;
}

const WizardCtx = createContext<Ctx | null>(null);

export function WizardProvider({ children }: { children: ReactNode }) {
  const [state, _setState] = useState<AppState>(DEFAULT_STATE);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Auth session bootstrap + subscription
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      const u = data.session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserEmail(u?.email ?? null);
      if (u) {
        try {
          const loaded = await loadFromCloud(u.id);
          if (loaded && !cancelled) _setState({ ...DEFAULT_STATE, ...loaded });
        } catch {}
      }
      setReady(true);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserEmail(u?.email ?? null);
      if (!u) _setState(DEFAULT_STATE);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Debounced save to Supabase
  useEffect(() => {
    if (!userId || !ready) return;
    const t = setTimeout(() => {
      saveToCloud(userId, state).catch(() => {});
    }, 1200);
    return () => clearTimeout(t);
  }, [state, userId, ready]);

  // Auto-derive risk profile if all 6 answered
  useEffect(() => {
    const scored = scoreRisk(state.riskAnswers);
    const newProfile = scored ? { score: scored.score, tag: scored.band.tag } : null;
    const same =
      newProfile?.tag === state.riskProfile?.tag &&
      newProfile?.score === state.riskProfile?.score;
    if (!same) {
      _setState((s) => ({ ...s, riskProfile: newProfile }));
    }
  }, [state.riskAnswers, state.riskProfile]);

  const value = useMemo<Ctx>(
    () => ({
      state,
      setState: (updater) => _setState((s) => updater(s)),
      patch: (partial) => _setState((s) => ({ ...s, ...partial })),
      userId,
      userEmail,
      ready,
      signOut: async () => {
        await supabase.auth.signOut();
        _setState(DEFAULT_STATE);
      },
    }),
    [state, userId, userEmail, ready],
  );

  return <WizardCtx.Provider value={value}>{children}</WizardCtx.Provider>;
}

export function useWizard() {
  const ctx = useContext(WizardCtx);
  if (!ctx) throw new Error("useWizard must be used within WizardProvider");
  return ctx;
}
