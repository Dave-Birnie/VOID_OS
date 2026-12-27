import type { Article } from "../types";

const article: Article = {
  slug: "self-hosted-productivity-apps",
  title: "Self-Hosted Productivity Apps: A Beginner's Guide",
  publishAt: "2027-02-04T13:00:00Z",
  emoji: "🏠",
  tags: ["self-hosted", "data ownership"],
  seoDescription: "New to self-hosting? What it means, what it costs, the risks to plan for, and a checklist for choosing your first self-hosted productivity app.",
  excerpt: "What self-hosting means, what it costs, and the part nobody mentions: backups.",
  body: `<!-- void-os-cover:{"url":"/blog-art/backup-restore.webp","alt":"Editorial illustration of storage and a verified backup and restore cycle"} -->

When you use most apps, your data lives on the company's computers. With a self-hosted app, you install the software on space you control. Your notes, tasks and journal stay in your account.

It sounds technical. It can be, but it doesn't have to be.

## Two ways to self-host

**Shared web hosting.** You rent a small space from a hosting company, the same way many people host a website. You upload the app, fill in a setup page and sign in. The hosting company looks after the machine.

**Your own server.** You run the app on a home computer or a rented server, often with a tool called Docker. You get more control and more apps to choose from, along with more to learn.

If you've ever installed WordPress, you can handle the first one.

## Why people do it

- **Ownership.** Nobody can raise the price or shut down your copy.
- **Privacy.** Fewer companies hold your personal details.
- **Cost.** One hosting plan can run several apps.
- **Control.** You decide when to update.

## What people forget

Self-hosting doesn't make your data safe by itself. You take on a few jobs that a company used to do:

1. **Backups.** If you don't have a copy somewhere else, you don't have a backup. Automate it, and test restoring it once.
2. **Updates.** Old software is one of the easiest ways in for attackers. Install security fixes promptly.
3. **Passwords.** Use a long, unique one, and turn on two-step sign-in for your hosting account.
4. **HTTPS.** Your address should start with https. Most hosts include it for free.

If that list makes you tired, a hosted app may suit you better. That's a perfectly good choice.

## What it costs

Basic shared hosting usually costs a few dollars a month. Watch for low first-term prices that go up at renewal. You may also want your own domain name, which is a yearly fee. Add the price of the app itself, if it isn't free.

For a side-by-side look, see [Productivity Apps Without a Subscription](/blog/productivity-apps-without-a-subscription).

## Checklist for your first app

- Does it run on the kind of hosting I have?
- Is there a clear install guide with pictures?
- When was it last updated?
- Can I export everything?
- Does it work well on my phone?
- Is there somewhere to ask for help?

## Start with something low-risk

Don't begin with your finances or your private journal. Try a to-do list or a recipe box. Use it for a month, practise a backup and an update, and then decide what to move next.

## How VOID OS will work

VOID OS is being designed for the first kind of self-hosting. The plan is that you upload it to basic web hosting, answer a few questions on a setup page and sign in, with no command line. Docker, for your own server, is planned as a second way to install it, once it's tested. You can read more about the idea in [What Is a Life OS?](/blog/what-is-a-life-os)
`,
};

export default article;
