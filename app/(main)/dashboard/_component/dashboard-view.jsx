"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Briefcase, LineChart, TrendingUp, TrendingDown, Brain } from "lucide-react";
import "./dashboard.css";

const SERIES = { min: "#64748b", median: "#8ea2ff", max: "#e2e8ff" };

function Glow({ children, className = "" }) {
  const [m, setM] = useState(null);
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setM({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
  };
  return (
    <div
      onMouseMove={move}
      onMouseLeave={() => setM(null)}
      className={`rounded-3xl p-5 border border-gray-800 text-white ${className}`}
      style={{
        background: m
          ? `radial-gradient(220px at ${m.x}px ${m.y}px, rgba(140,170,255,.22), transparent), #0b0d12`
          : "#0b0d12",
        transform: m
          ? `perspective(700px) rotateX(${(0.5 - m.y / m.h) * 4}deg) rotateY(${(m.x / m.w - 0.5) * 4}deg)`
          : "none",
        transition: "transform .15s",
      }}
    >
      {children}
    </div>
  );
}

const Title = ({ children, Icon }) => (
  <div className="flex items-center justify-between mb-3 text-sm text-gray-400">
    <span>{children}</span>
    {Icon && <Icon className="h-4 w-4" />}
  </div>
);

// White pill with a liquid black blob that moves to the clicked item
const LIQUID = `
.lq b{position:absolute;left:0;top:0;background:#050505;border-radius:99px;transition:transform .4s cubic-bezier(.5,1.6,.4,1),width .4s cubic-bezier(.5,1.6,.4,1),height .4s}
.lq b:first-child{animation:lqOoze 1.6s ease-in-out infinite}
.lq b+b{border-radius:50%;animation:lqCrawl var(--t) ease-in-out infinite alternate}
@keyframes lqOoze{30%{border-radius:40% 60% 55% 45%/60% 45% 55% 40%;scale:1.05 .93}65%{border-radius:60% 40% 42% 58%/42% 60% 40% 58%;scale:.95 1.08}}
@keyframes lqCrawl{from{translate:calc(var(--r)*-1) -6px}to{translate:var(--r) 6px}}
@media(prefers-reduced-motion:reduce){.lq b{animation:none!important;transition:none!important}}`;

function LiquidTabs({ id, items, active, onSelect }) {
  const box = useRef(null);
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = box.current?.querySelectorAll("button")[active];
      if (el) setPos({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [active, items.length]);

  return (
    <div ref={box} className="relative inline-flex flex-wrap gap-1 p-1 rounded-3xl bg-white">
      <style>{LIQUID}</style>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9" />
        </filter>
      </svg>
      {pos && (
        <div
          className="lq absolute inset-0 pointer-events-none"
          style={{ filter: `url(#${id}) drop-shadow(0 0 3px #8ea2ff) drop-shadow(0 0 9px #8ea2ff)` }}
        >
          <b style={{ width: pos.w, height: pos.h, transform: `translate(${pos.x}px, ${pos.y}px)` }} />
          {[[22, "1.1s", ".55s"], [17, ".8s", ".75s"], [13, ".65s", ".95s"]].map(([s, t, d]) => (
            <b
              key={s}
              style={{
                width: s,
                height: s,
                "--t": t,
                "--r": `${Math.max(8, pos.w / 2 - 6)}px`,
                transitionDuration: d,
                transform: `translate(${pos.x + pos.w / 2 - s / 2}px, ${pos.y + pos.h / 2 - s / 2}px)`,
              }}
            />
          ))}
        </div>
      )}
      {items.map((label, i) => (
        <button
          key={label}
          onClick={() => onSelect(i)}
          aria-pressed={i === active}
          className="relative z-10 cursor-pointer px-3 py-1 rounded-full text-sm capitalize transition-colors"
          style={{ color: i === active ? "#fff" : "#111" }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const VIEWS = ["all", "min", "median", "max"];

export default function DashboardView({ insights }) {
  if (!insights) return <p className="text-sm text-gray-400">Loading insights…</p>;
  return <Dashboard insights={insights} />;
}

function Dashboard({ insights }) {
  const [view, setView] = useState("all");
  const [role, setRole] = useState(0);
  const [growth, setGrowth] = useState(0);

  useEffect(() => {
    let frame, start;
    const step = (t) => {
      start ??= t;
      const k = Math.min(1, (t - start) / 1200);
      setGrowth(insights.growthRate * (1 - (1 - k) ** 3));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [insights.growthRate]);

  const data = insights.salaryRanges.map((r) => ({
    name: r.role,
    min: r.min / 1000,
    median: r.median / 1000,
    max: r.max / 1000,
  }));
  const picked = data[role] || data[0];

  const outlook = insights.marketOutlook.toLowerCase();
  const Outlook = outlook === "positive" ? TrendingUp : outlook === "negative" ? TrendingDown : LineChart;
  const bars = { high: 3, medium: 2, low: 1 }[insights.demandLevel.toLowerCase()] || 0;
  const date = (d) => new Date(d).toLocaleDateString("en-GB");

  return (
    <div className="dash space-y-5">
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Doto:wght,ROND@100..900,100&display=swap" />
      <p className="text-xs text-gray-400">
        Last updated {date(insights.lastUpdated)} · Next update {date(insights.nextUpdate)}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Glow>
          <Title Icon={Outlook}>Market Outlook</Title>
          <div className="text-3xl font-bold">{insights.marketOutlook}</div>
        </Glow>
        <Glow>
          <Title Icon={TrendingUp}>Industry Growth</Title>
          <div className="text-3xl font-bold">{growth.toFixed(1)}%</div>
          <div className="h-2 mt-3 rounded-full bg-gray-800 overflow-hidden">
            <div className="h-full" style={{ width: `${Math.max(0, Math.min(100, growth))}%`, background: SERIES.median }} />
          </div>
        </Glow>
        <Glow>
          <Title Icon={Briefcase}>Demand Level</Title>
          <div className="text-3xl font-bold">{insights.demandLevel}</div>
          <div className="flex gap-1 mt-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-2 flex-1 rounded-full" style={{ background: i <= bars ? SERIES.median : "#1f2937" }} />
            ))}
          </div>
        </Glow>
        <Glow>
          <Title Icon={Brain}>Top Skills</Title>
          <div className="flex flex-wrap gap-2">
            {insights.topSkills.map((s) => (
              <span key={s} className="text-xs px-3 py-1 rounded-full bg-gray-800">{s}</span>
            ))}
          </div>
        </Glow>
      </div>

      <div className="rounded-3xl p-5 border border-gray-800 text-white" style={{ background: "#0b0d12" }}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-semibold">Salary Ranges by Role</h3>
            <p className="text-xs text-gray-400">In thousands. Click a role to see its numbers.</p>
          </div>
          <LiquidTabs id="lq-view" items={VIEWS} active={VIEWS.indexOf(view)} onSelect={(i) => setView(VIEWS[i])} />
        </div>
        <div className="mb-3">
          <LiquidTabs id="lq-role" items={data.map((d) => d.name)} active={data[role] ? role : 0} onSelect={setRole} />
        </div>
        {picked && (
          <div className="grid grid-cols-3 gap-3 mb-4 text-center">
            {Object.keys(SERIES).map((k) => (
              <div key={k} className="rounded-2xl bg-gray-900 py-3">
                <div className="text-xl font-bold">${picked[k]}K</div>
                <div className="text-xs text-gray-400 capitalize">{k}</div>
              </div>
            ))}
          </div>
        )}
        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid stroke="#1f2937" vertical={false} />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                cursor={{ fill: "rgba(140,170,255,.12)" }}
                contentStyle={{ background: "#050505", border: "1px solid #374151", borderRadius: 12 }}
                formatter={(v, n) => [`$${v}K`, n]}
              />
              {Object.entries(SERIES)
                .filter(([k]) => view === "all" || view === k)
                .map(([k, c]) => (
                  <Bar key={k} dataKey={k} fill={c} radius={[8, 8, 0, 0]} onClick={(_, i) => setRole(i)} />
                ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Glow>
          <Title>Key Industry Trends</Title>
          <ol className="space-y-2">
            {insights.keyTrends.map((t, i) => (
              <li key={t} className="flex gap-3 px-4 py-3 rounded-2xl text-sm bg-gray-900">
                <span className="text-gray-500">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </Glow>
        <Glow>
          <Title>Recommended Skills</Title>
          <div className="flex flex-wrap gap-2">
            {insights.recommendedSkills.map((s) => (
              <span key={s} className="px-3 py-2 rounded-full text-sm border border-gray-700">{s}</span>
            ))}
          </div>
        </Glow>
      </div>
    </div>
  );
}