import Link from "next/link";

/** Under every member page. */
export function Foot() {
  return <footer className="m-foot"><Link href="/privacy">Privacy</Link><Link href="/kickstarter">Kickstarter</Link><Link href="/blog">Blog</Link></footer>;
}
