"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { generateCoverLetter } from "@/actions/cover-letter";
import useFetch from "@/hooks/use-fetch";
import { coverLetterSchema } from "@/app/lib/schema";
import ReaperLoader from "@/components/reaper-loader";

const FIELDS = [
  { name: "companyName", label: "Company name", placeholder: "Enter company name" },
  { name: "jobTitle", label: "Job title", placeholder: "Enter job title" },
];

export default function CoverLetterGenerator() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(coverLetterSchema),
  });
  const { loading: generating, fn: generateLetterFn, data: letter } = useFetch(generateCoverLetter);

  useEffect(() => {
    if (letter?.error) toast.error(letter.error);
    else if (letter) {
      toast.success("Cover letter generated successfully!");
      router.push(`/ai-cover-letter/${letter.id}`);
    }
  }, [letter]);

  const onSubmit = async (data) => {
    try {
      await generateLetterFn(data);
    } catch (error) {
      toast.error(error.message || "Failed to generate cover letter");
    }
  };

  const error = (name) =>
    errors[name] && <p className="text-sm text-red-500 mt-1">{errors[name].message}</p>;

  // stays on screen until the letter page opens, so it is clear where the letter went
  if (letter && !letter.error && !generating) {
    return (
      <div className="card in text-center" role="status">
        <p className="dot text-2xl mb-2">Your cover letter is ready</p>
        <p className="text-gray-400 mb-5">
          Opening it now. It is also saved in My Cover Letters.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/ai-cover-letter/${letter.id}`} className="btn">Open my letter</Link>
          <Link href="/ai-cover-letter" className="btn ghost">See all cover letters</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {generating && (
        <div className="text-center mb-5">
          <p className="dot text-2xl">Writing your letter...</p>
          <ReaperLoader />
        </div>
      )}
      {/* the form stays mounted while generating, so typed text is not lost on an error */}
      <form onSubmit={handleSubmit(onSubmit)} className={`card in space-y-5 ${generating ? "hidden" : ""}`}>
        <div className="grid gap-5 md:grid-cols-2">
          {FIELDS.map(({ name, label, placeholder }) => (
            <label key={name} className="block text-sm">
              {label}
              <input className="field mt-2" placeholder={placeholder} {...register(name)} />
              {error(name)}
            </label>
          ))}
        </div>
        <label className="block text-sm">
          Job description
          <textarea className="field mt-2 h-40" placeholder="Paste the job description here" {...register("jobDescription")} />
          {error("jobDescription")}
        </label>
        <div className="flex justify-end">
          <button type="submit" className="btn" disabled={generating}>Generate Cover Letter</button>
        </div>
      </form>
    </>
  );
}
