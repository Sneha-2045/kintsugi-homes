import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth, type AccountType } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";

export const Route = createFileRoute("/signup")({ component: SignupPage });
const input =
  "mt-2 h-12 w-full rounded-xl border border-border bg-elevated px-4 text-foreground outline-none focus:ring-2 focus:ring-primary";

function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    accountType: "buyer" as AccountType,
    terms: false,
  });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const strength =
    form.password.length >= 12
      ? "Strong"
      : form.password.length >= 8
        ? "Good"
        : "Use 8+ characters";
  function update(key: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.terms) {
      setError("Accept the terms and privacy policy to continue.");
      return;
    }
    setBusy(true);
    try {
      setMessage(
        await signup({
          displayName: form.displayName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          accountType: form.accountType,
          termsAccepted: true,
        }),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create your account.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-[75vh] place-items-center bg-background px-4 py-16">
      <section className="w-full max-w-xl rounded-3xl border border-border bg-card p-7 shadow-elevated sm:p-9">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-success/15 text-success">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-primary-light">
          Become a member
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">Create your Rylestate account</h1>
        <form onSubmit={(event) => void submit(event)} className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold text-foreground sm:col-span-2">
            Full name
            <input
              className={input}
              value={form.displayName}
              onChange={(event) => update("displayName", event.target.value)}
              required
              minLength={2}
            />
          </label>
          <label className="text-sm font-semibold text-foreground">
            Email address
            <input
              className={input}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              required
            />
          </label>
          <label className="text-sm font-semibold text-foreground">
            Phone number
            <input
              className={input}
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              required
            />
          </label>
          <label className="text-sm font-semibold text-foreground sm:col-span-2">
            Account type
            <select
              className={input}
              value={form.accountType}
              onChange={(event) => update("accountType", event.target.value)}
            >
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="tenant">Tenant</option>
              <option value="landlord">Landlord</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-foreground">
            Password
            <span className="relative block">
              <input
                className={`${input} pr-12`}
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                required
                minLength={8}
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
            <span className="mt-1 block text-xs text-muted-foreground">
              Password strength: {strength}
            </span>
          </label>
          <label className="text-sm font-semibold text-foreground">
            Confirm password
            <input
              className={input}
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirm}
              onChange={(event) => update("confirm", event.target.value)}
              required
            />
          </label>
          <label className="flex gap-3 text-sm leading-5 text-muted-foreground sm:col-span-2">
            <input
              className="mt-1 h-4 w-4"
              type="checkbox"
              checked={form.terms}
              onChange={(event) => update("terms", event.target.checked)}
            />
            I agree to the Terms and Conditions and Privacy Policy.
          </label>
          {error ? (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive sm:col-span-2"
            >
              {error}
            </p>
          ) : null}
          {message ? (
            <div className="rounded-lg bg-success/10 p-3 text-sm text-success sm:col-span-2">
              <p>{message}</p>
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => void navigate({ to: "/login" })}
              >
                Go to sign in
              </Button>
            </div>
          ) : null}
          <Button className="w-full sm:col-span-2" size="lg" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary-light hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
