import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,follow" }] }),
  component: LoginPage,
});
const input =
  "mt-2 h-12 w-full rounded-xl border border-border bg-elevated px-4 text-foreground outline-none focus:ring-2 focus:ring-primary";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      await navigate({ to: "/dashboard" });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-[75vh] place-items-center bg-background px-4 py-16">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-elevated sm:p-9">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary-light">
          <LockKeyhole className="h-5 w-5" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-primary-light">
          Welcome back
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">Sign in to Rylestate</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Access your saved homes, bookings, and member tools.
        </p>
        <form onSubmit={(event) => void submit(event)} className="mt-7 space-y-5">
          <label className="block text-sm font-semibold text-foreground">
            Email address
            <input
              className={input}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-semibold text-foreground">
            Password
            <span className="relative block">
              <input
                className={`${input} pr-12`}
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute bottom-3 right-3 text-muted-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </span>
          </label>
          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button className="w-full" size="lg" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <div className="mt-6 flex items-center justify-between text-sm">
          <Link to="/signup" className="font-semibold text-primary-light hover:underline">
            Create an account
          </Link>
          <span className="text-muted-foreground">Forgot password? Contact support</span>
        </div>
      </section>
    </main>
  );
}
