// Achievements. Fifteen of them, each earned once. Plain data and plain functions.
// Nothing here pays out currency: an achievement is a line on the wall, not a transaction.

import type { Lifetime } from './progress';

export type IconKey = 'Flame' | 'Dumbbell' | 'Calendar' | 'Zap' | 'Timer' | 'Shield' | 'Sunrise' | 'Moon' | 'Target' | 'Trophy';

// what we know about the user, used to measure progress
export interface AchContext {
  lifetime: Lifetime;
  today: { trained: boolean; full: boolean; minutes: number; reps: number; hold: number };
  bestStreak: number;
  ageDays: number;
  level: number;          // 0..100
  rankIdx: number;        // -1 = unranked
}

export const fmtMinutes = (m: number) => {
  const total = Math.round(m);
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const r = total % 60;
  return r ? `${h} hr ${r} min` : `${h} hr`;
};
const count = (n: number, one: string, many = one + 's') => `${Math.floor(n).toLocaleString('en-US')} ${n === 1 ? one : many}`;

export interface Achievement {
  id: string;
  name: string;
  desc: string;                         // what you have to do
  joke: string;                         // one line, shown on the list
  icon: IconKey;
  // progress toward it, for the bar. Left out for things that happen at a moment (early/late sets).
  progress?: (c: AchContext) => { value: number; target: number; label: string };
  // earned as soon as this is true. Without it, the app awards it when the event happens.
  check?: (c: AchContext) => boolean;
}

const workouts = (c: AchContext) => c.lifetime.days + (c.today.trained ? 1 : 0);
const fullDays = (c: AchContext) => c.lifetime.full + (c.today.full ? 1 : 0);
const totalReps = (c: AchContext) => c.lifetime.reps + c.today.reps;
const plankMinutes = (c: AchContext) => (c.lifetime.hold + c.today.hold) / 60;

