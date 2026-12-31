import { Brain, Target, Trophy } from "lucide-react";

export default function StatsCards({ assessments }) {
  const list = assessments || [];
  const average = list.length
    ? list.reduce((sum, a) => sum + a.quizScore, 0) / list.length
    : 0;
  // assessments arrive oldest first, so the latest one is at the end
  const latest = list.at(-1)?.quizScore ?? 0;
  const questions = list.reduce((sum, a) => sum + a.questions.length, 0);

  const cards = [
    { title: "Average Score", value: `${average.toFixed(1)}%`, note: "Across all assessments", Icon: Trophy, bar: average },
    { title: "Questions Practiced", value: questions, note: "Total questions", Icon: Brain },
    { title: "Latest Score", value: `${latest.toFixed(1)}%`, note: "Most recent quiz", Icon: Target, bar: latest },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {cards.map(({ title, value, note, Icon, bar }, i) => (
        <div key={title} className="card stat in" style={{ animationDelay: `${i * 90}ms` }}>
          <div className="flex items-center justify-between text-sm text-gray-400">
            {title}
            <Icon className="h-5 w-5" />
          </div>
          <div className="dot text-4xl my-3">{value}</div>
          {bar !== undefined && (
            <div className="bar mb-2"><i style={{ width: `${bar}%` }} /></div>
          )}
          <p className="text-xs text-gray-400">{note}</p>
        </div>
      ))}
    </div>
  );
}