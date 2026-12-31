"use client";

import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";
import { generateRoadmap } from "@/actions/roadmap";
import useFetch from "@/hooks/use-fetch";
import ReaperLoader from "@/components/reaper-loader";
import { downloadRoadmapPdf } from "./roadmap-pdf";
import { resourcesFor } from "./resources";
import Quest from "./quest";

export default function Roadmap({ profile }) {
  const hasProfile = Boolean(profile.industry);
  const [mode, setMode] = useState(hasProfile ? "profile" : "role");
  const [role, setRole] = useState("");
  const [extra, setExtra] = useState("");
  const [saved, setSaved] = useState(null); // { roadmap, done }
  const { loading, fn: generateFn, data } = useFetch(generateRoadmap);
  const key = `roadmap:${profile.id}`;

  // the last roadmap and ticks are kept in this browser
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      if (stored?.roadmap?.stages) setSaved(stored);
    } catch {}
  }, [key]);

  const keep = (next) => {
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };

  useEffect(() => {
    if (data?.error) toast.error(data.error);
    else if (data) {
      keep({ roadmap: data, done: {} });
      toast.success("Your roadmap is ready");
    }
  }, [data]);

  const create = async (e) => {
    e.preventDefault();
    if (mode === "role" && !role.trim()) return toast.error("Type a target role first");
    if (saved && Object.values(saved.done).some(Boolean) && !window.confirm("A new roadmap will replace this one and its ticks. Continue?")) return;
    await generateFn({ targetRole: mode === "role" ? role : "", extraSkills: extra });
  };

  const stages = saved?.roadmap.stages || [];
  const total = stages.reduce((n, s) => n + s.tasks.length, 0);
  const ticked = stages.reduce((n, s, i) => n + s.tasks.filter((_, j) => saved.done[`${i}-${j}`]).length, 0);
  const percent = total ? Math.round((ticked / total) * 100) : 0;
  const doneIn = (i) => stages[i].tasks.filter((_, j) => saved.done[`${i}-${j}`]).length;

  const current = stages.findIndex((s, i) => doneIn(i) < s.tasks.length);

  return (
    <div className="space-y-8">
      <form onSubmit={create} className="card in space-y-4">
        <div className="flex flex-wrap gap-2">
          {[["profile", "From my profile"], ["role", "For a target role"]].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={mode === value} disabled={value === "profile" && !hasProfile}
              className={`btn ${mode === value ? "" : "ghost"}`} onClick={() => setMode(value)}>
              {label}
            </button>
          ))}
        </div>

        {mode === "role" ? (
          <input className="field" maxLength={80} value={role} onChange={(e) => setRole(e.target.value)} placeholder="For example: AI Engineer" aria-label="Target role" />
        ) : (
          <p className="text-sm text-gray-400">
            Uses your saved profile: {profile.industry}
            {profile.skills.length > 0 && ` (${profile.skills.join(", ")})`}
          </p>
        )}

        <input className="field" maxLength={150} value={extra} onChange={(e) => setExtra(e.target.value)}
          placeholder="Other skills you want to include (optional)" aria-label="Other skills" />

        <div className="flex justify-end">
          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Building..." : saved ? "Make a new roadmap" : "Build my roadmap"}
          </button>
        </div>
      </form>

      {loading && (
        <div className="text-center">
          <p className="dot text-2xl">Planning your path...</p>
          <ReaperLoader />
        </div>
      )}

      {!loading && saved && (
        <>
          <div className="card in">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="dot text-2xl">{saved.roadmap.title}</h2>
              <button type="button" className="btn ghost" onClick={() => {
                try {
                  downloadRoadmapPdf(saved.roadmap, saved.done);
                  toast.success("PDF downloaded");
                } catch {
                  toast.error("Could not make the PDF. Please try again.");
                }
              }}>
                Download PDF
              </button>
            </div>
            <div className="bar"><i style={{ width: `${percent}%` }} /></div>
            <p className="text-xs text-gray-400 mt-2">{ticked} of {total} tasks done ({percent}%). Saved in this browser.</p>
          </div>

          <Quest key={saved.roadmap.title} stages={stages} done={saved.done} percent={percent} ticked={ticked}
            onDone={(id) => keep({ ...saved, done: { ...saved.done, [id]: true } })} />

          <p className="rounded-2xl border border-yellow-600 text-yellow-500 text-sm p-4">
            This roadmap is an AI suggestion, not a rule. You are free to skip, change or add skills.
            Check current job posts for your role before spending weeks on anything.
            You can also explore <a className="underline" href="https://roadmap.sh" target="_blank" rel="noopener noreferrer">roadmap.sh</a>.
          </p>

          <div className="flow">
            {stages.map((stage, i) => (
              <Fragment key={i}>
                {i > 0 && <div className="wire" />}
                <button type="button" className={`node in ${doneIn(i) === stage.tasks.length ? "done" : ""} ${i === current ? "current" : ""}`}
                  style={{ animationDelay: `${i * 90}ms` }}
                  onClick={() => {
                    const el = document.getElementById(`stage-${i}`);
                    if (!el) return;
                    el.open = true;
                    el.scrollIntoView({ behavior: "smooth" });
                  }}>
                  <span className="block font-semibold">{i + 1}. {stage.title}</span>
                  <span className="block text-xs text-gray-400">{stage.duration} · {doneIn(i)}/{stage.tasks.length} done</span>
                </button>
              </Fragment>
            ))}
          </div>

          <div className="space-y-5">
            <h2 className="dot text-3xl">To-do list</h2>
            {stages.map((stage, i) => (
              <details key={i} id={`stage-${i}`} className="card stage space-y-3" open={i === 0 || undefined}>
                <summary className="font-semibold text-lg">{i + 1}. {stage.title} · {doneIn(i)}/{stage.tasks.length}</summary>
                <p className="text-sm text-gray-400">{stage.goal}</p>
                {stage.why && <p className="text-sm"><b>Why it matters:</b> {stage.why}</p>}

                {stage.skills?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Suggested skills</h4>
                    {stage.skills.map((skill) => (
                      <div key={skill.name} className="rounded-2xl border border-white/10 p-3 text-sm">
                        <p className="font-semibold">{skill.name}</p>
                        <p className="text-gray-400">{skill.learn}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {resourcesFor(skill.name).map(([label, url]) => (
                            <a key={label} className="chip" href={url} target="_blank" rel="noopener noreferrer">{label}</a>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {stage.optional?.length > 0 && (
                  <p className="text-sm text-gray-400"><b className="text-white">Optional, only if you like:</b> {stage.optional.join(", ")}</p>
                )}

                <h4 className="font-semibold">To do</h4>
                {stage.tasks.map((task, j) => {
                  const id = `${i}-${j}`;
                  return (
                    <label key={id} className={`todo ${saved.done[id] ? "done" : ""}`}>
                      <input type="checkbox" checked={Boolean(saved.done[id])}
                        onChange={(e) => keep({ ...saved, done: { ...saved.done, [id]: e.target.checked } })} />
                      <span>{task}</span>
                    </label>
                  );
                })}
                {stage.project && <p className="text-sm"><b>Mini project:</b> {stage.project}</p>}
                {stage.ready && <p className="text-sm"><b>Move on when:</b> {stage.ready}</p>}
              </details>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
