import assert from 'node:assert/strict';
import { ACHIEVEMENTS, TOTAL, newUnlocks, eventUnlock, countEarned, recentlyEarned, topAchievement, fmtMinutes, AchContext, AchMap } from '../app/achievements';
import { EMPTY_LIFETIME } from '../app/progress';
let n = 0; const ok = (name: string, fn: () => void) => { fn(); n++; console.log('ok -', name); };
const ctx = (o: Partial<AchContext> = {}): AchContext => ({ lifetime: { ...EMPTY_LIFETIME }, today: { trained: false, full: false, minutes: 0, reps: 0, hold: 0 }, bestStreak: 0, ageDays: 0, level: 0, rankIdx: -1, ...o });
const ids = (u: { id: string }[]) => u.map((x) => x.id).sort();

ok('there are 15 achievements, each with a unique id, a name and a one-line joke', () => {
  assert.equal(TOTAL, 15);
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, 15);
  for (const a of ACHIEVEMENTS) { assert.ok(a.name.length > 0 && a.desc.length > 0 && a.joke.length > 0, a.id); assert.ok(!/[\u2014\u2013]/.test(a.name + a.desc + a.joke), `no dashes in ${a.id}`); }
});
ok('fresh user: nothing is earned', () => assert.equal(newUnlocks({}, ctx()).length, 0));
ok('first workout today earns First Day', () => {
  assert.deepEqual(ids(newUnlocks({}, ctx({ today: { trained: true, full: false, minutes: 10, reps: 20, hold: 0 } }))), ['first-workout']);
});
ok('a full first day earns First Day and Every Last Set', () => {
  assert.deepEqual(ids(newUnlocks({}, ctx({ today: { trained: true, full: true, minutes: 20, reps: 60, hold: 30 } }))), ['every-set', 'first-workout']);
});
ok('streaks: 7 earns one, 30 earns two, 100 earns all three', () => {
  assert.deepEqual(ids(newUnlocks({ 'first-workout': ['d'] }, ctx({ bestStreak: 7 }))), ['streak-7']);
  assert.deepEqual(ids(newUnlocks({ 'first-workout': ['d'] }, ctx({ bestStreak: 30 }))), ['streak-30', 'streak-7']);
  assert.deepEqual(ids(newUnlocks({ 'first-workout': ['d'] }, ctx({ bestStreak: 100 }))), ['streak-100', 'streak-30', 'streak-7']);
});
ok('totals: reps, plank minutes and workouts include today', () => {
  const u = newUnlocks({}, ctx({ lifetime: { ...EMPTY_LIFETIME, days: 24, reps: 950, hold: 9 * 60 }, today: { trained: true, full: false, minutes: 5, reps: 50, hold: 60 } }));
  assert.deepEqual(ids(u), ['first-workout', 'plank-tax', 'reps-1000', 'workouts-25']);
});
ok('clean week and level 10', () => {
  assert.deepEqual(ids(newUnlocks({ 'first-workout': ['d'] }, ctx({ lifetime: { ...EMPTY_LIFETIME, days: 1, perfectWeeks: 1 }, level: 10 }))), ['clean-week', 'level-10']);
});
ok('idempotent: what is already on the wall never repeats', () => {
  const c = ctx({ bestStreak: 30, lifetime: { ...EMPTY_LIFETIME, days: 30 } });
  const first = newUnlocks({}, c);
  const wall: AchMap = {}; first.forEach((u) => { wall[u.id] = ['2026-01-01']; });
  assert.equal(newUnlocks(wall, c).length, 0);
});
ok('event achievements are never awarded by newUnlocks', () => {
  const all = newUnlocks({}, ctx({ bestStreak: 999, level: 100, lifetime: { ...EMPTY_LIFETIME, days: 999, full: 9, reps: 99999, hold: 99999, perfectWeeks: 9 } }));
  assert.ok(!all.some((u) => ['early-bird', 'night-owl', 'close-call'].includes(u.id)));
  assert.equal(all.length, 12);
});
ok('event achievements come from eventUnlock, once', () => {
  assert.equal(eventUnlock({}, 'early-bird')!.title, 'Before the Pigeons');
  assert.equal(eventUnlock({ 'early-bird': ['x'] }, 'early-bird'), null);
  assert.equal(eventUnlock({}, 'streak-7'), null);   // that one has a condition
  assert.equal(eventUnlock({}, 'nope'), null);
});
ok('progress bars stop at the target', () => {
  const a = ACHIEVEMENTS.find((x) => x.id === 'reps-1000')!;
  const p = a.progress!(ctx({ lifetime: { ...EMPTY_LIFETIME, reps: 4000 } }));
  assert.equal(p.value, 1000); assert.equal(p.label, '1,000 reps / 1,000 reps');
});
ok('old saves: unknown ids are ignored, known ones still count', () => {
  const wall: AchMap = { 'beast-2026-03': ['d'], 'time': ['a', 'b'], 'early-bird': ['2026-02-01'] };
  assert.equal(countEarned(wall), 1);
  assert.equal(topAchievement(wall), 'Before the Pigeons');
  assert.equal(topAchievement({}), null);
});
ok('recentlyEarned is newest first', () => {
  const wall: AchMap = { 'first-workout': ['2026-01-01'], 'streak-7': ['2026-01-09'], 'early-bird': ['2026-01-05'] };
  assert.deepEqual(recentlyEarned(wall, 2).map((a) => a.id), ['streak-7', 'early-bird']);
});
ok('fmtMinutes', () => { assert.equal(fmtMinutes(45), '45 min'); assert.equal(fmtMinutes(60), '1 hr'); assert.equal(fmtMinutes(135), '2 hr 15 min'); });
console.log(`\n${n} passed`);
