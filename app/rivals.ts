// SAMPLE leaderboard. There is no server, so these ten people are made up. They "train" on a seeded
// schedule, so the board still moves every 4 hours while the app is closed. Same inputs, same numbers.
// The UI says "sample" wherever they show up.

import { todayStr } from './workoutPlan';
import { resetXp } from './xp';

export interface Rival {
  id: string;
  name: string;
  avatarColor: string; // flat Tailwind background class
  title: string;       // one-line bio
  achievement: string; // one of the names in achievements.ts
  streak: number;
  head: number;        // XP they already have on your first day
  rate: number;        // average XP on a day they train
  rest: number;        // chance of taking a day off (0..1)
  power: number; time: number; discipline: number;
  weekPattern: number[];
  statsVisible: boolean;
}

export const RIVALS: Rival[] = [
  { id: 'marcus',  name: 'marcus_t',    avatarColor: 'bg-stone-600',  title: 'Trains at the park before work',      achievement: 'Triple Digits',   streak: 120, head: 13500, rate: 270, rest: 0.1,  power: 92, time: 88, discipline: 95, weekPattern: [70, 85, 60, 95, 100, 80, 90], statsVisible: true },
  { id: 'priya',   name: 'Priya K',     avatarColor: 'bg-zinc-600',   title: 'Working on a clean pike push-up',     achievement: 'Thirty Days',     streak: 84,  head: 10200, rate: 255, rest: 0.12, power: 80, time: 75, discipline: 85, weekPattern: [60, 70, 90, 50, 80, 95, 70], statsVisible: true },
  { id: 'dan',     name: 'dan_pullups', avatarColor: 'bg-neutral-600', title: 'Three sessions a week, no more',     achievement: 'Two Hundred',     streak: 56,  head: 8400,  rate: 235, rest: 0.12, power: 70, time: 65, discipline: 78, weekPattern: [50, 60, 70, 65, 80, 55, 75], statsVisible: true },
  { id: 'lena',    name: 'Lena W.',     avatarColor: 'bg-stone-500',  title: 'Back after a year off',               achievement: 'Seven in a Row',  streak: 19,  head: 5600,  rate: 210, rest: 0.15, power: 55, time: 60, discipline: 50, weekPattern: [40, 55, 30, 60, 45, 50, 35], statsVisible: false },
  { id: 'tomasz',  name: 'tomasz88',    avatarColor: 'bg-zinc-500',   title: 'Planks while the kettle boils',       achievement: 'Plank Tax',       streak: 33,  head: 3900,  rate: 185, rest: 0.15, power: 62, time: 58, discipline: 70, weekPattern: [55, 65, 40, 70, 60, 75, 50], statsVisible: true },
  { id: 'ayo',     name: 'Ayo',         avatarColor: 'bg-neutral-500', title: 'Short sessions, every day',          achievement: 'Regular',         streak: 21,  head: 2600,  rate: 160, rest: 0.18, power: 48, time: 70, discipline: 66, weekPattern: [30, 50, 60, 45, 55, 40, 65], statsVisible: true },
  { id: 'sofia',   name: 'sofia.r',     avatarColor: 'bg-stone-700',  title: 'Mornings only',                       achievement: 'Before the Pigeons', streak: 12, head: 1500, rate: 135, rest: 0.2,  power: 44, time: 52, discipline: 58, weekPattern: [35, 40, 55, 30, 50, 45, 25], statsVisible: false },
  { id: 'jkim',    name: 'jkim',        avatarColor: 'bg-zinc-700',   title: 'Does it after the kids are asleep',   achievement: 'Last Light',      streak: 9,   head: 800,   rate: 110, rest: 0.22, power: 38, time: 40, discipline: 45, weekPattern: [20, 35, 45, 30, 25, 40, 30], statsVisible: true },
  { id: 'mike',    name: 'Big Mike',    avatarColor: 'bg-neutral-700', title: 'Started in October',                 achievement: 'Every Last Set',  streak: 6,   head: 350,   rate: 90,  rest: 0.25, power: 30, time: 34, discipline: 40, weekPattern: [25, 30, 20, 35, 30, 15, 20], statsVisible: true },
  { id: 'hana',    name: 'hana_t',      avatarColor: 'bg-stone-800',  title: 'Just getting going',                  achievement: 'First Day',       streak: 3,   head: 120,   rate: 70,  rest: 0.3,  power: 22, time: 25, discipline: 30, weekPattern: [15, 20, 10, 25, 0, 20, 10], statsVisible: false },
];

// ---- small seeded random generator ----
export const hashStr = (s: string) => {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
};
export const mulberry32 = (a: number) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const epochDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
};

// XP a rival earns on one calendar day
const dayGain = (r: Rival, day: number) => {
  const rnd = mulberry32(hashStr(`${r.id}:${day}`));
  if (rnd() < r.rest) return 0;
  return r.rate * (0.4 + 1.2 * rnd());
};

// share of a day's XP that lands in each 4-hour block (more in the evening)
export const BLOCK_WEIGHTS = [0.02, 0.1, 0.18, 0.22, 0.3, 0.18];

const isoOfEpoch = (d: number) => new Date(d * 86400000).toISOString().slice(0, 10);

// A rival's XP at the very start of `endIso` (counts every day before it), with the yearly rank drop applied.
// Use this for "final standings" of a week or a season: it never applies the reset that happens ON endIso.
export function rivalXpBefore(r: Rival, startIso: string, endIso: string): number {
  const start = epochDay(startIso);
  const end = epochDay(endIso);
  let xp = r.head;
  for (let d = start; d < end; d++) {
    if (d > start && isoOfEpoch(d).slice(5) === '01-01') xp = resetXp(xp);
    xp += dayGain(r, d);
  }
  return Math.round(xp);
}

// A rival's XP at `now`, counting from the day you started
export function rivalXp(r: Rival, startIso: string, now: Date): number {
  const todayIso = todayStr(now);
  const start = epochDay(startIso);
  const today = epochDay(todayIso);
  let xp = rivalXpBefore(r, startIso, todayIso);
  if (today >= start) {
    if (today > start && todayIso.slice(5) === '01-01') xp = resetXp(xp);
    const done = Math.min(6, Math.floor(now.getHours() / 4));
    let frac = 0;
    for (let i = 0; i < done; i++) frac += BLOCK_WEIGHTS[i];
    xp += dayGain(r, today) * frac;
  }
  return Math.round(xp);
}

// "4h 12m" until the next 4-hour update
export function refreshIn(now: Date): string {
  const nextHour = (Math.floor(now.getHours() / 4) + 1) * 4;
  const mins = nextHour * 60 - (now.getHours() * 60 + now.getMinutes());
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}
