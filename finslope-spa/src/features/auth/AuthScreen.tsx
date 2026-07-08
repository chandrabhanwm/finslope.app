import { useState } from "react";
import { supabase } from "@/lib/supabase";

type Mode = "login" | "signup" | "reset" | "verify";

const GLOSS_BTN = {
  background: "linear-gradient(145deg,#1e4a2a,#071A0E)",
  border: "1px solid rgba(255,255,255,0.15)",
  boxShadow: "0 6px 20px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.12) inset, 0 -1px 0 rgba(0,0,0,0.3) inset",
} as const;

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleLogin() {
    if (!email || !password) return setMsg({ kind: "error", text: "Enter email and password." });
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMsg({ kind: "error", text: error.message });
  }

  async function handleSignup() {
    if (!email || !password) return setMsg({ kind: "error", text: "Enter email and password." });
    if (password.length < 6) return setMsg({ kind: "error", text: "Password must be at least 6 characters." });
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) return setMsg({ kind: "error", text: error.message });
    if (data.user && !data.session) setMode("verify");
  }

  async function handleReset() {
    if (!email) return setMsg({ kind: "error", text: "Enter your email." });
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    setBusy(false);
    if (error) return setMsg({ kind: "error", text: error.message });
    setMsg({ kind: "info", text: "Check your inbox for a reset link." });
  }

  async function handleGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setMsg({ kind: "error", text: error.message });
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-6 pb-10">

      {/* Logo */}
      <div className="safe-top pt-8 mb-8">
        <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", fontWeight: 900, fontSize: 22, letterSpacing: "-0.04em", textTransform: "uppercase" as const }}>
          <span style={{ color: "#F6F3EE" }}>FIN</span><span style={{ color: "#3D7A55" }}>SLOPE.COM</span>
        </div>
        <div className="fs-label mt-1 text-[color:var(--paper)]/40">PAS Framework™</div>
      </div>

      {/* Hero */}
      <div className="mb-8">
        <h1 className="font-serif text-[36px] leading-[1.1] text-[color:var(--paper)]">
          Your money,<br />
          <em style={{ color: "var(--gold-l)", fontStyle: "italic" }}>on purpose.</em>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--paper)]/50">
          Log in to your PAS™ Framework Dashboard.
        </p>
      </div>

      {mode === "verify" ? (
        <div className="relative overflow-hidden rounded-2xl p-6 text-center" style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 8px 32px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.08) inset" }}>
          <div className="fs-label mb-2 text-[color:var(--gold-l)]">Almost there</div>
          <h2 className="font-serif text-2xl">Verify your email</h2>
          <p className="mt-2 text-sm text-[color:var(--paper)]/60">
            We sent a link to <span className="text-[color:var(--paper)]">{email}</span>. Click it to activate your account.
          </p>
          <button onClick={() => setMode("login")} className="fs-tap mt-4 text-xs uppercase tracking-widest text-[color:var(--gold-l)]">
            Back to sign in
          </button>
        </div>
      ) : (
        <div className="space-y-4">

          {/* Google — glossy pill */}
          <button onClick={handleGoogle}
            className="fs-tap relative flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full text-sm font-semibold text-[color:var(--paper)] transition-all"
            style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.1),rgba(255,255,255,0.04))", border: "1px solid rgba(255,255,255,0.18)", boxShadow: "0 6px 20px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.12) inset" }}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full" style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-[color:var(--paper)]/35">
            <span className="flex-1 border-t border-white/10" />
            <span>or</span>
            <span className="flex-1 border-t border-white/10" />
          </div>

          {/* Email */}
          <div>
            <div className="fs-label mb-2 text-[color:var(--paper)]/50">Email Address</div>
            <div style={{ borderBottom: "1.5px solid rgba(246,243,238,0.2)", paddingBottom: 8 }}>
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-transparent text-base text-[color:var(--paper)] outline-none placeholder:text-[color:var(--paper)]/25" />
            </div>
          </div>

          {/* Password */}
          {mode !== "reset" && (
            <div>
              <div className="fs-label mb-2 text-[color:var(--paper)]/50">Password</div>
              <div style={{ borderBottom: "1.5px solid rgba(246,243,238,0.2)", paddingBottom: 8 }}>
                <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-transparent text-base text-[color:var(--paper)] outline-none placeholder:text-[color:var(--paper)]/25" />
              </div>
            </div>
          )}

          {msg && (
            <div className={`rounded-xl border px-4 py-3 text-xs ${msg.kind === "error" ? "border-[color:var(--warn)]/40 bg-[color:var(--warn)]/10 text-[color:var(--warn)]" : "border-[color:var(--pos)]/40 bg-[color:var(--pos)]/10 text-[color:var(--pos)]"}`}>
              {msg.text}
            </div>
          )}

          {/* Primary CTA — 3D glossy pill */}
          <button disabled={busy}
            onClick={mode === "login" ? handleLogin : mode === "signup" ? handleSignup : handleReset}
            className="fs-tap relative h-14 w-full overflow-hidden rounded-full text-sm font-bold uppercase tracking-widest text-[color:var(--paper)] disabled:opacity-50"
            style={GLOSS_BTN}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full" style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.1),transparent)" }} />
            <span className="relative">
              {busy ? "Please wait…" : mode === "login" ? "Sign In Securely" : mode === "signup" ? "Create Account" : "Send Reset Link"}
            </span>
          </button>

          {/* Mode links */}
          <div className="flex items-center justify-between pt-1 text-xs">
            {mode === "login" ? (
              <>
                <button onClick={() => setMode("reset")} className="text-[color:var(--paper)]/50">Forgot your password?</button>
                <button onClick={() => setMode("signup")} className="text-[color:var(--gold-l)]">Sign Up Now →</button>
              </>
            ) : (
              <button onClick={() => setMode("login")} className="text-[color:var(--gold-l)]">← Back to sign in</button>
            )}
          </div>
        </div>
      )}

      {/* Bottom note */}
      <div className="safe-bottom mt-auto pt-10 text-center text-[9px] leading-relaxed text-[color:var(--paper)]/25">
        AMFI Registered MFD · ARN-119167 · Not a SEBI Investment Adviser · Finslope.com
      </div>

    </div>
  );
}
