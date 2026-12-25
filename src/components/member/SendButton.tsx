"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** The button of a form that also works without JavaScript. With it, the button shows that it was pressed. */
export function SendButton({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} aria-label={label} aria-busy={pending} disabled={pending}>{children}</button>;
}
