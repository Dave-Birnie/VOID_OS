"use client";

import { useActionState } from "react";
import { CircleCheckBig } from "lucide-react";
import { joinWaitlist } from "@/app/(member)/dashboard/widget-actions";
import { SendButton } from "@/components/member/SendButton";

/** One press puts someone's own address on the Kickstarter waitlist. */
export function JoinWaitlist({ email }: { email: string }) {
  const [result, join] = useActionState<{ ok: boolean } | null>(joinWaitlist, null);
  if (result?.ok) return <p role="status" className="m-join"><CircleCheckBig className="m-good" aria-hidden="true" /><span><b>You&apos;re on the list!</b> We&apos;ll email you when the Kickstarter opens.</span></p>;
  return (
    <form action={join} className="m-join">
      <p>The waitlist is separate from your account. Join it, and we&apos;ll email <b>{email}</b> when the campaign opens.</p>
      <SendButton className="m-btn main">Join the waitlist</SendButton>
      {result && <p role="alert" className="m-bad">That didn&apos;t work. Try again in a moment.</p>}
    </form>
  );
}
