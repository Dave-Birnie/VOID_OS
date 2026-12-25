import type { Pillar } from "@/lib/marketingCatalog";

/** The apps' own icons, as they are in the product's menu. */
const ICONS: Record<string, string> = {
  dashboard: '<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>',
  "brain-dump": '<path d="M4 13.500 6.500 5h11l2.500 8.500V19H4z"/><path d="M4 13.500h4.500l1 2.500h5l1-2.500H20M9 9h6"/>',
  gideon: '<rect x="4" y="8" width="16" height="11.500" rx="4"/><path d="M12 8V5M9 13v.010M15 13v.010M10 16q2 1.300 4 0"/><circle cx="12" cy="3.700" r="1.300"/>',
  "daily-ops": '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.500 6l1.200 1.200L7 5M3.500 12l1.200 1.200L7 11M3.500 18l1.200 1.200L7 17"/>',
  "field-base": '<path d="M12 21v-9M12 15l-4-3M12 13l4-3"/><path d="M12 3a5 5 0 0 1 4.600 3A4.500 4.500 0 0 1 16 15H8a4.500 4.500 0 0 1-.600-9A5 5 0 0 1 12 3z"/>',
  "battle-board": '<path d="M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>',
  "exercise-db": '<path d="M6.500 8v8M17.500 8v8M3.500 10v4M20.500 10v4M6.500 12h11"/>',
  "word-and-spirit": '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H19v18H6.500A1.500 1.500 0 0 1 5 19.500zM5 18.500A1.500 1.500 0 0 1 6.500 17H19"/><path d="M12 6.500v7M9.500 9h5"/>',
  "daily-brief": '<circle cx="12" cy="13" r="4"/><path d="M12 4v2M4.500 13h2M17.500 13h2M6.700 7.700l1.400 1.400M17.300 7.700l-1.400 1.400M4 20h16"/>',
  "nutrition-tracker": '<path d="M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M9.500 3v6M17 21v-7M17 14c-2 0-2.500-2-2.500-5s1-6 2.500-6z"/>',
  "workout-generator": '<path d="M13 2.500 5 13.500h6l-1 8 8-11h-6z"/>',
  "meal-planner": '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 9.500h17M8 3v4M16 3v4M9.500 12v2a1.500 1.500 0 0 0 3 0v-2M11 12v6M15 18v-6c-1 .300-1.500 1.500-1.500 3H15"/>',
  cookbook: '<path d="M5 4.500h11.500A2.500 2.500 0 0 1 19 7v12.500H7.500A2.500 2.500 0 0 1 5 17z"/><path d="M5 17a2.500 2.500 0 0 1 2.500-2.500H19"/><path d="M10 7.500v2a1.500 1.500 0 0 0 3 0v-2M11.500 7.500V12"/>',
  "goal-architecture": '<path d="M4 20h16M6 20v-5h4v-4h4V7h4v13"/><path d="M18 7V3l3 1.500L18 6"/>',
  journal: '<path d="M6 3.500h11a1.500 1.500 0 0 1 1.500 1.500v14a1.500 1.500 0 0 1-1.500 1.500H6zM6 3.500v17M9.500 8.500h5.500M9.500 12h5.500M9.500 15.500h3"/>',
  "sermon-library": '<path d="M4 5h16M6 5v5.500A1.500 1.500 0 0 0 7.500 12h9a1.500 1.500 0 0 0 1.500-1.500V5M12 12v8M8 20h8M12 1.500V5"/>',
  "the-campaign": '<path d="M5 21V4M5 4.500c3-2 6 2 9 0 1.700-1.100 3.300-.900 5-.200v9c-1.700-.700-3.300-.900-5 .200-3 2-6-2-9 0"/>',
  "money-tracker": '<path d="M4 7.500A2.500 2.500 0 0 1 6.500 5H18v3"/><path d="M4 7.500A2.500 2.500 0 0 0 6.500 10H20v9H6.500A2.500 2.500 0 0 1 4 16.500z"/><path d="M16 14.500h.010"/>',
  "idea-generator": '<path d="M9 18h6M10 21h4"/><path d="M8.500 15A6.500 6.500 0 1 1 15.500 15c-.600.500-.800 1-.800 1.600V18H9.300v-1.400c0-.600-.200-1.100-.800-1.600z"/>',
  brainstorm: '<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4 20l1.700-4.300A7.500 7.500 0 1 1 20 11.500z"/><path d="M13.200 7.500 10.500 12h3.600l-2.300 4"/>',
  "pomodoro-timer": '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.700M9.500 3h5M12 3v3"/>',
  "therapy-vault": '<rect x="4.500" y="10.500" width="15" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/><path d="M12 17.700c-1.500-.900-2.300-1.700-2.300-2.700a1.150 1.150 0 0 1 2.300-.400 1.150 1.150 0 0 1 2.300.400c0 1-.800 1.800-2.300 2.700z"/>',
  "habit-forge": '<path d="M4 8h11a5 5 0 0 0 5-1v3a5 5 0 0 1-5 4h-1l1.500 4H7.500L9 14a6 6 0 0 1-5-6z"/><path d="M6 21h11M10 5V3M13 5l1-2M7 5 6 3"/>',
  "second-brain": '<path d="M12 5.500a3 3 0 0 0-5.700-1.200A3 3 0 0 0 4 8.500a3.200 3.200 0 0 0 0 6A3.200 3.200 0 0 0 7 19.500a3 3 0 0 0 5-.700zM12 5.500a3 3 0 0 1 5.700-1.200A3 3 0 0 1 20 8.500a3.200 3.200 0 0 1 0 6 3.200 3.200 0 0 1-3 5 3 3 0 0 1-5-.700zM8 10.500c1.200 0 2 .800 2 2M16 10.500c-1.200 0-2 .800-2 2"/>',
};
// The light ones are in look.css.
const COLOURS: Record<Pillar, string> = { Execute: "var(--execute,#60a5fa)", Grow: "var(--grow,#f472b6)", Faith: "var(--belief,#fbbf24)", Focus: "var(--focused,#a78bfa)", Health: "var(--fit,#34d399)" };

export function AppIcon({ slug, pillar }: { slug: string; pillar: Pillar }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ "--c": COLOURS[pillar] } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: ICONS[slug] ?? "" }} />;
}
