// The badges a member can earn. The ids and the numbers are the ones in evaluate_badges() in the database, which is
// what gives a badge: tests/member-area.test.cjs compares the two.

export interface BadgeDef {
  id: string;
  name: string;
  emoji: string;
  done: string; // for someone who has it
  todo: string; // how to get it
  href?: string; // where to do that
}

export const BADGES: BadgeDef[] = [
  { id: "claimed_handle", name: "Identity", emoji: "🪪", done: "Chose a @handle.", todo: "Choose a @handle.", href: "/dashboard/settings" },
  { id: "profile_complete", name: "All Set Up", emoji: "✨", done: "Added a picture, a handle and a bio.", todo: "Add a picture, a handle and a bio.", href: "/dashboard/settings" },
  { id: "first_app", name: "First Pick", emoji: "📦", done: "Picked a first app.", todo: "Pick an app.", href: "/dashboard/store" },
  { id: "app_collector", name: "Collector", emoji: "🗃️", done: "Picked 5 apps or more.", todo: "Pick 5 apps.", href: "/dashboard/store" },
  { id: "recruiter", name: "Recruiter", emoji: "📣", done: "Brought in 1 friend.", todo: "Bring in 1 friend.", href: "/dashboard#unlock-path" },
  { id: "ambassador", name: "Ambassador", emoji: "🌟", done: "Brought in 3 friends.", todo: "Bring in 3 friends.", href: "/dashboard#unlock-path" },
  { id: "founding_backer", name: "Founding Backer", emoji: "👑", done: "Brought in 5 friends, or backed VOID OS.", todo: "Bring in 5 friends, or back VOID OS on Kickstarter.", href: "/dashboard#unlock-path" },
  { id: "legend", name: "Legend", emoji: "🏆", done: "Brought in 10 friends.", todo: "Bring in 10 friends.", href: "/dashboard#unlock-path" },
  { id: "early_adopter", name: "Early Adopter", emoji: "🌱", done: "One of the first 100 to join.", todo: "For the first 100 people who joined." },
  { id: "welcomed", name: "Welcomed", emoji: "🤝", done: "Joined through a friend's invite.", todo: "For people who joined through a friend's invite." },
];
