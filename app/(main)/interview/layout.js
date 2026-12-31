import { Suspense } from "react";
import ReaperLoader from "@/components/reaper-loader";

export default function Layout({ children }) {
  return (
    <div className="px-5">
      <Suspense fallback={<ReaperLoader />}>
        {children}
      </Suspense>
    </div>
  );
}