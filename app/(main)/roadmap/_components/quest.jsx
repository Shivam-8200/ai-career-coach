"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

const RANKS = [[0, "Rookie"], [20, "Explorer"], [45, "Builder"], [70, "Specialist"], [100, "Job Ready"]];
const FOCUS = 25 * 60;

export default function Quest({ stages, done, percent, ticked, onDone }) {
  const rank = RANKS.filter(([at]) => percent >= at).at(-1)[1];
  const next = RANKS.find(([at]) => at > percent);

  // first task that is not ticked yet
  let quest = null;
  stages.some((s, i) =>
    s.tasks.some((task, j) => !done[`${i}-${j}`] && (quest = { task, id: `${i}-${j}`, stage: s.title }))
  );

  const [endsAt, setEndsAt] = useState(null);
  const [left, setLeft] = useState(FOCUS);
  useEffect(() => {
    if (!endsAt) return;
    const timer = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (!s) {
        setEndsAt(null);
        confetti({ particleCount: 60, spread: 60 });
      }
    }, 500);
    return () => clearInterval(timer);
  }, [endsAt]);

  // celebrate when another stage is completed
  const cleared = stages.filter((s, i) => s.tasks.every((_, j) => done[`${i}-${j}`])).length;
  const before = useRef(cleared);
  useEffect(() => {
    if (cleared > before.current) confetti({ particleCount: 160, spread: 100, origin: { y: 0.7 } });
    before.current = cleared;
  }, [cleared]);

  const toggle = () => {
    if (endsAt) return setEndsAt(null);
    const s = left || FOCUS;
    setLeft(s);
    setEndsAt(Date.now() + s * 1000);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="card in text-center space-y-3">
        <div className="orb" style={{ "--v": percent }}><span className="dot text-2xl">{percent}%</span></div>
        <p className="dot text-xl">{rank}</p>
        <p className="text-xs text-gray-400">
          {ticked * 50} XP · {next ? `${next[0] - percent}% to ${next[1]}` : "All tasks done"}
        </p>
      </div>
      <div className="card quest in md:col-span-2 space-y-3">
        <p className="text-sm text-gray-400">{quest ? `Next quest · ${quest.stage}` : "Quest complete"}</p>
        <p className="text-lg font-semibold">{quest ? quest.task : "You finished every task on this roadmap."}</p>
        {quest && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="dot text-3xl mr-auto">
              {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
            </span>
            <button type="button" className="btn ghost" onClick={toggle}>{endsAt ? "Pause" : "Focus"}</button>
            <button type="button" className="btn" onClick={() => { onDone(quest.id); setEndsAt(null); setLeft(FOCUS); }}>
              Mark done +50 XP
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
