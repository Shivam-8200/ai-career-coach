"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import QuizResult from "./quiz-result";
import "../interview.css";

const color = (score) => (score >= 70 ? "#22c55e" : score >= 50 ? "#eab308" : "#ef4444");

export default function QuizList({ assessments }) {
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  // saved oldest first (the chart needs that), shown newest first
  const history = (assessments || [])
    .map((a, i) => ({ ...a, number: i + 1 }))
    .reverse();

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="dot text-3xl">Recent Quizzes</h2>
          <p className="text-sm text-gray-400">Latest first. Click a quiz to review it.</p>
        </div>
        <button className="btn" onClick={() => router.push("/interview/mock")}>
          Start New Quiz
        </button>
      </div>

      {history.length === 0 && <p className="text-gray-400">No quizzes yet. Start your first one.</p>}

      <div className="space-y-3">
        {history.map((a, i) => (
          <button
            key={a.id}
            className="row in"
            style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}
            onClick={() => setSelectedQuiz(a)}
          >
            <div className="dot text-2xl w-20 shrink-0" style={{ color: color(a.quizScore), WebkitTextFillColor: color(a.quizScore) }}>
              {Math.round(a.quizScore)}%
            </div>
            <div className="min-w-0">
              <p className="font-semibold">
                Quiz {a.number}
                {i === 0 && <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs text-black">Latest</span>}
              </p>
              <p className="text-xs text-gray-400">{format(new Date(a.createdAt), "MMM dd, yyyy • HH:mm")}</p>
              {a.improvementTip && <p className="mt-1 text-sm text-gray-300">💡 {a.improvementTip}</p>}
            </div>
          </button>
        ))}
      </div>

      <Dialog open={!!selectedQuiz} onOpenChange={() => setSelectedQuiz(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle className="sr-only">Quiz result</DialogTitle>
          </DialogHeader>
          <QuizResult result={selectedQuiz} hideStartNew />
        </DialogContent>
      </Dialog>
    </div>
  );
}
