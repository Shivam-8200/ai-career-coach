import Link from "next/link";
import { getCoverLetters } from "@/actions/cover-letter";
import CoverLetterList from "./_components/cover-letter-list";

export default async function CoverLetterPage() {
  const coverLetters = await getCoverLetters();

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
        <h1 className="text-4xl md:text-6xl font-bold">My Cover Letters</h1>
        <Link href="/ai-cover-letter/new" className="btn">+ Create New</Link>
      </div>
      <CoverLetterList coverLetters={coverLetters} />
    </div>
  );
}
