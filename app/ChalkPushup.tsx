"use client";

import React, { useEffect, useState } from 'react';

const CYCLE = 2.6; // seconds per push-up

// A stick figure doing push-ups, drawn in chalk on the floor. Side view, facing right.
// Shoulder, elbow and head move together; hands and feet stay planted.
export default function ChalkPushup() {
  const [reduced, setReduced] = useState(false);
  const [reps, setReps] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setReps((r) => (r >= 99 ? 1 : r + 1)), CYCLE * 1000);
    return () => clearInterval(id);
  }, [reduced]);

  const anim = (attr: string, up: string, down: string) =>
    reduced ? null : (
      <animate attributeName={attr} values={`${up};${down};${up}`} keyTimes="0;0.5;1" calcMode="spline"
        keySplines=".45 0 .55 1;.45 0 .55 1" dur={`${CYCLE}s`} repeatCount="indefinite" />
    );

  return (
    <div className="w-full flex flex-col items-center" aria-hidden>
      <svg viewBox="0 0 300 170" className="w-full max-w-[380px]" fill="none" stroke="#f5f4f2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          {/* roughens the lines so they look chalked, not vector */}
          <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" />
          </filter>
        </defs>
        <g filter="url(#chalk)">
          {/* floor */}
          <path d="M8 146 L292 145" stroke="#8e8a84" strokeWidth="3" />
          <path d="M30 156 L70 156 M110 156 L140 156 M190 156 L240 156" stroke="#4d4b47" strokeWidth="3" />
          {/* body: toes to shoulder */}
          <path d="M40 138 L200 78">{anim('d', 'M40 138 L200 78', 'M40 138 L209 112')}</path>
          {/* arm: hand, elbow, shoulder */}
          <path d="M215 140 L208 109 L200 78">{anim('d', 'M215 140 L208 109 L200 78', 'M215 140 L180 128 L209 112')}</path>
          {/* head */}
          <circle cx="221" cy="71" r="11">
            {anim('cx', '221', '231')}
            {anim('cy', '71', '109')}
          </circle>
          {/* hand and toe marks */}
          <path d="M205 142 L226 142" stroke="#e4572e" strokeWidth="4" />
          <path d="M30 142 L48 142" stroke="#e4572e" strokeWidth="4" />
        </g>
      </svg>
      <p className="mt-2 font-mono text-xs tracking-widest text-gray-500 h-4">
        {reduced ? '' : <>REPS <span className="text-rose-400">{String(reps).padStart(2, '0')}</span></>}
      </p>
    </div>
  );
}
