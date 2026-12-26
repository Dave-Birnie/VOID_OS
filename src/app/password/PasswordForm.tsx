"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Field, MainButton, NotConnected, Said, SignInFrame, mainButton } from "@/components/SignInFrame";
import { inPlainWords, toPasswordPage, withoutEmailParts } from "@/lib/sign-in-words";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { openPass, saveNewPassword, sendPasswordLink } from "@/lib/supabase/password";

type Step =
  | { at: "wait" }
  | { at: "ask"; late?: boolean }
  | { at: "sent" }
  | { at: "choose" }
  | { at: "saved"; signedIn: boolean }
  | { at: "stuck"; why: string };

// The pass from the link leaves the address right away. It stays with this page in the tab, because a phone may load the
// page again when somebody looks something up in another app, and is gone once the new password is saved.
const keptPass = (): string | null => window.history.state?.void_pass ?? null;
const keepPass = (void_pass: string | null) => window.history.replaceState({ ...window.history.state, void_pass }, "", withoutEmailParts(window.location.href));

const quiet = "inline-flex min-h-11 items-center text-sm font-bold text-purple-300 underline underline-offset-2 hover:text-white disabled:opacity-50";
const lead = "mt-2 text-sm leading-relaxed text-zinc-300";

export function PasswordForm() {
  const configured = isSupabaseConfigured();
  const [step, setStep] = useState<Step>({ at: "wait" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const go = useCallback((to: Step) => {
    setError(null);
    setNotice(null);
    setBusy(false);
    setStep(to);
  }, []);
  const tooLate = useCallback(() => {
    keepPass(null);
    setPassword("");
    go({ at: "ask", late: true });
  }, [go]);

  const open = useCallback(async (pass: string) => {
    const said = await openPass(pass);
    if (keptPass() !== pass) return; // Another link was opened in the meantime.
    if (said === "too late") return tooLate();
    if (!("email" in said)) return go({ at: "stuck", why: inPlainWords(said) });
    setEmail(said.email);
    go({ at: "choose" });
  }, [go, tooLate]);

  useEffect(() => {
    const arrive = () => {
      const { pass, late, email } = toPasswordPage(window.location.href);
      if (pass || late || email) keepPass(pass);
      const kept = keptPass();
      if (late) return tooLate();
      if (email) setEmail(email);
      if (!kept || !configured) return go({ at: "ask" });
      go({ at: "wait" });
      open(kept);
    };
    arrive();
    // The same page is open already, and somebody pastes the link over its address.
    const again = () => { if (window.location.hash) arrive(); };
    window.addEventListener("hashchange", again);
    return () => window.removeEventListener("hashchange", again);
  }, [configured, go, open, tooLate]);

  // A new step starts at its heading, also for people who listen to the page.
  const heading = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => {
    if (step.at === "wait") return;
    if (!first.current || step.at !== "ask" || step.late) heading.current?.focus();
    first.current = false;
  }, [step]);

  async function send(again: boolean) {
    if (!configured || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const failed = await sendPasswordLink(email.trim());
    if (failed) setError(inPlainWords(failed));
    else if (again) setNotice("We've sent it again.");
    else return go({ at: "sent" });
    setBusy(false);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const said = await saveNewPassword(email, password);
    if (said === "too late") return tooLate();
    if ("signedIn" in said) {
      keepPass(null);
      setPassword("");
      return go({ at: "saved", signedIn: said.signedIn });
    }
    setError(inPlainWords(said));
    setBusy(false);
  }

  const title = (words: string) => <h1 ref={heading} tabIndex={-1} className="text-xl font-black leading-tight text-white focus:outline-none">{words}</h1>;
  const back = <p className="mt-3 text-center"><a href="/login" className={quiet}>Back to sign in</a></p>;
  const onward = (href: string, words: string) => <a href={href} className={mainButton + " !mt-6"}>{words}<ArrowRight className="w-4 h-4" aria-hidden="true" /></a>;

  const steps: Record<Step["at"], () => ReactNode> = {
    wait: () => <p role="status" className="py-6 text-center text-sm text-zinc-300">One moment…</p>,

    ask: () => (
      <>
        {!configured && <NotConnected />}
        {title("Reset your password")}
        {step.at === "ask" && step.late && <p className="mt-4 rounded-xl border border-purple-500/35 bg-purple-500/10 p-4 text-sm leading-relaxed text-zinc-200">That link is too old, or it was used before. You can get a new one here.</p>}
        <p className={lead}>Type the email address of your account. We&apos;ll send you a link to choose a new password.</p>
        <form onSubmit={(e) => { e.preventDefault(); send(false); }} className="mt-5 space-y-3.5">
          <Field id="email" label="Email Address" icon={Mail} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Said error={error} notice={notice} />
          <MainButton disabled={busy || !configured}>{busy ? "Sending…" : "Send me the link"}</MainButton>
        </form>
        {back}
      </>
    ),

    sent: () => (
      <>
        {title("Check your email")}
        <p className={lead}>If there&apos;s an account for <strong className="break-words text-white">{email.trim()}</strong>, a link to choose a new password is on its way. It can take a few minutes, and it may be in your spam folder.</p>
        <p className={lead}>The link works once, on any phone or computer. Only the newest one works.</p>
        <div className="mt-3 space-y-1">
          <Said error={error} notice={notice} />
          <p className="flex flex-wrap gap-x-6">
            <button type="button" onClick={() => send(true)} disabled={busy} className={quiet}>{busy ? "Sending…" : "Send it again"}</button>
            <button type="button" onClick={() => go({ at: "ask" })} className={quiet}>Use another address</button>
          </p>
        </div>
      </>
    ),

    choose: () => (
      <>
        {title("Choose a new password")}
        <p className={lead}>For your account <strong className="break-words text-white">{email}</strong>.</p>
        <form onSubmit={save} className="mt-5 space-y-3.5">
          <div>
            {/* Tells a password manager which account this is for. */}
            <input type="email" name="username" autoComplete="username" value={email} readOnly tabIndex={-1} aria-hidden="true" className="sr-only" />
            <Field
              id="password" label="New Password" icon={Lock} type={shown ? "text" : "password"} required minLength={8} autoComplete="new-password" autoCapitalize="none" spellCheck={false}
              aria-describedby="long-enough" value={password} onChange={(e) => setPassword(e.target.value)}
              beside={<button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide the password" : "Show the password"} className="min-h-11 min-w-11 px-2 text-xs font-bold text-purple-300 hover:text-white">{shown ? "Hide" : "Show"}</button>}
            />
            <p id="long-enough" className="mt-1.5 text-xs text-zinc-400">At least 8 characters.</p>
          </div>
          <Said error={error} notice={notice} />
          <MainButton disabled={busy}>{busy ? "Saving…" : "Save my new password"}</MainButton>
        </form>
      </>
    ),

    saved: () => (
      <>
        {title("Your new password is saved")}
        <p className={lead}>{step.at === "saved" && step.signedIn ? "You're signed in here. On your other phones and computers, sign in again with the new password." : "Now sign in with it."}</p>
        {step.at === "saved" && step.signedIn ? onward("/dashboard", "Go to my dashboard") : onward("/login", "Sign in")}
      </>
    ),

    stuck: () => (
      <>
        {title("That didn't work")}
        <p className={lead}>{step.at === "stuck" && step.why}</p>
        <div className="mt-4">
          <MainButton type="button" onClick={() => { const pass = keptPass(); if (!pass) return go({ at: "ask" }); go({ at: "wait" }); open(pass); }}>Try again</MainButton>
        </div>
      </>
    ),
  };

  return <SignInFrame>{steps[step.at]()}</SignInFrame>;
}
