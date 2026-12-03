# MyFit

Bodyweight workout tracker. It builds a plan from your max push-ups, walks you through the workout and keeps count of your streak.

Live at https://myfit.us.ci

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The main screen is `app/page.tsx`.

Progress is saved in the browser (`localStorage`). There is no server, so the leaderboard is sample data. See `FEATURES.md` for what is in the app and where to change things.

Tests: `npx tsx tests/xp.test.ts` (also `progress`, `ach`, `quests`).
