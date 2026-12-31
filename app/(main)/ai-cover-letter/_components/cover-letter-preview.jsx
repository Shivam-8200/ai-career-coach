"use client";

import { useRef } from "react";
import MDEditor from "@uiw/react-md-editor";
import { toast } from "sonner";
import { downloadLetterPdf } from "./letter-pdf";

export default function CoverLetterPreview({ content, fileName }) {
  const sheet = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sheet.current.innerText);
      toast.success("Letter copied");
    } catch {
      toast.error("Could not copy. Select the text and copy it.");
    }
  };

  const download = () => {
    try {
      downloadLetterPdf(sheet.current, fileName);
      toast.success("PDF downloaded");
    } catch {
      toast.error("Could not make the PDF. Please try again.");
    }
  };

  return (
    <div className="py-2">
      <div className="flex justify-center gap-3 mb-5">
        <button className="btn ghost" onClick={copy}>Copy text</button>
        <button className="btn" onClick={download}>Download PDF</button>
      </div>
      <div ref={sheet} className="sheet in" data-color-mode="light">
        <MDEditor.Markdown source={content} />
      </div>
    </div>
  );
}
