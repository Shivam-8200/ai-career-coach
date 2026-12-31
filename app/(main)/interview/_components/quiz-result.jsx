"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import "../interview.css";

function getMotivation(score) {
  if (score === 100) return { color: "#facc15", message: "Perfect score! Keep shining. 🏆" };
  if (score >= 70) return { color: "#22c55e", message: "Awesome work! Keep pushing higher. 🔥" };
  if (score >= 50) return { color: "#8ea2ff", message: "Good effort! You're improving. 🚀" };
  return { color: "#ef4444", message: "Don't worry. Every mistake is a step forward. 🌱" };
}

export default function QuizResult({ result, hideStartNew = false, onStartNew }) {
  const score = result?.quizScore;

  useEffect(() => {
    if (score === 100) confetti({ particleCount: 180, spread: 100, origin: { y: 0.6 } });
  }, [score]);

  if (!result) return null;
  const { color, message } = getMotivation(score);
  const right = result.questions.filter((q) => q.isCorrect).length;

  return (
    <div className="qz space-y-6 text-white">
      <div className="text-center space-y-3 in">
        <h2 className="dot text-3xl">Quiz Results</h2>
        <div className="ring" style={{ "--v": score, "--c": color }}>
          <span className="dot">{Math.round(score)}%</span>
        </div>
        <p className="font-semibold" style={{ color }}>{message}</p>
        <p className="text-sm text-gray-400">{right} of {result.questions.length} correct</p>
      </div>

      {result.improvementTip && (
        <div className="card in">
          <p className="font-semibold">💡 Improvement tip</p>
          <p className="text-sm text-gray-300 mt-1">{result.improvementTip}</p>
        </div>
      )}

      <div className="space-y-3">
        {result.questions.map((q, i) => (
          <div
            key={i}
            className={`item in ${q.isCorrect ? "right" : "wrong"}`}
            style={{ animationDelay: `${Math.min(i, 6) * 80}ms` }}
          >
            <p className="font-medium">{q.isCorrect ? "✅" : "❌"} {q.question}</p>
            <p className="text-sm text-gray-300 mt-2">Your answer: {q.userAnswer}</p>
            {!q.isCorrect && <p className="text-sm text-gray-300">Correct answer: {q.answer}</p>}
            <p className="text-sm mt-3 rounded-2xl bg-black/40 p-3">{q.explanation}</p>
          </div>
        ))}
      </div>

      {!hideStartNew && (
        <button className="btn w-full" onClick={onStartNew}>Start New Quiz</button>
      )}
    </div>
  );
}
