-- Apply once to the VOID OS marketing database, not the PHP Builder.
-- Everything is transactional: the new column and all seed rows become visible together.
begin;
alter table public.blog_posts add column if not exists publish_at timestamptz;
alter table public.blog_posts enable row level security;

-- Restrictive policy closes the gap in every pre-existing permissive read policy.
-- Existing admin role check remains unchanged.
drop policy if exists "blog: scheduled publication gate" on public.blog_posts;
create policy "blog: scheduled publication gate" on public.blog_posts
  as restrictive for select to anon, authenticated
  using (public.is_admin() or
    (published = true and (publish_at is null or publish_at <= now())));

-- Preserve existing CMS entries, including intentional drafts, and every original slug.
insert into public.blog_posts (slug,title,excerpt,cover_emoji,content_md,tags,seo_description,published,publish_at,created_at) values
('how-to-do-a-brain-dump', 'How to Do a Brain Dump (and Sort It After)', 'Get everything out of your head in ten minutes, then sort it into something you can actually finish.', '🧠', '<!-- void-os-cover:{"url":"/blog-art/work-personal.webp","alt":"Editorial illustration of organizing personal and work commitments"} -->

A brain dump is exactly what it sounds like. You write down everything on your mind, in any order, without judging it. The point is to stop using your head as a storage unit.

The dump is the easy part. Most people stop there and end up with a messy page they never look at again. The sorting is what makes it useful.

## Why it helps

Unfinished tasks tend to keep popping back into your thoughts. In [a 2011 study](https://pubmed.ncbi.nlm.nih.gov/21688924/), psychologists found that unfulfilled goals interfered with other work, and that making a specific plan for those goals removed the interference. People didn''t have to finish the task. They only had to decide how it would get done.

A [small sleep study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411) points the same way. Healthy young adults who spent five minutes writing a to-do list before bed fell asleep faster than those who wrote about what they had already done.

## Step 1: Dump for ten minutes

Set a timer. Write or say everything that comes to mind:

- Things you need to do
- Things you said you would do
- Things you''re worried about
- Ideas you don''t want to lose
- Things you need to buy

Don''t sort, fix or rank anything yet. If you get stuck, walk through your day in your head: home, work, family, health, money, faith.

## Step 2: Sort into four piles

Go through the list once and mark each item:

- **Do:** a real action you can take
- **Decide:** something you need to think about or ask someone
- **Keep:** an idea or a note, with no action needed
- **Drop:** something you can let go of

Be generous with the last pile. Dropping something on purpose feels much better than ignoring it for a month.

## Step 3: Make each "Do" item clear

"Car" is not a task. "Call the garage about the brakes" is. Start each item with a verb, and make it small enough to finish in one sitting.

## Step 4: Give each one a home

Personal tasks go on your personal list. Work tasks go on your work list. Anything with a date goes on the calendar. If an item has no home, it will end up back in your head.

## Step 5: Pick three for today

You now have a full list, which can feel worse than an empty one. Choose three things that matter today and leave the rest where they are.

## How often should you do it?

Try once a week, plus any time you feel scattered. Sunday evening works well for a lot of people. A quick one before bed can clear your head for the night.

## An example

Here is a raw dump: "Clean the garage, set up the new computer at work, Mom''s birthday, I should run more, milk."

After sorting:

- Personal: clear one shelf in the garage
- Work: set up the new computer
- Decide: what to get Mom for her birthday
- Personal: go for a 20-minute walk on Tuesday
- Buy: milk

It is the same list, but now you can act on it.

![VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks](/screens/dashboard.webp)

This is also the idea behind Brain Dump in VOID OS, the Life OS we''re building. You talk, it sorts your words into tasks, and you check the list before anything is saved. Until then, a pen and a timer work very well.
', ARRAY['brain dump','planning']::text[], 'A simple 10-minute brain dump method: get everything out of your head, sort it into four piles, and turn it into a list you can finish.', true, '2026-12-23T13:00:00Z'::timestamptz, '2026-12-23T13:00:00Z'::timestamptz),
('new-year-goals-you-will-keep', 'How to Set New Year Goals You''ll Actually Keep', 'Turn one vague resolution into a weekly plan that survives past January.', '🎯', '<!-- void-os-cover:{"url":"/blog-art/flexible-time-blocking.webp","alt":"Editorial illustration of flexible time blocks and daily planning"} -->

"Get in shape." "Save money." "Read more." These are good wishes, but they don''t tell you what to do on a Tuesday night when you''re tired.

A goal you keep has three things a wish doesn''t: a clear finish line, a small next step, and a time and place to do it. Here is how to add them.

## 1. Pick fewer goals

Choose one main goal, two at the most. Every extra goal competes for the same evenings and the same energy. You can always start another one in the spring.

If you can''t choose, ask: "Which one would make the others easier?" Sleep and exercise often win that question.

## 2. Say what done looks like

Swap the vague version for one you can check:

- "Get in shape" becomes "do 30 workouts by the end of March"
- "Save money" becomes "put $100 a month into savings"
- "Read more" becomes "finish one book a month"

If someone else could look at it and say yes or no, it''s clear enough.

## 3. Choose the action, not only the result

You can''t directly control the number on the scale. You can control whether you go for a walk after dinner. Track the action, and check the result about once a month.

## 4. Make an if-then plan

This is the most useful step, and the one people skip. Decide in advance when and where you''ll act:

- "If it''s Monday, Wednesday or Friday at 7 a.m., then I''ll do my workout in the basement."
- "If I sit down with my morning coffee, then I''ll read five pages."

Psychologists call these implementation intentions. [A review of 94 tests](https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes) found they had a medium-to-large effect on reaching goals. That is a lot of help from one sentence.

## 5. Plan for the bad week

You will get sick, busy or bored. Decide now what the small version looks like. If a workout is 40 minutes, the small version might be ten. The small version keeps the habit alive until life calms down.

## A ten-minute setup

1. Do a quick [brain dump](/blog/how-to-do-a-brain-dump) of everything you want this year.
2. Circle one goal.
3. Write what done looks like, with a date.
4. Write one weekly action.
5. Write your if-then sentence.
6. Write the small version for bad weeks.

Put that page somewhere you''ll see it every day.

![VOID OS Daily Ops demonstration with today''s and upcoming personal tasks](/screens/ops.webp)

## Check in once a week

Pick a day and ask three questions. Did I do the action? What got in the way? What''s the plan for this week? Five minutes is enough.

If you miss a week, don''t restart in February or wait for next year. Do the small version tomorrow.
', ARRAY['goals','habits']::text[], 'Most New Year goals fail because they stay vague. Use this five-step method to turn one goal into a weekly plan you can keep past January.', true, '2026-12-29T13:00:00Z'::timestamptz, '2026-12-29T13:00:00Z'::timestamptz),
('life-areas-to-track', '5 Life Areas to Track, and How to Score Them', 'A two-minute check that shows where you''re growing and what you''ve been ignoring.', '🧭', '<!-- void-os-cover:{"url":"/screens/dashboard.webp","alt":"VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks"} -->

It''s easy to have a great month at work and not notice that you haven''t exercised or opened a book since the start of it. Tracking a few life areas makes that visible early, while it''s still easy to fix.

You may have seen this done as a "wheel of life" with eight or ten slices. That works, but the more slices you have, the less likely you are to keep it up. Five is enough for most people.

## Five areas that cover most of life

- **Mind:** learning, reading, reflection, journaling
- **Health:** exercise, food, sleep
- **Vocation:** your job, your business, your money
- **Faith:** prayer, scripture, church, or whatever anchors you
- **Discipline:** planning, habits, following through

Change these to fit you. If relationships or creativity matter more to you than one of them, swap it in. The right list is the one you''ll look at.

## Score two things, not one

Most people give each area one number. Two numbers tell you much more.

**Level** is how far you''ve come. It''s the total of everything you''ve put in, and it shouldn''t drop because you had a bad week. Ten years of exercise still counts.

**Momentum** is what you''ve done lately. It should rise when you''re active and fade when you stop.

Put together, they give you an honest picture. "Strong level, low momentum" means you know how to do this and have drifted. "Low level, high momentum" means you''re new and doing well. Those need very different responses.

## The two-minute weekly check

1. Write down your five areas.
2. For each one, ask: "What did I do for this in the last two weeks?"
3. Give it a momentum score from 0 to 10.
4. Circle the lowest one.
5. Choose one small action for it this week.

That''s the whole thing. Don''t try to fix all five at once.

## What if an area is always low?

There are usually three reasons:

- **It doesn''t matter to you right now.** That''s fine. Take it off the list, or accept a low score for this season.
- **It matters, but it has no time slot.** Put one small action on your calendar.
- **The goal is too big.** Shrink it until it feels almost silly. The [New Year goals guide](/blog/new-year-goals-you-will-keep) shows how to plan a small version.

## Balance doesn''t mean equal

A new parent, a student and someone starting a business shouldn''t have the same scores. The goal isn''t a perfect circle. The goal is that nothing important slips without you noticing.

And if you''re sick or resting, a low score is information. It isn''t a failure.

VOID OS, the Life OS we''re building, is designed around these five areas, each with a level and momentum. You can start with a notebook page today.
', ARRAY['life balance','life os']::text[], 'Five life areas worth tracking, a two-minute way to score each one, and what to do when one is slipping. No complicated wheel needed.', true, '2026-12-31T13:00:00Z'::timestamptz, '2026-12-31T13:00:00Z'::timestamptz),
('what-is-a-life-os', 'What Is a Life OS? A Plain-English Guide', 'What people mean by a Life OS, what goes in one, and how to tell if you need it.', '🖥️', '<!-- void-os-cover:{"url":"/screens/dashboard.webp","alt":"VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks"} -->

A Life OS, short for life operating system, is one place to run your life. Your tasks, goals, habits, notes and plans live together, so they can work together.

The name comes from computers. An operating system sits underneath your apps and keeps them working as one. A Life OS tries to do the same for the parts of your day.

## What goes in one?

Most include some mix of these:

- **Tasks:** what you need to do today and this week
- **Goals:** what you''re working toward
- **Habits:** what you want to do regularly
- **Notes and ideas:** what you don''t want to lose
- **A review:** a regular look at how it''s going

Some add health, money, a journal or a faith practice. The pieces matter less than the connections. When you finish a task, can you see which goal it helped?

## How is it different from a to-do list?

A to-do list answers "what''s next?" A Life OS also answers "is this the right thing to be doing?" and "what have I been ignoring?"

If you only need the first question answered, a to-do list is simpler, and simpler is better.

## Three ways to build one

**1. Paper.** A notebook with a page for goals, a page for the week and a page for each day. It''s cheap, private and hard to break. It can''t remind you of anything or add up your progress.

**2. A template in a notes app.** Many people build theirs in Notion or Obsidian. You can shape it any way you like. The risk is spending more time building the system than using it.

**3. Dedicated software.** The parts are already built and connected, so you start faster. You give up some flexibility, and you should check who holds your data and what happens if the company closes.

## Signs you might want one

- You use four or five apps and nothing connects them
- You''re busy all day but unsure what moved forward
- One part of your life keeps getting ignored
- You''ve lost good ideas because they had no home

## Signs you don''t

- Your current list works and you trust it
- You enjoy setting up systems more than using them
- You''re in a hectic season and need less to manage

## Start small

Don''t build the whole thing in a weekend. Try this for two weeks:

1. Keep one list of tasks, in one place.
2. Choose your [five life areas](/blog/life-areas-to-track).
3. Do a five-minute review every Sunday.

If that helps, add one more piece. If it doesn''t, you''ve lost very little.

![VOID OS demonstration of the Daily Brief with task priorities and progress](/screens/brief.webp)

## Where VOID OS fits

VOID OS is the Life OS we''re building. It starts with a dashboard, a to-do list, a work board and a few life areas that grow as you use it. You install it on your own hosting and keep it, instead of renting it by the month. It isn''t finished yet, and you can follow the build here on the site.
', ARRAY['life os','productivity']::text[], 'A Life OS is one system for your tasks, goals, habits and notes. Learn what goes in one, the main ways to build it, and whether you need it.', true, '2027-01-05T13:00:00Z'::timestamptz, '2027-01-05T13:00:00Z'::timestamptz),
('12-week-goal-plan', 'How to Plan a 12-Week Goal, Week by Week', 'A year is too long to feel urgent. Twelve weeks is long enough to matter and short enough to care about today.', '📅', '<!-- void-os-cover:{"url":"/blog-art/flexible-time-blocking.webp","alt":"Editorial illustration of flexible time blocks and daily planning"} -->

A year is a strange length for a goal. In January the deadline is too far away to feel real, and by autumn it''s often too late. Twelve weeks fixes both problems. It''s long enough to make real progress and short enough that this week counts.

Here''s a simple way to plan one.

## Before you start: one goal

Pick one goal that would make a real difference in three months. Some examples:

- Finish the first draft of a short book
- Run 5 km without stopping
- Pay off one credit card
- Launch a simple website

If you''re unsure, use the steps in [How to Set New Year Goals You''ll Actually Keep](/blog/new-year-goals-you-will-keep) to narrow it down.

## Step 1: Describe week 12

Write one or two sentences about what will be true at the end. Be specific enough that you couldn''t argue about it. "The website is live, with five pages and a contact form" is much better than "work on website".

## Step 2: Set checkpoints

Work backward from the end:

- **Week 12:** done
- **Week 8:** nearly there, with only the finishing work left
- **Week 4:** the hard part has started

Each checkpoint should be something you can point to.

## Step 3: Choose weekly actions

List two to four actions that would get you there if you repeated them. For a 5 km run, that could be three runs a week and one stretching session. For a book, it could be four writing sessions of 45 minutes.

If you have more than four, you have too many.

## Step 4: Put them on the calendar

An action without a time slot is a hope. Give each one a day and a time, and treat it like an appointment.

## Step 5: Score every week

At the end of the week, count what you planned and what you did. Planned four, did three? That''s 75%.

Score your actions, not your results. Results lag behind, and a slow week on the scale can hide a great week of effort.

You don''t need 100%. What matters is seeing the number honestly and early.

## Step 6: Ask why, then adjust

If you score low two weeks in a row, change something:

- Is the action too big? Cut it in half.
- Is the time slot wrong? Move it.
- Do you still want this goal? It''s fine to say no.

## Step 7: Rest in week 13

Take a week off before the next round. Look back at what worked, celebrate it, and decide what''s next. Going straight into another 12 weeks is a good way to burn out.

## Your one-page plan

1. My goal, and what week 12 looks like
2. Checkpoints for weeks 4 and 8
3. Two to four weekly actions
4. The day and time for each one
5. The day I score my week

Fill that in today, and start with this week''s first action.
', ARRAY['goals','planning']::text[], 'Plan a 12-week goal step by step: choose the finish line, work backward, score each week, and adjust before you fall behind.', true, '2027-01-07T13:00:00Z'::timestamptz, '2027-01-07T13:00:00Z'::timestamptz),
('broke-your-habit-streak', 'Broke Your Habit Streak? What to Do Next', 'One missed day matters far less than what you do the day after.', '🔗', '<!-- void-os-cover:{"url":"/screens/dashboard.webp","alt":"VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks"} -->

You did it for 23 days in a row. Then you had a late night, a sick kid or a long drive, and the counter went back to zero. It feels like losing everything.

You didn''t. Here''s what the research says, and how to pick it back up.

## Missing a day barely matters

Researchers at University College London followed 96 people as they tried to build a new daily habit. They found that [missing one opportunity did not significantly affect](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit) how the habit formed. People who were very inconsistent didn''t manage it, though.

So one miss is fine. Many misses are the problem.

## It takes longer than 21 days

The same study found it took 66 days on average for a habit to feel automatic. The range was huge, from 18 days up to a predicted 254. If you''re on day 23 and it still takes effort, nothing is wrong with you.

## The real danger is the second miss

A streak is a great motivator until it breaks. Then it can turn on you: "I''ve already blown it, so why bother?" That thought does more damage than the missed day.

A useful rule is to never miss twice on purpose. Yesterday is gone. Today is the one that counts.

## Four ways to restart

**1. Do the two-minute version today.** Put on your shoes and walk to the corner. Read one page. Write one line. You''re proving the habit still exists.

**2. Find out why you missed.** Was it a one-off, or does it happen every Thursday? If there''s a pattern, change the plan, not your opinion of yourself.

**3. Tie it to something you already do.** "After I pour my coffee, I''ll read one page" is easier to keep than "read daily".

**4. Count differently.** Try "20 of the last 30 days" in place of days in a row. One miss barely moves that number, so you never go back to zero.

## When a break is the right choice

If you''re ill, injured, grieving or on holiday, pause the habit on purpose. A planned pause is different from quitting. Decide when you''ll restart, and write it down.

## What a good tracker should do

If an app makes you feel worse after one hard day, it isn''t helping. Look for one that:

- Shows your total progress, which never drops
- Shows recent activity separately
- Lets you pause without a penalty
- Makes a small restart easy

![VOID OS demonstration Battle Board with exercise and habit squares, progress checkmarks and categories](/screens/board.webp)

That''s the thinking behind how VOID OS will handle [life areas](/blog/life-areas-to-track). Your level never goes down, while momentum shows how the last two weeks have gone.

For today, forget the streak. Do the two-minute version.
', ARRAY['habits','streaks']::text[], 'Missing one day doesn''t ruin a habit. See what the research says about missed days, and four ways to restart after breaking a streak.', true, '2027-01-12T13:00:00Z'::timestamptz, '2027-01-12T13:00:00Z'::timestamptz),
('overwhelmed-by-your-to-do-list', 'Overwhelmed by Your To-Do List? Try This Reset', 'A 20-minute reset for when the list is so long you''ve stopped looking at it.', '🌳', '<!-- void-os-cover:{"url":"/blog-art/work-personal.webp","alt":"Editorial illustration of organizing personal and work commitments"} -->

There''s a point where a to-do list stops helping. It gets so long that opening it makes you feel worse, so you stop opening it. Then things really start slipping.

You don''t need more willpower. You need a shorter list. This takes about 20 minutes.

## Minutes 1 to 5: Get it all in one place

Gather everything from sticky notes, emails, texts and your head. A quick [brain dump](/blog/how-to-do-a-brain-dump) is the fastest way. It''ll feel worse for a moment, but a long list you can see is easier to handle than one you can''t.

## Minutes 6 to 10: Deal with overdue items

Overdue tasks weigh the most, so start there. For each one, choose:

- **Do it today**, if it''s truly urgent
- **Give it a new, honest date**
- **Tell someone** it''ll be late
- **Delete it**

If something has been overdue for a month and nothing bad has happened, that tells you how much it matters.

## Minutes 11 to 15: Cut the list

Go through the rest and ask, "If I had never written this down, would I miss it?" If the answer is no, delete it.

Move the "someday" ideas to a separate list. They''re good ideas, but they don''t belong next to things you need to do this week.

![VOID OS Daily Ops demonstration with today''s and upcoming personal tasks](/screens/ops.webp)

## Minutes 16 to 20: Pick three

Choose three tasks for today. Put them where you can see them and hide everything else. If you finish all three, you can pick another. If you finish one, it was still a better day than yesterday.

## What''s really causing it?

A reset helps today. To stop it happening again, look at where the pressure comes from. It''s usually one of these:

1. **Too many overdue tasks.** Your dates are too hopeful. Add more time.
2. **Too many big tasks at once.** Limit yourself to two or three high-stakes items.
3. **The list is simply too long.** Pick a comfortable number, such as ten open tasks, and hold to it.
4. **You add more than you finish.** If ten come in and four go out each week, no app will save you. Something has to be turned down, handed off or delayed.

The fourth one is the easiest to miss, because every new task looks small when it arrives.

## If work is the source

When the list is too long because of your job, take the list to your manager. "I can do these three this week. Which of the other five should wait?" is a fair question. It turns a private worry into a shared decision.

## A picture helps

Numbers are easy to ignore. That''s why Field Base, the work board planned for VOID OS, will show your workload as a tree. Its leaves thin out as overdue and high-impact work piles up, and they grow back as you clear it.

You can do a paper version now. Draw a tree and add a leaf for every task you finish this week.

If the overwhelm goes beyond your task list and doesn''t let up, please talk to someone you trust or a health professional.
', ARRAY['overwhelm','to-do list']::text[], 'Too many tasks and no idea where to start? A 20-minute reset to cut your to-do list down, handle overdue items and see what''s causing it.', true, '2027-01-14T13:00:00Z'::timestamptz, '2027-01-14T13:00:00Z'::timestamptz),
('gamified-habit-tracker', 'Do Gamified Habit Trackers Really Work?', 'XP and levels can help. They can also wear off. Here''s how to tell which you''ll get.', '🎮', '<!-- void-os-cover:{"url":"/screens/board.webp","alt":"VOID OS demonstration Battle Board with exercise and habit squares, progress checkmarks and categories"} -->

Gamified habit trackers give you points, levels and streaks for doing things you meant to do anyway. Some people love them. Others feel silly after a week. So do they work?

## What the research says

A [widely cited 2014 review](https://ieeexplore.ieee.org/abstract/document/6758978) looked at 24 studies on gamification. It found generally positive effects, with a catch. The results depended heavily on where it was used and who was using it. The authors also raised the question of novelty, meaning some of the benefit may fade as the newness does.

In plain terms, it helps some people, in some settings, for some amount of time. That''s less exciting than the ads, but it''s useful to know.

## Why it can help

- **Quick feedback.** Exercise pays off in months. XP pays off now.
- **Visible progress.** A level shows effort that would otherwise disappear.
- **A smaller first step.** "Earn 10 points" can feel easier than "become a healthy person".

## Why it can backfire

- **You chase points, not the goal.** If ten tiny tasks earn more than one hard one, guess which you''ll do.
- **Punishment drives you away.** Losing everything after one bad day makes people quit. We covered that in [what to do when you break a streak](/blog/broke-your-habit-streak).
- **The novelty fades.** If the game is the only reason you show up, you''ll stop when it gets boring.

## How to choose one

Look for these:

1. **Real-life rewards.** Points should come from finishing real things, not from opening the app.
2. **Harder tasks earn more.** That keeps the incentives honest.
3. **Progress you can''t lose.** Recent activity can dip, but your history should stay.
4. **A daily limit.** It stops you from farming points.
5. **It still works without the game.** Ignore the XP for a moment. Is it a good tracker?

The last one matters most. When the novelty goes, a good tool is still useful.

## Make your own in five minutes

You can test the idea before you download anything:

1. Choose three habits.
2. Give each one points: 10 for easy, 20 for hard.
3. Set a small reward at 200 points.
4. Track it on paper for two weeks.

If you look forward to adding up your points, a gamified tracker will probably suit you. If it feels like a chore, use a simple checklist and don''t feel bad about it.

![VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks](/screens/dashboard.webp)

## Our approach

VOID OS will use XP, but there''s no character or fantasy world. Finishing real tasks will earn XP in [five areas of your life](/blog/life-areas-to-track), so you can see where you''re growing and where you''re slipping. The game layer is there to show you the truth, and the to-do list underneath has to be good without it.
', ARRAY['gamification','habits']::text[], 'XP, levels and streaks can help you build habits, but not for everyone. What the research says, and how to choose a gamified habit tracker.', true, '2027-01-19T13:00:00Z'::timestamptz, '2027-01-19T13:00:00Z'::timestamptz),
('productivity-apps-without-a-subscription', 'Productivity Apps Without a Subscription', 'Four ways to stop renting your to-do list, with the trade-offs of each.', '💳', '<!-- void-os-cover:{"url":"/blog-art/data-sovereignty.webp","alt":"Editorial illustration of protected data on a self-hosted server"} -->

A few dollars a month doesn''t sound like much. Then you add up the to-do app, the habit tracker, the notes app, the budget tool and the journal. At $8 each, five apps cost $480 a year, every year.

There are good alternatives. Each one has a trade-off, so here is an honest look.

## 1. The apps you already have

Your phone and computer come with notes, reminders and a calendar. They''re free, they sync, and they''re good enough for many people.

**The catch:** they don''t connect well with each other, and moving your data to another brand can be a pain.

**Good for:** anyone who hasn''t tried using them properly yet. Start here.

## 2. Free and open-source apps

Open-source apps share their code publicly. Many are free, and the good ones have active communities.

**The catch:** the polish varies, help comes from volunteers, and some projects go quiet.

**Good for:** people who like to tinker, or who care about seeing how their tools work.

## 3. One-time purchase apps

You pay once and keep the version you bought.

**The catch:** read what "once" covers. Some sellers include updates for a year, some for the life of that version, and some charge again for a major upgrade. All of those can be fair, as long as they''re clear.

**Good for:** people who want something finished, without a monthly bill.

## 4. Software you host yourself

You install the software on your own web hosting or home server. Your data stays in your own account.

**The catch:** you pay for hosting, and you''re responsible for updates and backups.

**Good for:** people who want control of their data and don''t mind some setup.

## Compare the real cost

Look at three years, not one month:

1. Price today, plus any monthly fees for 36 months
2. Hosting, if you need it
3. Paid upgrades you''re likely to want
4. Your time to set it up and look after it

A $150 app with $4 a month of hosting costs $294 over three years. A $10 monthly plan costs $360. The gap grows every year after that, but the subscription may include support and backups you''d otherwise handle yourself.

## Questions to ask before you buy

- Can I export my data, and in what format?
- Which updates are included, and for how long?
- Does it keep working if the company closes?
- Is there a refund?
- What does AI cost, if it uses any?

## When a subscription is worth it

Subscriptions aren''t a trick. They pay for servers, support and steady updates. If an app saves you hours a month and you''d hate to run it yourself, it''s a fair deal. The problem is paying for five you barely use.

## Where we stand

VOID OS will be a one-time purchase that you install on your own hosting. You''ll still pay for the hosting, and for AI if you choose to use it. If you''re wondering what it would replace, start with [What Is a Life OS?](/blog/what-is-a-life-os)
', ARRAY['no subscription','productivity apps']::text[], 'Tired of monthly fees? The four kinds of productivity apps without a subscription, what each really costs, and what to check before you buy.', true, '2027-01-21T13:00:00Z'::timestamptz, '2027-01-21T13:00:00Z'::timestamptz),
('workout-bingo-board', 'How to Make a Workout Bingo Board', 'Twenty-five small squares are easier to start than one big fitness goal.', '💪', '<!-- void-os-cover:{"url":"/screens/board.webp","alt":"VOID OS demonstration Battle Board with exercise and habit squares, progress checkmarks and categories"} -->

Workout bingo is simple. You fill a grid with small fitness tasks, cross them off as you do them, and win when you complete a line. It works because each square is small, and you get to choose which one to do next.

Here''s how to make a board you''ll finish.

## Step 1: List the equipment you have

Write down what''s really in the house: dumbbells, a mat, a resistance band, a bike, a set of stairs. If you have nothing, that''s fine. Your body, a wall and a chair go a long way.

Only use exercises you can do with what''s on that list. A square you can''t do is a square that kills the board.

![VOID OS demonstration Exercise DB with body-area, equipment and difficulty filters](/screens/exercises.webp)

## Step 2: Mix four kinds of squares

- **Strength:** push-ups, squats, rows
- **Movement:** walks, stairs, cycling, dancing in the kitchen
- **Recovery:** stretching, an early night, a rest day
- **Everyday health:** water, a vegetable with lunch, no phone in bed

Recovery squares matter. They stop the board from becoming a way to overdo it.

## Step 3: Get the difficulty right

For a 5x5 board, make the centre square free, then fill the other 24 with 12 easy, 8 medium and 4 hard. Put the hard ones in different rows, so no single line is miserable.

## A ready-made board

This one needs no equipment.

**Row 1:** 10 squats · 15-minute walk · Drink 6 glasses of water · 20-second plank · Stretch for 5 minutes

**Row 2:** 10 wall push-ups · Take the stairs · In bed by 10:30 · 10 lunges · Vegetables at two meals

**Row 3:** 30-minute walk · 15 glute bridges · FREE · Dance to 3 songs · 5 push-ups

**Row 4:** Rest day · 20 calf raises · 10-minute walk after dinner · 30-second wall sit · No phone for an hour before bed

**Row 5:** 20 squats · 45-second plank · Stretch before bed · Walk with a friend · 15 minutes of any sport

## Step 4: Set the rules

1. Pick a length. Two weeks suits most people.
2. Cross off no more than three squares a day.
3. One line earns a small prize. A full board earns a bigger one.
4. You can swap one square you dislike.

## Prize ideas

- A new playlist or audiobook
- A guilt-free movie night
- New workout socks
- Coffee out with a friend

Avoid using food as the only prize, so exercise doesn''t become something you trade for treats.

## Make it social

Give everyone in the family or office a different board. The first to finish a line picks the weekend activity. Children often do better with squares like "10 star jumps" or "race to the mailbox".

## When you finish

Make a new board and change about a third of the squares. Raise the difficulty a little. If you want longer-term structure, use bingo as the weekly action inside a [12-week goal](/blog/12-week-goal-plan).

If you''re new to exercise, returning from an injury or managing a health condition, check with your doctor first.

Battle Board, planned for VOID OS, works this way. It will come with an exercise library that only suggests what you can do with the equipment you own.
', ARRAY['workout bingo','fitness']::text[], 'Make a workout bingo board that fits the equipment you own. Includes a ready-made 5x5 board, simple rules and ideas for prizes.', true, '2027-01-26T13:00:00Z'::timestamptz, '2027-01-26T13:00:00Z'::timestamptz),
('how-to-memorize-scripture', 'How to Memorize Scripture: A Simple Daily Plan', 'One verse a week, five minutes a day, and a review plan so you don''t lose it.', '📖', '<!-- void-os-cover:{"url":"/screens/dashboard.webp","alt":"VOID OS demonstration dashboard showing a King James Version verse above the daily widgets"} -->

"Thy word have I hid in mine heart, that I might not sin against thee." (Psalm 119:11, KJV)

Many of us want to know more Scripture by heart, and feel we have a bad memory. Usually the problem is the method. Reading a verse over and over feels like learning, but recalling it is what makes it stick.

This plan takes about five minutes a day.

## The seven-day plan for one verse

**Day 1: Understand it.** Read the whole chapter. Ask who is speaking, and to whom. A verse you understand is far easier to remember.

**Day 2: Break it up.** Split it into short phrases. Learn the first, then add the second, and so on. Say the reference before and after.

**Day 3: Say it from memory.** Try first, then look. Getting it wrong and correcting it is part of learning.

**Day 4: Write it.** Write it from memory, then check it word for word.

**Day 5: First letters only.** Write only the first letter of each word, and use those to say the verse.

**Day 6: Say it to someone.** Use a friend, your spouse or your kids. Saying it aloud shows you the weak spots.

**Day 7: Pray it.** Turn the words into a prayer. This is the point of it all.

## Don''t lose it: a review schedule

Without review, most verses fade. Space it out:

1. Every day for the first week
2. Once a week for the next month
3. Once a month after that

Keep the verses on cards in three piles: daily, weekly and monthly. When you get a verse right, move it along. When you miss it, move it back one pile.

## Five short verses to start with

These are from the King James Version:

- **Psalm 119:11:** "Thy word have I hid in mine heart, that I might not sin against thee."
- **Proverbs 16:3:** "Commit thy works unto the LORD, and thy thoughts shall be established."
- **Philippians 4:13:** "I can do all things through Christ which strengtheneth me."
- **1 Thessalonians 5:17:** "Pray without ceasing."
- **Psalm 56:3:** "What time I am afraid, I will trust in thee."

## Find five minutes

Attach it to something you already do. Over morning coffee, in the car, at the sink or on a walk all work well. An if-then sentence helps: "If I''m waiting for the kettle, then I''ll say my verse." There''s more on that in [the goals guide](/blog/new-year-goals-you-will-keep).

## When you miss a few days

Pick it up where you left off. This isn''t a test, and there''s grace for it. Say the verse you know best, then carry on with the new one.

## Learning with children

Keep it to one short verse, add hand motions, and make up a tune. Children often remember faster than the adults, which is good for everyone''s humility.

Word & Spirit, one of the first apps planned for VOID OS, is being designed for this kind of daily practice, using the King James Version. You can begin tonight with a card and a pen.
', ARRAY['scripture memory','faith']::text[], 'Memorize Scripture in about five minutes a day. A seven-day plan for one verse, a simple review schedule, and five short KJV verses to start.', true, '2027-01-28T13:00:00Z'::timestamptz, '2027-01-28T13:00:00Z'::timestamptz),
('5-minute-morning-planning', 'A 5-Minute Morning Planning Routine', 'Five questions that take five minutes and stop your inbox from planning the day for you.', '☀️', '<!-- void-os-cover:{"url":"/blog-art/flexible-time-blocking.webp","alt":"Editorial illustration of flexible time blocks and daily planning"} -->

If you don''t plan your day, your inbox will do it for you. You don''t need a two-hour morning routine to fix that. You need five minutes and five questions, before you open your messages.

## The five questions

**Minute 1: What''s fixed today?** Look at your calendar. Meetings, appointments and school pickup come first, because everything else has to fit around them.

**Minute 2: What''s overdue?** Choose one overdue item to finish or give a new date. Clearing one a day keeps the pile small.

**Minute 3: What are my three?** Choose three tasks that would make today a good day. Put the hardest one in your best hour.

**Minute 4: What have I been ignoring?** Think about your health, your faith, your mind and your people. Choose one tiny action, such as a ten-minute walk or a call to your brother.

**Minute 5: What could get in the way?** If there''s an obvious problem, make an if-then plan. "If the meeting runs late, then I''ll write the report at 2."

## A daily brief you can copy

- **Today''s fixed times:**
- **One overdue item:**
- **My three:**
- **One small thing for me:**
- **If this, then that:**
- **A verse or a line to carry:**

Print it, or keep it as a note and copy it each morning.

## An example

- **Fixed times:** 10:00 team call, 3:30 school pickup
- **One overdue item:** book the dentist
- **My three:** finish the budget draft, reply to Sam, order the printer ink
- **One small thing for me:** walk at lunch
- **If this, then that:** if the call runs long, then the ink waits until tomorrow
- **A line to carry:** "Commit thy works unto the LORD." (Proverbs 16:3, KJV)

## Make it stick

- Do it in the same place each morning, with your coffee.
- Do it before email. Once you''ve read your messages, you''re working on other people''s plans.
- Keep it to five minutes. If it grows to twenty, you''ll stop doing it.

## The two-minute evening version

If mornings are chaos, plan the night before. Write tomorrow''s three tasks and check your first appointment. In [one small study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411), writing a to-do list at bedtime helped healthy young adults fall asleep faster, so you may get a second benefit.

## What if the list is too long?

If choosing three feels impossible, the list needs a trim before the day does. Try the [20-minute to-do list reset](/blog/overwhelmed-by-your-to-do-list) first, then come back to this tomorrow.

![VOID OS demonstration of the Daily Brief with task priorities and progress](/screens/brief.webp)

Daily Brief, planned for VOID OS, will put this together for you from your tasks, your overdue items and the areas you''ve been neglecting. The paper version works today.
', ARRAY['morning routine','daily planning']::text[], 'Plan your day in five minutes with five quick questions. Includes a daily brief template you can copy and a two-minute evening version.', true, '2027-02-02T13:00:00Z'::timestamptz, '2027-02-02T13:00:00Z'::timestamptz),
('self-hosted-productivity-apps', 'Self-Hosted Productivity Apps: A Beginner''s Guide', 'What self-hosting means, what it costs, and the part nobody mentions: backups.', '🏠', '<!-- void-os-cover:{"url":"/blog-art/backup-restore.webp","alt":"Editorial illustration of storage and a verified backup and restore cycle"} -->

When you use most apps, your data lives on the company''s computers. With a self-hosted app, you install the software on space you control. Your notes, tasks and journal stay in your account.

It sounds technical. It can be, but it doesn''t have to be.

## Two ways to self-host

**Shared web hosting.** You rent a small space from a hosting company, the same way many people host a website. You upload the app, fill in a setup page and sign in. The hosting company looks after the machine.

**Your own server.** You run the app on a home computer or a rented server, often with a tool called Docker. You get more control and more apps to choose from, along with more to learn.

If you''ve ever installed WordPress, you can handle the first one.

## Why people do it

- **Ownership.** Nobody can raise the price or shut down your copy.
- **Privacy.** Fewer companies hold your personal details.
- **Cost.** One hosting plan can run several apps.
- **Control.** You decide when to update.

## What people forget

Self-hosting doesn''t make your data safe by itself. You take on a few jobs that a company used to do:

1. **Backups.** If you don''t have a copy somewhere else, you don''t have a backup. Automate it, and test restoring it once.
2. **Updates.** Old software is one of the easiest ways in for attackers. Install security fixes promptly.
3. **Passwords.** Use a long, unique one, and turn on two-step sign-in for your hosting account.
4. **HTTPS.** Your address should start with https. Most hosts include it for free.

If that list makes you tired, a hosted app may suit you better. That''s a perfectly good choice.

## What it costs

Basic shared hosting usually costs a few dollars a month. Watch for low first-term prices that go up at renewal. You may also want your own domain name, which is a yearly fee. Add the price of the app itself, if it isn''t free.

For a side-by-side look, see [Productivity Apps Without a Subscription](/blog/productivity-apps-without-a-subscription).

## Checklist for your first app

- Does it run on the kind of hosting I have?
- Is there a clear install guide with pictures?
- When was it last updated?
- Can I export everything?
- Does it work well on my phone?
- Is there somewhere to ask for help?

## Start with something low-risk

Don''t begin with your finances or your private journal. Try a to-do list or a recipe box. Use it for a month, practise a backup and an update, and then decide what to move next.

## How VOID OS will work

VOID OS is being designed for the first kind of self-hosting. The plan is that you upload it to basic web hosting, answer a few questions on a setup page and sign in, with no command line. You can read more about the idea in [What Is a Life OS?](/blog/what-is-a-life-os)
', ARRAY['self-hosted','data ownership']::text[], 'New to self-hosting? What it means, what it costs, the risks to plan for, and a checklist for choosing your first self-hosted productivity app.', true, '2027-02-04T13:00:00Z'::timestamptz, '2027-02-04T13:00:00Z'::timestamptz),
('what-is-byok-ai', 'What Is BYOK AI? Bring Your Own Key, Explained', 'How to use AI features without paying every app a separate monthly AI fee.', '🔑', '<!-- void-os-cover:{"url":"/blog-art/data-sovereignty.webp","alt":"Editorial illustration of protected data on a self-hosted server"} -->

BYOK stands for "bring your own key". In an app with BYOK AI, you connect your own account from an AI provider, such as OpenAI, Google or Anthropic. The app uses your account for its AI features, and the provider bills you directly.

## What''s a key?

An API key is a long string of letters and numbers. It works like a password that lets one piece of software use another on your behalf. You create it on the AI provider''s website and paste it into the app''s settings.

## BYOK or built-in AI?

**Built-in AI:** the app''s maker pays for the AI and adds it to your price, often as a monthly upgrade. There''s nothing to set up. You may hit usage limits.

**BYOK:** you pay the provider for what you use. There''s a little setup, and light use often costs very little. You can usually see exactly what you spent.

## A chat subscription isn''t the same thing

This catches a lot of people. Paying monthly for an AI chat app usually doesn''t include API use. The API is normally a separate account with its own billing, so check before you assume you''re covered.

## How to set it up

1. Create an account on the provider''s developer site.
2. Add a payment method, or use a free allowance if there is one.
3. **Set a monthly spending limit.** Do this before anything else.
4. Create a key, and name it after the app you''ll use it in.
5. Paste it into the app''s settings, and test it.

## How to stay safe

- Treat a key like a credit card number. Never post it, email it or put it in a screenshot.
- Use a separate key for each app, so you can cancel one without breaking the others.
- Check your usage once a month.
- If you think a key has leaked, delete it and make a new one.

Before you connect it, ask how the app stores your key. It should be stored on the server, encrypted, and never shown in full again.

## What about privacy?

BYOK doesn''t mean your words stay on your computer. When you use an AI feature, the text goes to the provider. Read how they handle API data, and think twice before sending health details, financial records or anything about other people.

A good app tells you what it sends, and works without AI if you''d rather not use it.

## Is it right for you?

BYOK is a good fit if you use AI a little in several apps, want to see your costs, or like choosing your provider. Built-in AI is a better fit if you want no setup and one predictable bill.

## How we''ll use it

![VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks](/screens/dashboard.webp)

VOID OS will use BYOK for its AI features, such as sorting a spoken [brain dump](/blog/how-to-do-a-brain-dump) into tasks. The plan is for everything else to work without a key. If you''re also deciding where to run your apps, read the [beginner''s guide to self-hosting](/blog/self-hosted-productivity-apps).
', ARRAY['BYOK','AI']::text[], 'BYOK AI means you connect your own AI account to an app and pay the provider directly. How it works, what it costs and how to stay safe.', true, '2027-02-09T13:00:00Z'::timestamptz, '2027-02-09T13:00:00Z'::timestamptz),
('voice-to-do-list', 'How to Turn Voice Notes Into a To-Do List', 'Talking is faster than typing. The trick is what happens after you stop talking.', '🎙️', '<!-- void-os-cover:{"url":"/blog-art/work-personal.webp","alt":"Editorial illustration of organizing personal and work commitments"} -->

Your best reminders show up when your hands are full. You''re driving, cooking, or carrying a sleeping toddler. Talking is the quickest way to catch them.

The trouble comes later. A phone full of voice notes nobody has listened to isn''t a to-do list. Here''s how to close that gap.

## Way 1: Your phone''s assistant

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

"Split this into separate to-do items. Start each one with a verb. Mark each as personal or work. If I gave a date, include it. If something is unclear, ask me and don''t guess."

**Best for:** clearing your whole head at once.

**Weak spot:** AI makes mistakes, so always check the list. Remember that your words go to the AI provider, so leave out private details about other people.

## What to say so it works

- **Start with a verb.** "Book the dentist" beats "dentist".
- **Say the date out loud.** "By Friday" gives it something to work with.
- **Pause between items.** It makes splitting much easier.
- **Say which part of life it''s for.** "For work, set up the new laptop."

## An example

You say: "Okay, clean the house before Saturday, and for work I need to configure a computer for the new person, and oh, we''re out of dog food."

You should end up with:

- Personal: clean the house, by Saturday
- Work: configure a computer for the new hire
- Buy: dog food

## The habit that makes it work

Capture means nothing without review. Once a day, open the list, fix the mistakes, delete what doesn''t matter, and give the rest a home. Your [morning planning routine](/blog/5-minute-morning-planning) is a good time for it. If you''ve never sorted a big messy list before, read [how to do a brain dump](/blog/how-to-do-a-brain-dump) first.

## Please don''t fiddle while driving

Use hands-free only, and pull over if it needs your eyes. No task is worth it.

## What we''re building

![VOID OS demonstration dashboard showing life-area progress, a Brain Dump input and daily tasks](/screens/dashboard.webp)

Brain Dump is the main feature planned for VOID OS. You''ll tap the mic, say everything on your mind, and get separate tasks sorted into your personal and work lists. You check the list before anything is saved. It''s the third way above, without the copying and pasting.
', ARRAY['voice notes','to-do list']::text[], 'Capture tasks by voice and turn them into a clean to-do list. Three ways to do it, what to say so it works, and how to sort it all after.', true, '2027-02-11T13:00:00Z'::timestamptz, '2027-02-11T13:00:00Z'::timestamptz)
on conflict (slug) do nothing;

commit;
