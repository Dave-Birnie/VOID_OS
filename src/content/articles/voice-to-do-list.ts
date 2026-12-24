import type { Article } from "../types";

const article: Article = {
  slug: "voice-to-do-list",
  title: "How to Turn Voice Notes Into a To-Do List",
  publishAt: "2027-02-11T13:00:00Z",
  emoji: "🎙️",
  tags: ["voice notes", "to-do list"],
  seoDescription: "Capture tasks by voice and turn them into a clean to-do list. Three ways to do it, what to say so it works, and how to sort it all after.",
  excerpt: "Talking is faster than typing. The trick is what happens after you stop talking.",
  body: `<!-- void-os-cover:{"url":"/blog-art/work-personal.webp","alt":"Editorial illustration of organizing personal and work commitments"} -->

Your best reminders show up when your hands are full. You're driving, cooking, or carrying a sleeping toddler. Talking is the quickest way to catch them.

The trouble comes later. A phone full of voice notes nobody has listened to isn't a to-do list. Here's how to close that gap.

## Way 1: Your phone's assistant

Say "remind me to call the garage tomorrow at nine". It goes straight into your reminders with a date.

**Best for:** one clear task at a time.

**Weak spot:** long, rambling thoughts. It wants one instruction, not ten.

## Way 2: Dictation into a list

Open your notes or to-do app, tap the microphone on the keyboard and talk. Say "new line" between tasks, if your phone supports it.

**Best for:** a short list when you can look at the screen.

**Weak spot:** you still need to tidy it up, and names often come out wrong.

## Way 3: Record it, then let AI sort it

Talk freely for a minute or two. Turn the recording into text, then ask an AI tool to split it into tasks.

You can paste this:

"Split this into separate to-do items. Start each one with a verb. Mark each as personal or work. If I gave a date, include it. If something is unclear, ask me and don't guess."

**Best for:** clearing your whole head at once.

**Weak spot:** AI makes mistakes, so always check the list. Remember that your words go to the AI provider, so leave out private details about other people.

## What to say so it works

- **Start with a verb.** "Book the dentist" beats "dentist".
- **Say the date out loud.** "By Friday" gives it something to work with.
- **Pause between items.** It makes splitting much easier.
- **Say which part of life it's for.** "For work, set up the new laptop."

## An example

You say: "Okay, clean the house before Saturday, and for work I need to configure a computer for the new person, and oh, we're out of dog food."

You should end up with:

- Personal: clean the house, by Saturday
- Work: configure a computer for the new hire
- Buy: dog food

## The habit that makes it work

Capture means nothing without review. Once a day, open the list, fix the mistakes, delete what doesn't matter, and give the rest a home. Your [morning planning routine](/blog/5-minute-morning-planning) is a good time for it. If you've never sorted a big messy list before, read [how to do a brain dump](/blog/how-to-do-a-brain-dump) first.

## Please don't fiddle while driving

Use hands-free only, and pull over if it needs your eyes. No task is worth it.

## What we're building

![VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks](/screens/dashboard.webp)

Brain Dump is the main feature planned for VOID OS. You'll tap the mic, say everything on your mind, and get separate tasks sorted into your personal and work lists. You check the list before anything is saved. It's the third way above, without the copying and pasting.
`,
};

export default article;
