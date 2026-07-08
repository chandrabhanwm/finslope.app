import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Field } from "@/components/ui/Field";

type Mode = "login" | "signup" | "reset" | "verify";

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
    if (password.length < 6)
      return setMsg({ kind: "error", text: "Password must be at least 6 characters." });
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) return setMsg({ kind: "error", text: error.message });
    if (data.user && !data.session) setMode("verify");
  }

  async function handleReset() {
    if (!email) return setMsg({ kind: "error", text: "Enter your email." });
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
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
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col justify-between px-6 py-10">
      <div className="safe-top">
        <div className="fs-label text-[color:var(--gold-l)]">FINSLOPE</div>
        <h1 className="mt-4 font-serif text-4xl leading-[1.05] text-[color:var(--paper)]">
          Your money, <em className="text-[color:var(--gold-l)]">on purpose.</em>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--paper)]/65">
          A goal-based blueprint you own. Sign in to pick up where you left off, or start fresh.
        </p>
      </div>

      <div className="mt-10 space-y-4">
        {mode === "verify" ? (
          <div className="fs-card p-6 text-center">
            <div className="fs-label mb-2 text-[color:var(--gold-l)]">Almost there</div>
            <h2 className="font-serif text-2xl">Verify your email</h2>
            <p className="mt-2 text-sm text-[color:var(--paper)]/65">
              We sent a link to <span className="text-[color:var(--paper)]">{email}</span>.
              Click it to activate your account.
            </p>
            <button
              onClick={() => setMode("login")}
              className="fs-tap mt-4 text-xs uppercase tracking-widest text-[color:var(--gold-l)]"
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <>
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {mode !== "reset" && (
              <Field
                label="Password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            )}
            {msg && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs ${
                  msg.kind === "error"
                    ? "border-[color:var(--warn)]/40 bg-[color:var(--warn)]/10 text-[color:var(--warn)]"
                    : "border-[color:var(--pos)]/40 bg-[color:var(--pos)]/10 text-[color:var(--pos)]"
                }`}
              >
                {msg.text}
              </div>
            )}
            <button
              disabled={busy}
              onClick={mode === "login" ? handleLogin : mode === "signup" ? handleSignup : handleReset}
              className="fs-btn-gold fs-tap h-14 w-full rounded-[20px] text-xs uppercase tracking-[0.16em] disabled:opacity-50"
            >
              {busy
                ? "Please wait…"
                : mode === "login"
                  ? "Sign In Securely"
                  : mode === "signup"
                    ? "Create Account"
                    : "Send Reset Link"}
            </button>

            <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-[color:var(--paper)]/40">
              <span className="hairline flex-1" />
              <span>or</span>
              <span className="hairline flex-1" />
            </div>

            <button
              onClick={handleGoogle}
              className="fs-tap flex h-14 w-full items-center justify-center gap-2 rounded-[20px] border border-white/15 bg-white/5 text-sm font-semibold text-[color:var(--paper)]"
            >
              <span className="text-lg">🔒</span> Continue with Google
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              {mode === "login" ? (
                <>
                  <button onClick={() => setMode("reset")} className="text-[color:var(--paper)]/60">
                    Forgot password?
                  </button>
                  <button onClick={() => setMode("signup")} className="text-[color:var(--gold-l)]">
                    Create an account →
                  </button>
                </>
              ) : (
                <button onClick={() => setMode("login")} className="text-[color:var(--gold-l)]">
                  ← Back to sign in
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <p className="safe-bottom mt-10 text-center text-[10px] uppercase tracking-widest text-[color:var(--paper)]/40">
        Your data stays yours · Encrypted at rest
      </p>
    </div>
  );
}
