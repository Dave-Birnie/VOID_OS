import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-zinc-800/80 py-8 px-4 md:px-6 text-xs text-zinc-400 bg-black/40">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div><span className="font-mono text-white font-bold">VOID OS</span><p className="mt-1">Upgrade your life. Remove the void.</p></div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link className="hover:text-white" href="/">Overview</Link>
          <Link className="hover:text-white" href="/apps">Apps</Link>
          <Link className="hover:text-white" href="/kickstarter">Kickstarter</Link>
          <Link className="hover:text-white" href="/beta">Beta testing</Link>
          <Link className="hover:text-white" href="/blog">Blog</Link>
          <Link className="hover:text-white" href="/privacy">Privacy</Link>
        </nav>
        <span>© {new Date().getFullYear()} VOID OS · 3amCEO</span>
      </div>
    </footer>
  );
}

