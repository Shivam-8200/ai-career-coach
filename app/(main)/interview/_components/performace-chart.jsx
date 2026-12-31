"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";

export default function PerformanceChart({ assessments }) {
  const [chartData, setChartData] = useState([]);
  const [lastFive, setLastFive] = useState(false);

  // formatted after mount so dates use the viewer's time zone
  useEffect(() => {
    setChartData(
      (assessments || []).map((a, i) => ({
        quiz: i + 1,
        date: format(new Date(a.createdAt), "MMM dd"),
        score: a.quizScore,
      }))
    );
  }, [assessments]);

  const data = lastFive ? chartData.slice(-5) : chartData;

  return (
    <div className="card in">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="dot text-3xl">Performance Trend</h2>
          <p className="text-sm text-gray-400">Your quiz scores over time</p>
        </div>
        <div className="flex gap-2">
          {[false, true].map((v) => (
            <button key={String(v)} className={`btn ${lastFive === v ? "" : "ghost"}`} onClick={() => setLastFive(v)}>
              {v ? "Last 5" : "All"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ height: 320, filter: "drop-shadow(0 0 8px rgba(140,170,255,.35))" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20 }}>
            <defs>
              <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8ea2ff" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#8ea2ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
            <XAxis dataKey="quiz" tickFormatter={(n) => chartData[n - 1]?.date} stroke="#9ca3af" tickLine={false} />
            <YAxis domain={[0, 100]} stroke="#9ca3af" axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#050505", border: "1px solid #374151", borderRadius: 14 }}
              labelFormatter={(n) => `Quiz ${n} · ${chartData[n - 1]?.date}`}
              formatter={(v) => [`${v}%`, "Score"]}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#e2e8ff"
              strokeWidth={3}
              fill="url(#scoreFill)"
              dot={{ r: 5, fill: "#050505", stroke: "#e2e8ff", strokeWidth: 2 }}
              activeDot={{ r: 8, fill: "#fff" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}