import { getAssessments } from "@/actions/interview";
import StatsCards from "./_components/stats-cards";
import PerformanceChart from "./_components/performace-chart";
import QuizList from "./_components/quiz-list";
import "./interview.css";

export default async function InterviewPrepPage() {
  const assessments = await getAssessments();

  return (
    <div className="qz">
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Doto:wght,ROND@100..900,100&display=swap"
      />
      <h1 className="text-4xl md:text-6xl font-bold mb-5">Interview Preparation</h1>
      <div className="space-y-6">
        <StatsCards assessments={assessments} />
        <PerformanceChart assessments={assessments} />
        <QuizList assessments={assessments} />
      </div>
    </div>
  );
}
