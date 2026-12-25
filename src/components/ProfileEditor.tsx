"use client";

import { startTransition, useActionState, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ImageUp } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { smallPicture } from "@/lib/small-picture";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { saveAvatar, saveProfile, type SettingsResult } from "@/app/(member)/dashboard/settings/actions";

export interface ProfileInitial {
  avatar_url: string | null; full_name: string; handle: string; tagline: string; bio: string; location: string;
  website_url: string; x_url: string; github_url: string; youtube_url: string; show_on_leaderboard: boolean;
}

const PICTURES = "void-avatars";
const LINKS = [
  { name: "website_url", label: "Website", example: "yoursite.com" }, { name: "x_url", label: "X", example: "x.com/you" },
  { name: "github_url", label: "GitHub", example: "github.com/you" }, { name: "youtube_url", label: "YouTube", example: "youtube.com/@you" },
] as const;

/** Sends the new picture and takes the one before it away. */
async function changePicture(file: File, userId: string, before: string | null): Promise<string> {
  const picture = await smallPicture(file).catch(() => { throw new Error("That picture can't be opened here. Try a JPG or a PNG."); });
  const store = createBrowserSupabase().storage.from(PICTURES), path = `${userId}/avatar-${Date.now()}.jpg`;
  const { error } = await store.upload(path, picture, { cacheControl: "3600", contentType: "image/jpeg" });
  if (error) throw new Error("The picture didn't arrive. Try again in a moment.");
  const address = store.getPublicUrl(path).data.publicUrl, saved = await saveAvatar(address);
  if (!saved.ok) throw new Error(saved.error);
  const old = before?.split(`/${PICTURES}/`)[1]?.split("?")[0];
  if (old?.startsWith(`${userId}/`)) await store.remove([decodeURIComponent(old)]).catch(() => {});
  return address;
}

export function ProfileEditor({ initial, userId }: { initial: ProfileInitial; userId: string }) {
  const [saved, save, saving] = useActionState(saveProfile, null);
  const [handle, setHandle] = useState(initial.handle);
  const [picture, setPicture] = useState(initial.avatar_url);
  const [sending, setSending] = useState(false);
  const [said, setSaid] = useState<SettingsResult | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    e.target.value = ""; // So the same one can be picked again after a failure.
    if (!chosen) return;
    setSending(true); setSaid(null);
    try {
      setPicture(await changePicture(chosen, userId, picture));
      setSaid({ ok: true });
    } catch (problem) {
      setSaid({ ok: false, error: problem instanceof Error ? problem.message : "The picture didn't arrive." });
    }
    setSending(false);
  };
  // Without this, React empties the fields after every try, and a handle that is taken would cost them all they wrote.
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = new FormData(e.currentTarget); startTransition(() => save(form)); };

  return (
    <>
      <div className="m-row mb-5">
        <Avatar name={initial.full_name} src={picture} handle={initial.handle} size={76} className="shrink-0" />
        <div className="min-w-0">
          <input ref={file} type="file" accept="image/*" onChange={pick} hidden aria-label="A new profile picture" />
          <button type="button" className="m-btn" onClick={() => file.current?.click()} disabled={sending}><ImageUp aria-hidden="true" />{sending ? "Sending…" : picture ? "Change picture" : "Add a picture"}</button>
          <p className="m-small mt-1" aria-live="polite">{said && <span className={said.ok ? "m-good" : "m-bad"}>{said.ok ? "Profile picture updated." : said.error}</span>}</p>
        </div>
      </div>

      <form action={save} onSubmit={submit} className="m-form">
        <div className="m-two">
          <label className="m-field"><span>Name</span><input name="full_name" defaultValue={initial.full_name} maxLength={80} autoComplete="name" className="m-input" /></label>
          <label className="m-field">
            <span>@handle</span>
            <input name="handle" value={handle} onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} maxLength={20} placeholder="yourname" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" className="m-input" />
            <small>3 to 20 letters, numbers or _. With a handle, everyone can see this profile. Leave it empty to keep it to yourself.</small>
          </label>
        </div>
        {initial.handle && <p className="m-small">Your public page: <Link href={`/u/${initial.handle}`} className="m-link">voidos.io/u/{initial.handle}</Link></p>}
        <label className="m-field"><span>One line about you</span><input name="tagline" defaultValue={initial.tagline} maxLength={80} placeholder="Runner, reader, building my own Life OS" className="m-input" /></label>
        <label className="m-field"><span>Bio</span><textarea name="bio" defaultValue={initial.bio} rows={3} maxLength={400} placeholder="Who you are and what you're working on." className="m-input" /></label>
        <div className="m-two">
          <label className="m-field"><span>City and country</span><input name="location" defaultValue={initial.location} maxLength={60} placeholder="Toronto, Canada" className="m-input" /></label>
          {LINKS.map((l) => <label key={l.name} className="m-field"><span>{l.label}</span><input name={l.name} defaultValue={initial[l.name]} maxLength={200} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder={l.example} className="m-input" /></label>)}
        </div>
        <label className="m-check"><input type="checkbox" name="show_on_leaderboard" defaultChecked={initial.show_on_leaderboard} /><span>Show me on the leaderboard</span></label>
        <div className="m-row">
          <button type="submit" className="m-btn main" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
          <p aria-live="polite">{saved && !saving && <span className={saved.ok ? "m-good" : "m-bad"}>{saved.ok ? "Profile saved." : saved.error}</span>}</p>
        </div>
      </form>
    </>
  );
}
