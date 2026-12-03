"use client";

import React from 'react';
import { Flame, ShieldCheck } from 'lucide-react';

export interface DailyReport {
  shieldsUsed: number;   // streak shields consumed since the last visit
  lost: boolean;         // workout streak ended
  lostStreak: number;
}

// Shown only when something happened while you were away: a shield was used or the streak ended.
// There is nothing to claim and nothing to open on a normal day.
export default function AwayNotice({ report, onClose }: { report: DailyReport; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-[65] bg-black/70 flex items-center justify-center p-5 animate-fade" role="dialog" aria-label="Since your last visit">
      <div className="w-full bg-gray-900 border border-gray-700 rounded-xl p-5">
        <h2 className="text-xl font-black">Since your last visit</h2>
        <div className="mt-4 space-y-2">
          {report.shieldsUsed > 0 && (
            <div className="flex items-start space-x-2 text-sm bg-gray-800 border border-gray-700 text-gray-200 rounded-lg p-3">
              <ShieldCheck size={16} className="shrink-0 mt-0.5" />
              <span>{report.shieldsUsed === 1 ? 'A Streak Shield was' : `${report.shieldsUsed} Streak Shields were`} used to cover a missed training day. Your streak is still going.</span>
            </div>
          )}
          {report.lost && (
            <div className="flex items-start space-x-2 text-sm bg-gray-800 border border-gray-700 text-gray-200 rounded-lg p-3">
              <Flame size={16} className="shrink-0 mt-0.5" />
              <span>Your {report.lostStreak} day streak ended. Train today and start a new one.</span>
            </div>
          )}
        </div>
        <button onClick={onClose} className="mt-5 w-full bg-stone-100 text-stone-900 font-bold py-3 rounded-lg active:scale-[0.98] transition-transform">OK</button>
      </div>
    </div>
  );
}
