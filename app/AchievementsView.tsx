"use client";

import React from 'react';
import { Flame, Dumbbell, Calendar, Zap, Timer, Shield, Sunrise, Moon, Target, Trophy, Check } from 'lucide-react';
import { ACHIEVEMENTS, TOTAL, countEarned, isEarned, recentlyEarned, AchContext, AchMap, IconKey } from './achievements';
import { RANKS } from './xp';

const ICONS: Record<IconKey, React.ComponentType<{ size?: number; className?: string }>> = {
  Flame, Dumbbell, Calendar, Zap, Timer, Shield, Sunrise, Moon, Target, Trophy,
};

interface Props {
  ach: AchMap;
  ctx: AchContext;
  seasons?: { year: number; finalXp: number; rank: number }[];
}

const fmtDate = (iso?: string) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '');

// Four tally strokes and a slash through them, the way you'd count on a wall.
function Tally({ n }: { n: number }) {
  const groups = Math.floor(n / 5);
  const rest = n % 5;
  const stroke = 'inline-block w-[2px] h-4 bg-stone-300 rounded-sm';
  return (
    <span className="flex items-center gap-2" aria-hidden>
      {Array.from({ length: groups }, (_, g) => (
        <span key={g} className="relative flex gap-[3px]">
          {[0, 1, 2, 3].map((i) => <span key={i} className={stroke} />)}
          <span className="absolute left-[-2px] right-[-2px] top-1/2 h-[2px] bg-stone-300 -rotate-[24deg]" />
        </span>
      ))}
      {rest > 0 && <span className="flex gap-[3px]">{Array.from({ length: rest }, (_, i) => <span key={i} className={stroke} />)}</span>}
    </span>
  );
}

export function AchievementPreview({ ach, onViewAll }: { ach: AchMap; onViewAll: () => void }) {
  const top = recentlyEarned(ach, 3);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Achievements</h4>
        <button onClick={onViewAll} className="text-[11px] font-bold text-rose-400">See all {TOTAL}</button>
      </div>
      {top.length === 0 ? (
        <button onClick={onViewAll} className="w-full text-left p-4 bg-gray-900 rounded-lg border border-dashed border-gray-700">
          <p className="text-sm font-bold text-gray-300">Nothing on the wall yet</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Finish a workout and the first one goes up.</p>
        </button>
      ) : (
        top.map((a) => {
          const Icon = ICONS[a.icon];
          return (
            <div key={a.id} className="flex items-center p-3 bg-gray-900 rounded-lg border border-gray-800">
              <div className="mr-4 p-2 rounded-md border border-gray-700 text-stone-200"><Icon size={18} /></div>
              <div className="min-w-0">
                <h5 className="font-bold text-sm text-stone-100">{a.name}</h5>
                <p className="text-[11px] text-gray-400 truncate">{a.joke}</p>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default function AchievementsView({ ach, ctx, seasons = [] }: Props) {
  const earnedCount = countEarned(ach);
  return (
    <div className="space-y-5">
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Earned</p>
          <p className="text-2xl font-black">{earnedCount}<span className="text-sm text-gray-500 font-bold"> of {TOTAL}</span></p>
        </div>
        <Tally n={earnedCount} />
      </div>

      <div className="space-y-2.5">
        {ACHIEVEMENTS.map((a) => {
          const Icon = ICONS[a.icon];
          const owned = isEarned(ach, a.id);
          const p = !owned && a.progress ? a.progress(ctx) : null;
          const pct = p ? Math.max(0, Math.min(100, (p.value / p.target) * 100)) : 0;
          return (
            <div key={a.id} className={`rounded-lg border p-3.5 flex items-start space-x-3 ${owned ? 'bg-gray-800 border-stone-500' : 'bg-gray-900 border-gray-800 border-dashed'}`}>
              <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 border ${owned ? 'border-stone-400 text-stone-100' : 'border-gray-700 text-gray-600'}`}>
                {owned ? <Icon size={19} /> : <Icon size={19} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-sm font-bold ${owned ? 'text-stone-100' : 'text-gray-400'}`}>{a.name}</h4>
                  {owned && <span className="flex items-center text-[10px] text-gray-400 shrink-0"><Check size={11} className="mr-1" />{fmtDate(ach[a.id][0])}</span>}
                </div>
                <p className="text-[11px] text-gray-400 leading-snug mt-0.5">{a.desc}</p>
                <p className={`text-[11px] italic leading-snug mt-1 ${owned ? 'text-stone-300' : 'text-gray-600'}`}>{a.joke}</p>
                {p && (
                  <div className="mt-2.5">
                    <div className="w-full h-1.5 rounded-sm bg-gray-800 overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`${a.name} progress`}>
                      <div className="h-full bg-stone-300" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono mt-1">{p.label}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {seasons.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Past years</p>
          {[...seasons].reverse().map((s) => (
            <div key={s.year} className="rounded-lg border border-gray-700 bg-gray-800 p-3 flex items-center justify-between">
              <p className="text-sm font-bold">{s.year}</p>
              <p className="text-[11px] text-gray-400">{RANKS[s.rank].name} &middot; {s.finalXp.toLocaleString('en-US')} XP</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
