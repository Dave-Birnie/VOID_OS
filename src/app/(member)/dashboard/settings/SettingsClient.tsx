"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { ProfileEditor, type ProfileInitial } from "@/components/ProfileEditor";
import { passwordPage } from "@/lib/sign-in-words";
import { TEXT_SIZE, THEMES, applyTheme, type TextSize, type ThemeId } from "@/lib/theme";
import { saveAccount, saveAppearance, saveTodayPrefs, type SettingsResult } from "./actions";

export interface SettingsInitial { email: string; nickname: string; theme: ThemeId; font_size: TextSize; verses: boolean; quotes: boolean }

const SIZES: { id: TextSize; name: string }[] = [{ id: "s", name: "Small" }, { id: "m", name: "Medium" }, { id: "l", name: "Large" }];

function Said({ result, busy }: { result: SettingsResult | null; busy: boolean }) {
  return <p aria-live="polite">{busy ? <span className="m-soft">Saving…</span> : result && <span className={result.ok ? "m-good" : "m-bad"}>{result.ok ? "Saved." : result.error}</span>}</p>;
}

export function SettingsClient({ initial, profile, userId }: { initial: SettingsInitial; profile: ProfileInitial; userId: string }) {
  const [theme, setTheme] = useState(initial.theme);
  const [size, setSize] = useState(initial.font_size);
  const [look, saveLook, savingLook] = useActionState(saveAppearance, null);
  const [home, saveHome, savingHome] = useActionState(saveTodayPrefs, null);
  const [account, saveName, savingName] = useActionState(saveAccount, null);

  // The look changes at once, and is kept with the account a moment later.
  const change = (next: { theme?: ThemeId; size?: TextSize }) => {
    if (next.theme) { setTheme(next.theme); applyTheme(next.theme); }
    if (next.size) setSize(next.size);
    const form = new FormData();
    form.set("theme", next.theme ?? theme);
    form.set("font_size", next.size ?? size);
    startTransition(() => saveLook(form));
  };
  const send = (save: (form: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
    if (e.type === "submit") e.preventDefault(); // Not for a switch: that would switch it back.
    const form = new FormData(e.currentTarget);
    startTransition(() => save(form));
  };

  return (
    <div className="m-narrow grid gap-4">
      <style>{`:root{font-size:${TEXT_SIZE[size]}}`}</style>
      <h1>Settings</h1>

      <section id="profile" className="m-box">
        <header><h2>Your profile</h2></header>
        <ProfileEditor initial={profile} userId={userId} />
      </section>

      <section id="look" className="m-box">
        <header><h2>Look</h2><Said result={look} busy={savingLook} /></header>
        <p className="m-label" id="theme">Theme</p>
        <div className="m-themes" role="group" aria-labelledby="theme">
          {THEMES.map((t) => (
            <button key={t.id} type="button" className="m-theme" aria-pressed={theme === t.id} onClick={() => change({ theme: t.id })}>
              <span>{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span><span><b>{t.name}</b><small>{t.blurb}</small></span>
            </button>
          ))}
        </div>
        <p className="m-label mt-5" id="size">Text size</p>
        <div className="m-chips" role="group" aria-labelledby="size">
          {SIZES.map((s) => <button key={s.id} type="button" className="m-chip" aria-pressed={size === s.id} onClick={() => change({ size: s.id })}>{s.name}</button>)}
        </div>
      </section>

      <section id="home" className="m-box">
        <header><h2>On Home</h2><Said result={home} busy={savingHome} /></header>
        <form onChange={send(saveHome)} onSubmit={send(saveHome)}>
          <label className="m-check"><input type="checkbox" name="verses" defaultChecked={initial.verses} /><span>A Bible verse every day</span></label>
          <label className="m-check"><input type="checkbox" name="quotes" defaultChecked={initial.quotes} /><span>A quote every day</span></label>
        </form>
        <p className="m-soft m-small mt-2">To move or hide the boxes, press “Edit layout” on <Link href="/dashboard" className="m-link">Home</Link>.</p>
      </section>

      <section id="account" className="m-box">
        <header><h2>Account</h2></header>
        <form action={saveName} onSubmit={send(saveName)} className="m-form">
          <p>You sign in with <b>{initial.email}</b>. Only you and Dave can see that.</p>
          <p className="-my-2"><a href={passwordPage(initial.email)} className="m-link inline-block py-2.5">Change your password</a></p>
          <label className="m-field"><span>What should we call you?</span><input name="nickname" defaultValue={initial.nickname} maxLength={40} placeholder="Your first name, or something shorter" className="m-input" /></label>
          <div className="m-row"><button type="submit" className="m-btn main" disabled={savingName}>Save</button><Said result={account} busy={savingName} /></div>
        </form>
      </section>

      <p className="text-center"><Link href="/privacy" className="m-link inline-block py-2">What we keep about you, and how to delete it</Link></p>
    </div>
  );
}
