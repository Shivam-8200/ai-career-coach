"use client";

// Based on the "deadline" SVG animation by Jonathan Trancozo
import { useEffect, useState } from "react";

const CYCLE = 12; // seconds for the reaper to reach the desk

const CSS = `
.rl{box-sizing:border-box;width:100%;max-width:100%;margin:12px auto;padding:2px 10px;background:#050505;border-radius:18px;border:1px solid rgba(190,210,255,.3);box-shadow:0 0 30px rgba(140,170,255,.35),inset 0 0 40px rgba(140,170,255,.08)}
.rl svg{display:block;width:100%;height:auto;overflow:hidden}
#rl-fill{animation:rl-fill ${CYCLE}s linear infinite}
#rl-death{animation:rl-walk ${CYCLE}s ease infinite}
#rl-death-arm{animation:rl-arm 3s ease infinite;transform-origin:-60px 74px}
#rl-tool{animation:rl-tool 3s ease infinite;transform-origin:-48px 79px}
#rl-hand{animation:rl-write 1s ease infinite;transform-origin:523px 0px}
.rl-flame{opacity:0;transform-origin:529px 100px;animation:rl-show ${CYCLE}s ease infinite,rl-flicker .12s ease infinite}
@keyframes rl-fill{from{transform:translateX(-1586px)}to{transform:translateX(-17px)}}
@keyframes rl-walk{0%,6%{transform:translateX(-1000px)}10%{transform:translateX(-708px)}15%{transform:translateX(-591px)}25%{transform:translateX(-503px)}35%{transform:translateX(-357px)}45%{transform:translateX(-182px)}55%{transform:translateX(-6px)}65%{transform:translateX(82px)}75%{transform:translateX(257px)}85%{transform:translateX(345px)}100%{transform:translateX(520px)}}
@keyframes rl-arm{0%,5%{transform:rotate(0)}9%{transform:rotate(40deg)}80%{transform:rotate(0)}}
@keyframes rl-tool{0%,5%{transform:rotate(0)}9%{transform:rotate(50deg)}80%{transform:rotate(0)}}
@keyframes rl-write{0%,32%,65%{transform:rotate(0) scale(1,1)}16%{transform:rotate(5deg) scale(.8,1)}48%{transform:rotate(6deg) scale(.8,1)}83%{transform:rotate(4deg) scale(.8,1)}}
@keyframes rl-show{0%,74%,100%{opacity:0}80%,99%{opacity:1}}
@keyframes rl-flicker{0%,100%{transform:translateY(-30px) scale(1)}25%{transform:translateY(-30px) scale(1.1)}75%{transform:translateY(-30px) scale(.8,.7)}}
.rl-move{animation:rl-fill ${CYCLE}s linear infinite}
.rl-bob{animation:rl-bob .9s ease-in-out infinite alternate}
.rl-tip{animation:rl-tip .7s ease-in-out infinite alternate}
@keyframes rl-bob{from{transform:translateY(-6px)}to{transform:translateY(4px)}}
@keyframes rl-tip{from{transform:translateX(-10px)}to{transform:translateX(14px)}}
`;

const TRAIL =
  "M484.5,75.584c-3.172-5.342-5.833-10.084-2.979-11.628c2.195-1.188,4.646,3.294,7.229,8.878c2.609,5.64,4.444,10.313,3.229,11.044C490.667,84.667,487.667,80.917,484.5,75.584z M571,76v-5h-23.608c0.476-9.951-4.642-13.25-4.642-13.25l-3.125,4c0,0,3.726,2.7,3.625,5.125c-0.071,1.714-2.711,3.18-4.962,4.125H517v5h10v24h-25v-5.666c0,0,0.839,0,2.839-0.667s6.172-3.667,4.005-6.333s-7.49,0.333-9.656,0.166s-6.479-1.5-8.146,1.917c-1.551,3.178,0.791,5.25,5.541,6.083l-0.065,4.5H-976c-7.456,0-13.5,6.044-13.5,13.5s6.044,13.5,13.5,13.5h1541c2.762,0,5-2.238,5-5v-17c0-2.762-2.238-5-5-5h-3V76H571z M535,65.625c1.125,0.625,2.25-1.125,2.25-1.125l11.625-22.375c0,0,0.75-0.875-1.75-2.125s-3.375,0.25-3.375,0.25s-8.75,21.625-9.875,23.5S533.875,65,535,65.625z";

