import { Suspense } from "react";
import ReaperLoader from "@/components/reaper-loader";
import "../interview/interview.css";
import "../ai-cover-letter/cover.css";
import "./resume.css";

export default function Layout({ children }) {
  return (
    <div className="qz px-5">
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Doto:wght,ROND@100..900,100&display=swap"
      />
      <Suspense fallback={<ReaperLoader />}>{children}</Suspense>
    </div>
  );
}
