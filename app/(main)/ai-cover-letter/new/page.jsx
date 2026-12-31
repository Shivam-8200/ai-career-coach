import Link from "next/link";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export default function NewCoverLetterPage() {
  return (
    <div className="container mx-auto max-w-3xl py-6">
      <Link href="/ai-cover-letter" className="btn ghost">← Back to Cover Letters</Link>
      <h1 className="text-4xl md:text-6xl font-bold mt-5 mb-2">Create Cover Letter</h1>
      <p className="text-gray-400 mb-6">Tell us about the job and get a letter made for it.</p>
      <CoverLetterGenerator />
    </div>
  );
}