export default function ReaperLoader() {
  const [speed, setSpeed] = useState(1.5);

  // the writer panics faster as the reaper gets closer
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const done = (((Date.now() - start) / 1000) % CYCLE) / CYCLE;
      setSpeed(done < 0.3 ? 1.5 : done < 0.55 ? 0.8 : done < 0.75 ? 0.45 : 0.2);
    }, 500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="rl" role="status" aria-label="Loading">
      <style>{CSS}</style>
      <svg viewBox="0 0 1641 126" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g transform="translate(1040 -18)">
        <rect x="511" y="41" width="38" height="34" />
        <clipPath id="rl-fire-clip">
          <rect x="511" y="41" width="38" height="34" />
        </clipPath>
        <g clipPath="url(#rl-fire-clip)">
          <path className="rl-flame" fill="#B71342" d="M528.377,100.291c6.207,0,10.947-3.272,10.834-8.576c-0.112-5.305-2.934-8.803-8.237-10.383c-5.306-1.581-3.838-7.9-0.79-9.707c-7.337,2.032-7.581,5.891-7.11,8.238c0.789,3.951,7.56,4.402,5.077,9.48c-2.482,5.079-8.012,1.129-6.319-2.257c-2.843,2.233-4.78,6.681-2.259,9.703C521.256,98.809,524.175,100.291,528.377,100.291z" />
          <path className="rl-flame" fill="#F7B523" d="M528.837,100.291c4.197,0,5.108-1.854,5.974-5.417c0.902-3.724-1.129-6.207-5.305-9.931c-2.396-2.137-1.581-4.176-0.565-6.32c-4.401,1.918-3.384,5.304-2.482,6.658c1.511,2.267,2.099,2.364,0.42,5.8c-1.679,3.435-5.42,0.764-4.275-1.527c-1.921,1.512-2.373,4.04-1.528,6.563C522.057,99.051,525.994,100.291,528.837,100.291z" />
          <path className="rl-flame" fill="#FFFFFF" d="M529.461,100.291c-2.364,0-4.174-1.322-4.129-3.469c0.04-2.145,1.117-3.56,3.141-4.198c2.022-0.638,1.463-3.195,0.302-3.925c2.798,0.821,2.89,2.382,2.711,3.332c-0.301,1.597-2.883,1.779-1.938,3.834c0.912,1.975,3.286,0.938,2.409-0.913c1.086,0.903,1.826,2.701,0.864,3.924C532.18,99.691,531.064,100.291,529.461,100.291z" />
        </g>

        <path fill="#fff" d={TRAIL} />
        <clipPath id="rl-trail-clip">
          <path d={TRAIL} />
        </clipPath>
        <g clipPath="url(#rl-trail-clip)">
          <rect id="rl-fill" x="-1000" y="34" width="1586" height="103" fill="#ff1f4b" />
        </g>
        <filter id="rl-goo" filterUnits="userSpaceOnUse" x="-1100" y="60" width="1750" height="90">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9" />
        </filter>
        <linearGradient id="rl-fade" gradientUnits="userSpaceOnUse" x1="-965" y1="0" x2="-880" y2="0">
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id="rl-start-mask" maskUnits="userSpaceOnUse" x="-965" y="50" width="1700" height="110">
          <rect x="-965" y="50" width="1700" height="110" fill="url(#rl-fade)" />
        </mask>
        <g>
        <g mask="url(#rl-start-mask)">
          <g filter="url(#rl-goo)" fill="#ff1f4b">
            <g className="rl-move">
              <rect x="-1100" y="105" width="1686" height="25" rx="10" />
              {[18, 60, 115, 190, 280, 400, 540, 720, 940, 1200].map((d, i) => (
                <circle key={d} className="rl-bob" cx={586 - d} cy={i % 2 ? 127 : 108} r={i % 3 ? 7 : 10} style={{ animationDelay: `${-i * 0.23}s` }} />
              ))}
              {[[0, 117, 13], [12, 110, 7], [16, 123, 6], [26, 116, 5]].map(([x, y, r], i) => (
                <circle key={x} className="rl-tip" cx={586 + x} cy={y} r={r} style={{ animationDelay: `${-i * 0.3}s` }} />
              ))}
            </g>
          </g>
        </g>
        </g>

        <g id="rl-death" fill="#ff1f4b">
          <path d="M-46.25,40.416c-5.42-0.281-8.349,3.17-13.25,3.918c-5.716,0.871-10.583-0.918-10.583-0.918C-67.5,49-65.175,50.6-62.083,52c5.333,2.416,4.083,3.5,2.084,4.5c-16.5,4.833-15.417,27.917-15.417,27.917L-75.5,84.75c-1,12.25-20.25,18.75-20.25,18.75s39.447,13.471,46.25-4.25c3.583-9.333-1.553-16.869-1.667-22.75c-0.076-3.871,2.842-8.529,6.084-12.334c3.596-4.22,6.958-10.374,6.958-15.416C-38.125,43.186-39.833,40.75-46.25,40.416z M-40,51.959c-0.882,3.004-2.779,6.906-4.154,6.537s-0.939-4.32,0.112-7.704c0.82-2.64,2.672-5.96,3.959-5.583C-39.005,45.523-39.073,48.8-40,51.959z" />
          <path id="rl-death-arm" d="M-53.375,75.25c0,0,9.375,2.25,11.25,0.25s2.313-2.342,3.375-2.791c1.083-0.459,4.375-1.75,4.292-4.75c-0.101-3.627,0.271-4.594,1.333-5.043c1.083-0.457,2.75-1.666,2.75-1.666s0.708-0.291,0.5-0.875s-0.791-2.125-1.583-2.959c-0.792-0.832-2.375-1.874-2.917-1.332c-0.542,0.541-7.875,7.166-7.875,7.166s-2.667,2.791-3.417,0.125S-49.833,61-49.833,61s-3.417,1.416-3.417,1.541s-1.25,5.834-1.25,5.834l-0.583,5.833L-53.375,75.25z" />
          <path id="rl-tool" d="M-20.996,26.839l-42.819,91.475l1.812,0.848l38.342-81.909c0,0,8.833,2.643,12.412,7.414c5,6.668,4.75,14.084,4.75,14.084s4.354-7.732,0.083-17.666C-10,32.75-19.647,28.676-19.647,28.676l0.463-0.988L-20.996,26.839z" />
        </g>

        <path fill="#FEFFFE" d="M514.75,100.334c0,0,1.25-16.834-6.75-16.5c-5.501,0.229-5.583,3-10.833,1.666c-3.251-0.826-5.084-15.75-0.834-22c4.948-7.277,12.086-9.266,13.334-7.833c2.25,2.583-2,10.833-4.5,14.167c-2.5,3.333-1.833,10.416,0.5,9.916s8.026-0.141,10,2.25c3.166,3.834,4.916,17.667,4.916,17.667l0.917,2.5l-4,0.167L514.75,100.334z" />
        <circle fill="#FEFFFE" cx="516.083" cy="53.25" r="6.083" />
        <g id="rl-hand" fill="#FEFFFE" style={{ animationDuration: `${speed}s` }}>
          <path d="M505.875,64.875c0,0,5.875,7.5,13.042,6.791c6.419-0.635,11.833-2.791,13.458-4.041s2-3.5,0.25-3.875s-11.375,5.125-16,3.25c-5.963-2.418-8.25-7.625-8.25-7.625l-2,1.125L505.875,64.875z" />
          <path d="M525.75,59.084c0,0-0.423-0.262-0.969,0.088c-0.586,0.375-0.547,0.891-0.547,0.891l7.172,8.984l1.261,0.453l-0.104-1.328L525.75,59.084z" />
        </g>
        </g>
      </svg>
    </div>
  );
}