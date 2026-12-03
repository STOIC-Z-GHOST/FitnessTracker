"use client";

import React from 'react';

// A faceless athlete seen from behind, sprayed through a stencil: chalk-white shape,
// orange misprint shadow, little bridges where the stencil would hold together.
// The left half is drawn once and mirrored.
export default function StencilAthlete() {
  return (
    <div className="w-full flex justify-center" aria-hidden>
      <svg viewBox="0 0 300 340" className="w-full max-w-[250px] athlete-breathe">
        <defs>
          <filter id="spray" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
          </filter>

          {/* left half: torso, arm, leg */}
          <g id="half">
            <path d="M150 62 L141 62 C136 70 120 76 106 84 C100 100 100 120 108 140 C114 160 124 185 128 205 C122 214 120 224 124 238 L150 240 Z" />
            <path d="M104 86 C88 80 72 88 70 104 C66 130 62 155 62 172 C56 196 54 220 52 240 C50 252 52 262 58 264 C64 262 68 250 68 238 C70 214 74 194 80 174 C88 150 92 128 96 108 C100 100 104 96 104 86 Z" />
            <path d="M124 246 L147 246 C147 270 146 292 144 312 L142 328 L120 328 L119 312 C115 292 116 268 124 246 Z" />
          </g>
          <g id="lines" fill="none" stroke="#1d1c1a" strokeWidth="2.2" strokeLinecap="round" opacity="0.55">
            <path d="M111 100 C113 130 122 160 130 196" />
            <path d="M113 90 C119 100 124 110 128 122" />
            <path d="M92 96 C99 100 101 108 100 118" />
            <path d="M69 112 C67 140 65 160 67 172" />
            <path d="M127 240 C133 248 142 248 148 242" />
            <path d="M136 256 L135 300" />
            <path d="M123 292 C124 302 126 312 129 320" />
          </g>

          <mask id="bridges" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="340">
            <rect width="300" height="340" fill="white" />
            <path d="M40 128 H260 M60 214 H240 M60 168 H110 M190 168 H240" stroke="black" strokeWidth="3.5" />
            <path d="M132 58 H168 M150 242 V250" stroke="black" strokeWidth="3.5" />
          </mask>
        </defs>

        {/* floor */}
        <path d="M30 334 L270 334" stroke="#4d4b47" strokeWidth="3" strokeLinecap="round" />

        <g filter="url(#spray)">
          <g mask="url(#bridges)">
            {/* orange misprint */}
            <g fill="#e4572e" transform="translate(7 6)">
              <use href="#half" />
              <use href="#half" transform="translate(300 0) scale(-1 1)" />
              <ellipse cx="150" cy="40" rx="17" ry="21" />
              <rect x="141" y="56" width="18" height="12" />
            </g>
            {/* chalk */}
            <g fill="#f1efeb">
              <use href="#half" />
              <use href="#half" transform="translate(300 0) scale(-1 1)" />
              <ellipse cx="150" cy="40" rx="17" ry="21" />
              <rect x="141" y="56" width="18" height="12" />
            </g>
            <use href="#lines" />
            <use href="#lines" transform="translate(300 0) scale(-1 1)" />
            <path d="M150 66 L150 238" stroke="#1d1c1a" strokeWidth="2.2" opacity="0.55" />
          </g>
        </g>
      </svg>
    </div>
  );
}
