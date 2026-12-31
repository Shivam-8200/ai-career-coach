import Link from "next/link";
import { getCoverLetter } from "@/actions/cover-letter";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function CoverLetterViewPage({ params }) {
  const { id } = await params;
  const letter = await getCoverLetter(id);

  return (
    <div className="container mx-auto py-6">
      <Link href="/ai-cover-letter" className="btn ghost">← Back to Cover Letters</Link>
      {letter ? (
        <>
          <h1 className="text-3xl md:text-5xl font-bold my-5">
            {letter.jobTitle} at {letter.companyName}
          </h1>
          <CoverLetterPreview
            content={letter.content}
            fileName={`Cover-Letter-${letter.companyName}.pdf`.replace(/[^\w.-]+/g, "-")}
          />
        </>
      ) : (
        <p className="card mt-5">This cover letter was not found. It may have been deleted.</p>
      )}
    </div>
  );
}
