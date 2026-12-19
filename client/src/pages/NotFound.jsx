import React, { useState } from 'react';
import { Compass, Home } from 'lucide-react';

// left %, size px, fall duration s, delay s
const FLAKES = [
  [10, 3, 4.2, 0], [18, 2, 5.6, 2.1], [26, 2, 5.1, 1.4], [33, 3, 3.6, 3.2], [40, 4, 4.6, 2.6],
  [48, 2, 3.9, 0.8], [55, 3, 5.4, 3.1], [62, 2, 4.3, 1.9], [70, 4, 5, 0.3], [77, 2, 4.8, 2.2],
  [84, 3, 4.1, 1.1], [90, 2, 5.3, 3.7],
];

// left %, top %, delay s
const STARS = [
  [8, 22, 0], [16, 58, 1.2], [24, 12, 2.1], [78, 16, 0.6], [88, 46, 1.7], [93, 24, 2.6], [6, 78, 0.9], [72, 70, 2.3],
];

const delay = (seconds) => ({ animationDelay: `${seconds}s` });

function Digit({ at }) {
  return (
    <span
      className="nf-drop font-ndot leading-[0.8] text-[9rem] sm:text-[15rem] lg:text-[18rem] text-transparent bg-clip-text bg-gradient-to-b from-white via-[#dbe7f5] to-[#5b6b85] drop-shadow-[0_10px_30px_rgba(219,231,245,0.25)]"
      style={delay(at)}
    >
      4
    </span>
  );
}

// The "0" of 404: a snow globe with a lost signpost. Click it to shake it.
function Globe({ festive }) {
  const [shakes, setShakes] = useState(0);

  if (!festive) {
    return (
      <div className="nf-rise w-32 h-32 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-full border-4 border-[#FFCC00] flex items-center justify-center shadow-[0_0_60px_rgba(255,204,0,0.2)]">
        <Compass className="nf-spin w-16 h-16 sm:w-28 sm:h-28 text-[#FFCC00]" strokeWidth={1} />
      </div>
    );
  }

  return (
    <div className="nf-rise">
      <button
        type="button"
        onClick={() => setShakes((n) => n + 1)}
        aria-label="Shake the snow globe"
        className="nf-float block cursor-pointer"
      >
        {/* A new key restarts the shake and the snowfall */}
        <span key={shakes} className={`flex flex-col items-center ${shakes ? 'nf-shake' : ''}`}>
          <span className="relative block w-32 h-32 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-full overflow-hidden border-2 border-white/30 bg-gradient-to-b from-[#16244a] via-[#101a33] to-[#0a0f1f] shadow-[0_0_70px_rgba(255,204,0,0.18),0_0_40px_rgba(219,231,245,0.25),inset_0_0_40px_rgba(219,231,245,0.2)]">
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
              <circle cx="72" cy="24" r="10" fill="#FFE9A8" />
              <circle cx="68" cy="21" r="9" fill="#16244a" />
              <path d="M0 74 L22 54 L40 70 L62 50 L100 76 V100 H0 Z" fill="#1d2c52" />
              <path d="M13 78 L24 46 L35 78 Z M72 78 L82 52 L92 78 Z" fill="#14503a" />
              <path d="M24 46 L28 57 L24 55 L20 57 Z M82 52 L86 62 L82 60 L78 62 Z" fill="#e8f1fb" />
              <rect x="49" y="42" width="3" height="38" fill="#6b4a32" />
              <g className="nf-sign">
                <path d="M34 44 H63 L69 49.5 L63 55 H34 Z" fill="#FFCC00" />
                <text x="49" y="52.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#000">???</text>
                <path d="M68 59 H42 L36 63.5 L42 68 H68 Z" fill="#c69e00" />
              </g>
              <path d="M0 78 C20 70 34 82 52 78 C72 72 84 74 100 77 V100 H0 Z" fill="#dbe7f5" />
            </svg>
            {FLAKES.map(([left, size, duration, wait]) => (
              <span
                key={left}
                className="nf-flake"
                style={{ left: `${left}%`, width: size, height: size, animationDuration: `${shakes ? duration / 2 : duration}s`, animationDelay: `-${wait}s` }}
              />
            ))}
            <span className="absolute top-[12%] left-[16%] w-1/4 h-[10%] -rotate-45 rounded-full bg-white/25 blur-[2px]" />
          </span>
          <span className="relative -mt-3 block w-24 sm:w-40 h-7 sm:h-10 rounded-t-md rounded-b-2xl bg-gradient-to-b from-[#FFE066] via-[#FFCC00] to-[#C69E00]">
            <span className="absolute inset-x-3 top-1/2 h-px bg-black/30" />
          </span>
        </span>
      </button>
    </div>
  );
}

