import { Outlet, Link, createRootRoute, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { WizardProvider } from "@/state/WizardContext";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 text-center">
      <div>
        <div className="fs-label mb-3 text-[color:var(--gold-l)]">404</div>
        <h1 className="font-serif text-3xl text-[color:var(--paper)]">Page not found</h1>
        <p className="mt-2 text-sm text-[color:var(--paper)]/60">
          Let's get you back to your blueprint.
        </p>
        <Link to="/" className="fs-btn-gold mt-6 inline-flex h-12 items-center rounded-full px-6 text-xs uppercase tracking-widest">
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 text-center">
      <div>
        <h1 className="font-serif text-2xl text-[color:var(--paper)]">Something didn't load</h1>
        <p className="mt-2 text-sm text-[color:var(--paper)]/60">Try again — or head home.</p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="fs-btn-gold h-11 rounded-full px-5 text-xs uppercase tracking-widest"
          >
            Try again
          </button>
          <a href="/" className="h-11 rounded-full border border-white/15 px-5 text-xs uppercase tracking-widest leading-[44px] text-[color:var(--paper)]">
            Home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  return (
    <WizardProvider>
      <Outlet />
    </WizardProvider>
  );
}
