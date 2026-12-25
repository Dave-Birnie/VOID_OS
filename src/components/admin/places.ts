import { BarChart3, Bot, FileText, Inbox, ListX, Mail, Megaphone, MessagesSquare, Rocket, Sparkles, Users, type LucideIcon } from "lucide-react";

export type Numbers = Partial<Record<"waitlist" | "posts" | "beta" | "members" | "waiting" | "shoutouts" | "devlogs" | "transcripts", number | null>>;

export interface Place {
  href: string; name: string; about: string; Icon: LucideIcon;
  number?: keyof Numbers;
  /** What the number counts: one, and more than one. */
  of?: readonly [string, string];
  /** Its number means that something is to be done: it stands out, and 0 is nothing to show. */
  todo?: true;
  /** Only on the list while there is something to do. */
  passing?: true;
}

/** Every admin page. The menu and the overview are both made from this list. */
export const PLACES: readonly { group: string; places: readonly Place[] }[] = [
  { group: "Website", places: [
    { href: "/admin/waitlist", name: "Waitlist", about: "See who joined, and copy their addresses", Icon: Mail, number: "waitlist", of: ["person", "people"] },
    { href: "/admin/analytics", name: "Analytics", about: "Visitors, where they come from, and what they open", Icon: BarChart3 },
    { href: "/admin/blog", name: "Blog", about: "Write and publish articles", Icon: FileText, number: "posts", of: ["post", "posts"] },
    { href: "/admin/beta", name: "Beta list", about: "People to tell that there is no beta", Icon: ListX, number: "beta", of: ["to tell", "to tell"], todo: true, passing: true },
  ] },
  { group: "Community", places: [
    { href: "/admin/members", name: "Members", about: "Give a Dev Pass, or make someone an admin", Icon: Users, number: "members", of: ["member", "members"] },
    { href: "/admin/inbox", name: "Inbox", about: "Answer what members write to you", Icon: Inbox, number: "waiting", of: ["to answer", "to answer"], todo: true },
    { href: "/admin/shoutouts", name: "Shoutouts", about: "Tell all members something", Icon: Megaphone, number: "shoutouts", of: ["sent", "sent"] },
    { href: "/admin/devlogs", name: "Dev Journey", about: "Write a dev log", Icon: Rocket, number: "devlogs", of: ["dev log", "dev logs"] },
    { href: "/admin/inspirations", name: "Inspirations", about: "The verses and quotes of the day", Icon: Sparkles },
  ] },
  { group: "Gideon", places: [
    { href: "/admin/transcripts", name: "Transcripts", about: "What visitors ask Gideon. Nothing is saved yet", Icon: MessagesSquare, number: "transcripts", of: ["chat", "chats"] },
    { href: "/admin/copilot", name: "Co-Pilot", about: "Try Gideon as your own assistant", Icon: Bot },
  ] },
];

/** The list with the numbers there are: `figure` is one worth showing, and `says` what it counts. */
export const placesWith = (numbers: Numbers) => PLACES.map(({ group, places }) => ({
  group,
  places: places.flatMap((place) => {
    const n = place.number && numbers[place.number], figure = typeof n === "number" && (n || !place.todo) ? n : null;
    return place.passing && !figure ? [] : [{ ...place, figure, says: place.of?.[figure === 1 ? 0 : 1] }];
  }),
}));