// Santa's sleigh crossing the sky
function Sleigh() {
  return (
    <svg viewBox="0 0 150 40" className="nf-sleigh absolute top-24 w-36 sm:w-48 text-[#FFCC00]/80" fill="currentColor" aria-hidden="true">
      <path d="M6 14 C6 28 14 30 24 30 H40 C46 30 48 26 48 20 L38 22 C30 23 26 18 26 12 L18 16 Z M8 35 H44 C50 35 52 31 52 28 L49 28 C49 31 47 33 44 33 H8 Z" />
      <circle cx="33" cy="12" r="5" />
      <path d="M29 9 L36 2 L38 10 Z" fill="#d92638" />
      <path d="M48 22 L78 19 L108 18" stroke="currentColor" strokeWidth="0.8" fill="none" />
      {[62, 98].map((x) => (
        <path key={x} d={`M${x} 18 h20 l5 -8 l7 1 l-4 4 l-3 6 l5 9 h-3 l-7 -7 h-13 l-6 8 h-3 l4 -9 Z`} />
      ))}
      <circle cx="131" cy="12" r="2" fill="#ff5a4f" />
    </svg>
  );
}

export default function NotFound({ setActivePage, festive }) {
  const go = (page) => (event) => {
    event.preventDefault();
    setActivePage(page);
  };
  const title = festive ? 'Lost in the snow' : 'Signal lost';

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center overflow-hidden">
      <div className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[22rem] sm:w-[46rem] h-[22rem] sm:h-[46rem] rounded-full bg-[radial-gradient(circle,rgba(255,204,0,0.13),rgba(64,96,170,0.10)_45%,transparent_70%)] pointer-events-none" />
      {STARS.map(([left, top, wait]) => (
        <span key={`${left}-${top}`} className="nf-star" style={{ left: `${left}%`, top: `${top}%`, ...delay(wait) }} />
      ))}
      {festive && <Sleigh />}

      <div className="relative flex items-center justify-center gap-2 sm:gap-8 select-none">
        <span className="sr-only">Error 404</span>
        <Digit at={0.1} />
        <Globe festive={festive} />
        <Digit at={0.25} />
      </div>

      <h1 aria-label={title} className="relative mt-8 sm:mt-10 font-ndot text-4xl sm:text-6xl tracking-wider text-[#FFCC00] uppercase">
        {title.split(' ').map((word, w, words) => {
          const before = words.slice(0, w).join('').length;
          return (
            <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap mx-[0.25em]">
              {[...word].map((letter, i) => (
                <span key={i} className="nf-letter inline-block" style={delay(0.9 + (before + i) * 0.045)}>
                  {letter}
                </span>
              ))}
            </span>
          );
        })}
      </h1>

      <p className="nf-up relative mt-4 max-w-md text-sm sm:text-base text-zinc-400 leading-relaxed" style={delay(1.6)}>
        Even Santa couldn't find this page. It doesn't exist or has moved, so let's get you back to camp.
      </p>
      <code className="nf-up relative mt-4 max-w-full truncate px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] font-mono text-xs text-zinc-500" style={delay(1.75)}>
        {window.location.pathname}
      </code>

      <div className="nf-pop relative mt-8" style={delay(1.9)}>
        <a
          href="/"
          onClick={go('home')}
          data-snow
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#FFCC00] text-black font-mono text-sm font-bold tracking-wide hover:bg-white active:scale-95 transition-all shadow-[0_0_30px_rgba(255,204,0,0.3)]"
        >
          <Home className="w-4 h-4" />
          BACK TO HOME
        </a>
      </div>
    </div>
  );
}
