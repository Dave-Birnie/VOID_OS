import type { Article } from "../types";

const article: Article = {
  slug: "what-is-byok-ai",
  title: "What Is BYOK AI? Bring Your Own Key, Explained",
  publishAt: "2027-02-09T13:00:00Z",
  emoji: "🔑",
  tags: ["BYOK", "AI"],
  seoDescription: "BYOK AI means you connect your own AI account to an app and pay the provider directly. How it works, what it costs and how to stay safe.",
  excerpt: "How to use AI features without paying every app a separate monthly AI fee.",
  body: `<!-- void-os-cover:{"url":"/blog-art/data-sovereignty.webp","alt":"Editorial illustration of protected data on a self-hosted server"} -->

BYOK stands for "bring your own key". In an app with BYOK AI, you connect your own account from an AI provider, such as OpenAI, Google or Anthropic. The app uses your account for its AI features, and the provider bills you directly.

## What's a key?

An API key is a long string of letters and numbers. It works like a password that lets one piece of software use another on your behalf. You create it on the AI provider's website and paste it into the app's settings.

## BYOK or built-in AI?

**Built-in AI:** the app's maker pays for the AI and adds it to your price, often as a monthly upgrade. There's nothing to set up. You may hit usage limits.

**BYOK:** you pay the provider for what you use. There's a little setup, and light use often costs very little. You can usually see exactly what you spent.

## A chat subscription isn't the same thing

This catches a lot of people. Paying monthly for an AI chat app usually doesn't include API use. The API is normally a separate account with its own billing, so check before you assume you're covered.

## How to set it up

1. Create an account on the provider's developer site.
2. Add a payment method, or use a free allowance if there is one.
3. **Set a monthly spending limit.** Do this before anything else.
4. Create a key, and name it after the app you'll use it in.
5. Paste it into the app's settings, and test it.

## How to stay safe

- Treat a key like a credit card number. Never post it, email it or put it in a screenshot.
- Use a separate key for each app, so you can cancel one without breaking the others.
- Check your usage once a month.
- If you think a key has leaked, delete it and make a new one.

Before you connect it, ask how the app stores your key. It should be stored on the server, encrypted, and never shown in full again.

## What about privacy?

BYOK doesn't mean your words stay on your computer. When you use an AI feature, the text goes to the provider. Read how they handle API data, and think twice before sending health details, financial records or anything about other people.

A good app tells you what it sends, and works without AI if you'd rather not use it.

## Is it right for you?

BYOK is a good fit if you use AI a little in several apps, want to see your costs, or like choosing your provider. Built-in AI is a better fit if you want no setup and one predictable bill.

## How we'll use it

![VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks](/screens/dashboard.webp)

VOID OS will use BYOK for its AI features, such as sorting a spoken [brain dump](/blog/how-to-do-a-brain-dump) into tasks. The plan is for everything else to work without a key. If you're also deciding where to run your apps, read the [beginner's guide to self-hosting](/blog/self-hosted-productivity-apps).
`,
};

export default article;
