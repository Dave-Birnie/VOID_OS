# VOID OS: Life OS Plan

_Planning document, 2026-12-22. Nothing here is built yet unless it says "exists today"._

- **Decided** = Dave's call from the planning session.
- **Proposed** = a suggested default, open to change.

## 1. The idea (decided)

VOID OS is a personal Life OS: a dashboard plus 10–15 apps people use every day.
Using the apps earns XP in five areas of life, so people can see where they're
growing, where they're struggling and what needs attention.

- It is **not** a game character or character sheet. It's your own life.
- It's based on FamilyLock, which Dave has used daily for about a year.
- It will be sold through Kickstarter, aiming for roughly $1,000 to a couple of
  thousand dollars. voidos.io already has 8 people registered.

## 2. The five areas (decided)

| Area | Replaces in today's code | Covers |
|---|---|---|
| **Mind** | Mind | Learning, reflection, journaling |
| **Health** | Strength | Exercise, food, sleep |
| **Vocation** | Work | Job, business, money |
| **Faith** | Spiritual | Scripture, prayer, church |
| **Discipline** | Focus | Planning, goals, habits, follow-through |

- **Relationships (today's "Love") is dropped for now.** No app feeds it, and nobody
  wants to log phone calls. It can come back if the right app turns up.
- **Wealth is not an area.** It would only have one app, so money feeds Vocation.

## 3. How XP works

**Decided**
- Each area levels up on its own.
- One app can feed more than one area: a main area, plus a smaller share to a second.
- Each area shows two things:
  - **Level**: lifetime XP. It only goes up.
  - **Momentum**: recent activity. It fades when an area is ignored.

**Proposed starting rules**

| Rule | Starting value |
|---|---|
| Finish a normal task | 10 XP to its main area |
| Finish a high-priority or focus task | 20 XP |
| Secondary area | 30% of the main XP |
| Main and secondary are the same area | Main XP only, no double count |
| Momentum window | Last 14 days, shown as 0–100 |
| Daily limit | A cap per area, so XP can't be farmed |
| Undo a completed task | Its XP is removed too |

**One shared XP record.** FamilyLock's apps each keep their own XP, so nothing adds
up. In VOID OS every app writes to one shared XP log (who, which app, which item, which
area, how much, when). The server awards the XP, never the browser, and each item can
only pay out once.

## 4. Apps

### Build first (decided)

| App | What it is | Main XP | Secondary |
|---|---|---|---|
| **Daily Ops** (may be renamed) | Personal to-do list | Chosen per task | Discipline |
| **Field Base** | Work Kanban board with a daily Focus star | Vocation | Discipline |

### The rest of the lineup (proposed, 13 in total)

| App | Main XP | Secondary |
|---|---|---|
| Battle Board (health, decided) | Health | Discipline |
| Health Tracker (new to VOID OS) | Health | Discipline |
| Mess Hall (the cookbook, plus meal planning) | Health | Discipline |
| Word & Spirit | Faith | Mind |
| Habit Forge | Chosen per habit | Discipline |
| North Star (goals) | Chosen per goal | Discipline |
| The Campaign (12-week sprint) | Chosen per goal | Discipline |
| Focus (timer) | Discipline | Vocation |
| The Bunker (private journal) | Mind | none |
| Debrief (end-of-day review) | Mind | Discipline |
| Money Ops | Vocation | Discipline |

**Proposed merges:** Quest Log into Daily Ops, Horizon into North Star, Command Brief
into the dashboard. BrainStorm is an optional extra.

## 5. Dashboard

**Decided**
- **Top of the page:** a welcome message with a Bible verse. Anyone who'd rather not
  see verses can turn them off and use inspirational quotes instead.
- **Verses and quotes respond to your areas.** If Health is slipping, you get
  encouragement that fits.
- **The five areas are a widget**, not fixed at the top. Put it anywhere.
- **Fully customizable layout, like 3amCEO:** move widgets, make them wider or taller,
  and add empty spaces.
- **An app store** to add more apps, which bring their own widgets.

**What exists today**

| Piece | VOID OS now | Work needed |
|---|---|---|
| Widget layout | Drag, reorder, hide | Bring over resizing and spacers from 3amCEO |
| Page sections | Quick actions, referrals and apps are fixed | Make them movable widgets |
| Verses and quotes | 12 of each, daily rotation, on/off switches, admin editor | Tag by area, choose by Momentum, add many more |
| Life Stats widget | Six areas, placeholder values | Five areas, real Level and Momentum |
| App store | Install and remove | Offer each app's widgets |

FamilyLock already picks its daily verse from your weakest stat, so that logic can be
used as the model.

## 6. Widgets

**First set**

| Widget | What it does | From |
|---|---|---|
| **Brain Dump** (headline) | Talk, and it sorts everything for you | Decided |
| **Daily Focus** | Shows the items starred for focus in Field Base | Decided |
| **Life Areas** | The five areas with Level and Momentum | Decided |
| **Today's To-Dos** | Today's Daily Ops tasks, tickable | Proposed |

**Later, modelled on 3amCEO widgets (proposed):** focus and streak, habits with
check-off, goal progress, money goal tracker, recent sessions.

### Brain Dump

Example: _"Clean the house and configure a computer for a coworker"_ becomes two items.

1. Tap the mic and talk (or type).
2. AI splits it into separate items.
3. Each item goes to the right app: personal to Daily Ops, work to Field Base.
4. Each item gets its area, so its XP is ready to go.
5. You review the list, fix anything, then save.

FamilyLock's version already does steps 1, 2, 3 and 5. Step 4 is new. FamilyLock's work
rules are written for one workplace, so VOID OS needs each user to describe their own.

## 7. Build order (proposed)

1. **Foundation:** rename to five areas, shared XP log, Level and Momentum.
2. **Daily Ops**, then **Field Base**, both earning XP.
3. **Dashboard:** resizing, spacers, welcome message, first widgets.
4. **Brain Dump.**
5. **Kickstarter demo:** talk to Brain Dump, watch tasks sort themselves, finish one,
   see an area level up.
6. **More apps**, starting with Battle Board, Mess Hall and Word & Spirit.

## 8. Still to decide

1. **Which tiers get Brain Dump?** It needs AI, but the Master Plan only includes AI
   code from the $999 tier up. _Suggestion: include Brain Dump in every tier that gets
   app code, with buyers using their own AI key._
2. **Tier app counts.** The Master Plan promises 15 apps at $2,500, and this lineup has
   13. Either add two apps or change the tier.
3. **Kickstarter goal.** The Master Plan says $500; the target discussed is $1,000 or more.
4. **Where do family and household tasks go** without a Relationships area?
   _Suggestion: Discipline by default, changeable per task._
5. **A new name for Daily Ops?**
6. **Confirm the XP numbers** in section 3 and the lineup in section 4.
