import { Suspense, type ReactNode } from "react";
import { menuNumbers } from "@/lib/admin-menu";
import { MenuNumbers } from "./Shell";

async function Fresh() {
  return <MenuNumbers numbers={await menuNumbers()} />;
}

/** An admin page, inside the frame that src/app/admin/layout.tsx puts around it: its title, and a sentence or two on what it is for. */
export function AdminPage({ title, about, children }: { title: string; about?: ReactNode; children: ReactNode }) {
  return (
    <>
      <h1 className="text-2xl font-black text-white md:text-3xl">{title}</h1>
      {about && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">{about}</p>}
      {children}
      <Suspense fallback={null}><Fresh /></Suspense>
    </>
  );
}
