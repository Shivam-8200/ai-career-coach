import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import ReaperLoader from "@/components/reaper-loader";
import "../interview/interview.css";
import "./roadmap.css";

export default async function Layout({ children }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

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