const toward = (value: number, target: number, label: (v: number) => string) => {
  const v = Math.min(value, target);
  return { value: v, target, label: `${label(v)} / ${label(target)}` };
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-workout', name: 'First Day', icon: 'Target',
    desc: 'Finish your first workout.',
    joke: 'The hard one. Everything after this is repeating yourself.',
    check: (c) => workouts(c) >= 1,
  },
  {
    id: 'every-set', name: 'Every Last Set', icon: 'Dumbbell',
    desc: 'Tick off every set in a single day.',
    joke: 'Yes, including the plank.',
    check: (c) => fullDays(c) >= 1,
  },
  {
    id: 'streak-7', name: 'Seven in a Row', icon: 'Flame',
    desc: 'Train seven days running. Rest days don\u2019t break it.',
    joke: 'One week. The floor is starting to recognise you.',
    progress: (c) => toward(c.bestStreak, 7, (v) => count(v, 'day')),
    check: (c) => c.bestStreak >= 7,
  },
  {
    id: 'streak-30', name: 'Thirty Days', icon: 'Flame',
    desc: 'A 30 day streak.',
    joke: 'Your downstairs neighbour has questions.',
    progress: (c) => toward(c.bestStreak, 30, (v) => count(v, 'day')),
    check: (c) => c.bestStreak >= 30,
  },
  {
    id: 'streak-100', name: 'Triple Digits', icon: 'Flame',
    desc: 'A 100 day streak.',
    joke: 'Photograph the calendar. Nobody will believe you otherwise.',
    progress: (c) => toward(c.bestStreak, 100, (v) => count(v, 'day')),
    check: (c) => c.bestStreak >= 100,
  },
  {
    id: 'clean-week', name: 'Clean Week', icon: 'Calendar',
    desc: 'Train on every scheduled day of one week.',
    joke: 'No negotiating with yourself on Wednesday.',
    check: (c) => c.lifetime.perfectWeeks >= 1,
  },
  {
    id: 'workouts-25', name: 'Regular', icon: 'Calendar',
    desc: 'Train on 25 different days.',
    joke: 'The mat has stopped asking who you are.',
    progress: (c) => toward(workouts(c), 25, (v) => count(v, 'workout')),
    check: (c) => workouts(c) >= 25,
  },
  {
    id: 'workouts-200', name: 'Two Hundred', icon: 'Trophy',
    desc: 'Train on 200 different days.',
    joke: 'Some people take a gap year. You took a rep year.',
    progress: (c) => toward(workouts(c), 200, (v) => count(v, 'workout')),
    check: (c) => workouts(c) >= 200,
  },
  {
    id: 'reps-1000', name: 'A Thousand Reps', icon: 'Zap',
    desc: 'Log 1,000 reps in total.',
    joke: 'Count them again if you don\u2019t believe it.',
    progress: (c) => toward(totalReps(c), 1000, (v) => count(v, 'rep')),
    check: (c) => totalReps(c) >= 1000,
  },
  {
    id: 'reps-10000', name: 'Ten Thousand', icon: 'Zap',
    desc: 'Log 10,000 reps in total.',
    joke: 'The floor owes you rent.',
    progress: (c) => toward(totalReps(c), 10000, (v) => count(v, 'rep')),
    check: (c) => totalReps(c) >= 10000,
  },
  {
    id: 'plank-tax', name: 'Plank Tax', icon: 'Timer',
    desc: 'Hold planks for 10 minutes in total.',
    joke: 'Paid in instalments, mostly while staring at a skirting board.',
    progress: (c) => toward(plankMinutes(c), 10, (v) => fmtMinutes(v)),
    check: (c) => plankMinutes(c) >= 10,
  },
  {
    id: 'early-bird', name: 'Before the Pigeons', icon: 'Sunrise',
    desc: 'Log a set before 7 AM.',
    joke: 'Nobody saw it. It still counts.',
  },
  {
    id: 'night-owl', name: 'Last Light', icon: 'Moon',
    desc: 'Log a set after 10 PM.',
    joke: 'Sleep was an option and you passed.',
  },
  {
    id: 'close-call', name: 'Close Call', icon: 'Shield',
    desc: 'Let a Streak Shield save your streak.',
    joke: 'Someone missed a day. We won\u2019t say who.',
  },
  {
    id: 'level-10', name: 'Level 10', icon: 'Trophy',
    desc: 'Reach level 10.',
    joke: 'Same body, bigger number.',
    progress: (c) => toward(c.level, 10, (v) => `level ${Math.floor(v)}`),
    check: (c) => c.level >= 10,
  },
];

// ---------- earning ----------
export interface Unlock { id: string; title: string }
export type AchMap = Record<string, string[]>; // id -> date earned

export const isEarned = (ach: AchMap, id: string) => !!(ach[id] && ach[id].length);

// everything whose condition is now true and that is not on the wall yet
export function newUnlocks(ach: AchMap, ctx: AchContext): Unlock[] {
  return ACHIEVEMENTS
    .filter((a) => a.check && !isEarned(ach, a.id) && a.check(ctx))
    .map((a) => ({ id: a.id, title: a.name }));
}

// achievements that are awarded by an event (an early set, a shield doing its job)
export function eventUnlock(ach: AchMap, id: string): Unlock | null {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a || a.check || isEarned(ach, id)) return null;
  return { id, title: a.name };
}

// ---------- summaries for the UI ----------
export const TOTAL = ACHIEVEMENTS.length;

export const countEarned = (ach: AchMap) => ACHIEVEMENTS.filter((a) => isEarned(ach, a.id)).length;

// most recently earned first (ties: later in the list first)
export function recentlyEarned(ach: AchMap, limit = 3): Achievement[] {
  return ACHIEVEMENTS
    .map((a, i) => ({ a, i, date: isEarned(ach, a.id) ? ach[a.id][ach[a.id].length - 1] : '' }))
    .filter((x) => x.date)
    .sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : y.i - x.i))
    .slice(0, limit)
    .map((x) => x.a);
}

// shown next to your name on the leaderboard: the last one in the list that you own
export function topAchievement(ach: AchMap): string | null {
  const owned = ACHIEVEMENTS.filter((a) => isEarned(ach, a.id));
  return owned.length ? owned[owned.length - 1].name : null;
}
