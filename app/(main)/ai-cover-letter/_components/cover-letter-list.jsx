"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/actions/cover-letter";

export default function CoverLetterList({ coverLetters }) {
  const router = useRouter();

  const handleDelete = async (id) => {
    try {
      await deleteCoverLetter(id);
      toast.success("Cover letter deleted successfully!");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete cover letter");
    }
  };

  if (!coverLetters?.length) {
    return (
      <div className="card in text-center">
        <p className="dot text-2xl mb-2">No cover letters yet</p>
        <p className="text-gray-400">Click Create New to write your first one.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {coverLetters.map((letter, i) => (
        <div key={letter.id} className="letter in" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
          <button className="row" onClick={() => router.push(`/ai-cover-letter/${letter.id}`)}>
            <div className="flex flex-wrap items-center gap-2 font-semibold text-lg">
              {letter.jobTitle} at {letter.companyName}
              {i === 0 && <span className="rounded-full bg-white px-2 text-xs font-bold text-black">Latest</span>}
            </div>
            <div className="text-xs text-gray-400 mb-1">Created {format(new Date(letter.createdAt), "PPP")}</div>
            <div className="text-sm text-gray-300 line-clamp-2">{letter.jobDescription}</div>
          </button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="btn ghost" aria-label="Delete cover letter">
                <Trash2 className="h-4 w-4" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Cover Letter?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your cover letter for{" "}
                  {letter.jobTitle} at {letter.companyName}.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => handleDelete(letter.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ))}
    </div>
  );
}
