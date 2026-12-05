# MyFit: what is in the app

Everything is saved in the browser (`localStorage`, key `fittrack_save`). There is no backend, so streaks, XP and achievements live on one device, and the leaderboard is made-up sample data. Old saves are migrated on load.

Run it with `npm install` and `npm run dev`. Tests: `npx tsx tests/xp.test.ts` (also `progress`, `ach`, `quests`).

## Look
Light concrete and chalk with one stencil-paint orange and dark ink for text. The palette is defined once in `app/globals.css`: it replaces Tailwind's colour scales, and the gray and stone scales run in reverse (gray-900 is the cream page, gray-800 a white card). Headings use Big Shoulders Stencil, body text Barlow. No gradients, glows or dark backgrounds.

## Install as an app (PWA)
`app/manifest.ts` (name, colours, standalone display), icons in `public/icons/`, and `public/sw.js`, registered by `app/RegisterSW.tsx` in production builds only. The service worker keeps the app shell and static files so it opens offline; exercise videos still need a connection. Settings > App has an Install button (Android/Chrome) and iPhone instructions (Share > Add to Home Screen). Bump `VERSION` in `sw.js` when you want everyone to drop old cached files.

## Workout
- Pike, diamond and wide push-up videos (`public/exercises/*.webm` + `.mp4` + `*-poster.webp`). Plank is a still image with a countdown ring. A small "MyFit" badge covers the watermark on the videos.
- Guided workout (Workouts tab): pike, diamond, wide, plank, repeated for each round. Resumes where you stopped. The video plays one rep at a time; tap Done after the last rep. Rest timer with pause, +10s and skip, a 3-2-1 beep, and sound, vibration and auto-rest settings. Keeps the screen on.
- Plan (`app/workoutPlan.ts`): wide push-ups start at 10 reps, +5 for every extra 20 max push-ups (cap 50), never more than about 70% of your max. Pike and diamond are 20% lower. Plank hold is 30 s plus 10 s per 20 max, rounded to 5 s.
- Training background changes it: Just starting = 3 sets, 20s/75s rest, reps x0.6. Some experience = 4 sets, 10s/45s, x0.85. Advanced = 5 sets, 10s/30s, x1.0.
- Rest days: pick up to 2 weekdays in Settings. They never break the streak.
- Level up: +2 sets per exercise every day, 2 days, 4 days or week (Settings), only after a finished workout, max 10 sets.

## Calendar
Real month with correct weekdays. Red = trained, blue = rest day, dashed = today, red outline = missed. History is recorded from first use; earlier days show sample data.

## Streaks and shields (`app/progress.ts`)
- A day counts when 50% of its sets are done. Rest days neither break nor add to the streak.
- Streak Shield (shop, 400 chalk, hold up to 3) is used automatically on a missed training day.
- If a shield was used or the streak ended while you were away, a short notice shows once on the next visit. There is no daily claim screen.

## XP, levels, ranks (`app/xp.ts`)
- XP: 10 per set, +50 for a full day, +10 per streak day (max +100) on a trained day, plus goal XP.
- Level 0 to 100 from lifetime XP (level n costs 200 + 15n).
- Rank comes from this year's XP: Rookie 0, Regular 2,500, Park Local 8,000, Bar Rat 20,000, Veteran 40,000, Lifer 70,000.
- On Dec 31 everyone drops three ranks to that rank's XP floor (never below Rookie). Level stays. Past years are listed under Profile > Achievements.

## Goals (`app/quests.ts`, `app/GoalsCard.tsx`)
3 daily goals (1 easy, 2 harder) and 3 weekly ones. Targets scale with your plan. Tap Claim when one is done: XP plus a little chalk. Nothing pops up.

## Chalk and the shop
Chalk is the one currency: 10 per set you log, plus goals. It is called chalk because lifters rub it on their hands before a set, so it is the small thing every session runs on. About explains this in the app. It buys the Streak Shield, the Chalk Ring around your avatar and the Stencil Tag on the leaderboard.

## Achievements (`app/achievements.ts`)
Fifteen, each earned once: First Day, Every Last Set, Seven in a Row, Thirty Days, Triple Digits, Clean Week, Regular, Two Hundred, A Thousand Reps, Ten Thousand, Plank Tax, Before the Pigeons, Last Light, Close Call, Level 10. They pay nothing. A small strip appears at the top when one lands (or one line if several land together). That strip is the only pop-up in the app besides the away notice.

## Leaderboard (`app/rivals.ts`)
Ten made-up people plus you, labelled "sample" on the board and in each row. They gain XP on a seeded schedule every 4 hours, so the board moves while the app is closed. You show up once you have XP this year.

## Where to change things
| What | File |
|---|---|
| Reps, sets, rest by level, level-up cap | `app/workoutPlan.ts` |
| Streak rule, shield price and cap | `app/progress.ts` |
| XP values, level curve, rank names and thresholds, yearly drop | `app/xp.ts` |
| Sample people, head start, pace | `app/rivals.ts` |
| Goals pool and rewards | `app/quests.ts` |
| The 15 achievements and their jokes | `app/achievements.ts` |
| Colours, fonts, headings | `app/globals.css`, `app/layout.tsx` |
| Install / offline behaviour | `app/manifest.ts`, `public/sw.js`, `app/InstallApp.tsx` |
| Page title and description | `app/layout.tsx` |
