"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User, ShieldCheck } from "lucide-react";
import { Field, MainButton, NotConnected, Said, SignInFrame } from "@/components/SignInFrame";
import { claimReferral } from "@/lib/claim-referral";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { pageAfterSignIn } from "@/lib/after-sign-in";
import { fromEmail, inPlainWords, needsConfirming, passwordPage, withoutEmailParts } from "@/lib/sign-in-words";

type Mode = "signin" | "signup";
/** An address that still has to be confirmed. `made`: the account was made just now. */
interface Unconfirmed { email: string; made: boolean }
// The link in the email comes back to this page.
const comeBack = () => ({ emailRedirectTo: window.location.origin + "/login" });

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = pageAfterSignIn(searchParams.get("next"));

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState<Unconfirmed | null>(null);
  const [sending, setSending] = useState(false);

  const configured = isSupabaseConfigured();

  // Somebody pressed the link in the email. It works once, and only the browser that asked for it is signed in right away.
  useEffect(() => {
    const said = configured ? fromEmail(window.location.href) : null;
    if (!said) return;
    let here = true;
    const cleanUp = () => window.history.replaceState(null, "", withoutEmailParts(window.location.href));
    if (said === "too late") {
      setError("That link is too old, or it was used before. Try signing in. If your email address still needs confirming, you can get a new link then.");
      cleanUp();
      return;
    }
    setNotice("Your email address is confirmed. One moment…");
    createBrowserSupabase().auth.getSession().then(async ({ data }) => {
      if (!here) return;
      cleanUp();
      if (!data.session) return setNotice("Your email address is confirmed. Sign in to go on.");
      await claimReferral();
      router.push(next);
      router.refresh();
    });
    return () => { here = false; };
  }, [configured, next, router]);

  async function sendAgain() {
    if (!unconfirmed || sending) return;
    setSending(true);
    setError(null);
    setNotice(null);
    const { error } = await createBrowserSupabase().auth.resend({ type: "signup", email: unconfirmed.email, options: comeBack() });
    if (error) setError(inPlainWords(error));
    else setNotice("We've sent it again. Only the newest link works.");
    setSending(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured || loading) return;
    setLoading(true);
    setError(null);
    setNotice(null);
    setUnconfirmed(null);

    const supabase = createBrowserSupabase();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (needsConfirming(error)) setUnconfirmed({ email, made: false });
        else setError(inPlainWords(error));
        setLoading(false);
        return;
      }
      await claimReferral();
      router.push(next);
      router.refresh();
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name || email.split("@")[0] }, ...comeBack() },
      });
      if (error) {
        setError(inPlainWords(error));
        setLoading(false);
        return;
      }
      if (data.session) {
        await claimReferral();
        router.push(next);
        router.refresh();
      } else {
        setUnconfirmed({ email, made: true });
        setMode("signin");
        setLoading(false);
      }
    }
  }

  return (
    <SignInFrame
      below={
        <p className="mt-6 text-center text-sm leading-relaxed text-zinc-300">
          Just want to know when the Kickstarter opens?{" "}
          <Link href="/kickstarter#waitlist" className="whitespace-nowrap font-bold text-purple-300 underline underline-offset-2 hover:text-white">Join the waitlist</Link>. You don&apos;t need an account for it.
        </p>
      }
    >
      <h1 className="sr-only">{mode === "signin" ? "Sign in to VOID OS" : "Create an account"}</h1>
      {/* Mode tabs */}
      <div className="flex bg-black/50 p-1 rounded-xl border border-zinc-800 mb-6 font-mono text-xs" role="tablist" aria-label="Auth mode">
        {(
          [
            { id: "signin", label: "Sign In" },
            { id: "signup", label: "Create Account" },
          ] as const
        ).map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => {
              setMode(id);
              setError(null);
              setNotice(null);
            }}
            className={`w-1/2 py-2 rounded-lg transition-all font-bold ${
              mode === id
                ? "bg-void-purple text-snow glow-purple"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!configured && <NotConnected />}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === "signup" && (
          <Field id="name" label="Full Name" icon={User} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        )}
        <Field id="email" label="Email Address" icon={Mail} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field
          id="password" label="Password" icon={Lock} type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"}
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
        {/* An ordinary link: that page is a fresh load. */}
        {mode === "signin" && configured && (
          <p className="!-mb-3 !mt-0 text-right">
            <a href={passwordPage(email)} className="inline-flex min-h-11 items-center text-sm font-bold text-purple-300 underline underline-offset-2 hover:text-white">Forgot your password?</a>
          </p>
        )}

        {unconfirmed && mode === "signin" && (
          <div role="status" className="rounded-xl border border-purple-500/35 bg-purple-500/10 p-4 text-sm leading-relaxed text-zinc-200">
            <p className="font-bold text-white">{unconfirmed.made ? "One more step: confirm your email address" : "Your email address isn't confirmed yet"}</p>
            <p className="mt-1.5">Press the link in the email we sent to <strong className="break-words text-white">{unconfirmed.email}</strong>. It can take a few minutes, and it may be in your spam folder.</p>
            {unconfirmed.made && <p className="mt-1.5">Did you have an account already? Then no email comes. Just sign in.</p>}
            <button type="button" onClick={sendAgain} disabled={sending} className="-mb-2 min-h-11 font-bold text-purple-300 underline underline-offset-2 hover:text-white disabled:opacity-50">{sending ? "Sending…" : "Send it again"}</button>
          </div>
        )}
        <Said error={error} notice={notice} />

        <MainButton disabled={loading || !configured}>{loading ? "Working…" : mode === "signin" ? "Sign In" : "Create Account"}</MainButton>
        {mode === "signup" && (
          <p className="text-center text-xs leading-relaxed text-zinc-400">
            <Link href="/privacy" className="text-purple-300 underline hover:text-white">What we keep about your account</Link>
          </p>
        )}
      </form>

      <div className="mt-5 text-center">
        <span className="text-[10px] font-mono text-zinc-400 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-400" aria-hidden="true" />
          Protected by Supabase Auth &amp; Row Level Security
        </span>
      </div>
    </SignInFrame>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
