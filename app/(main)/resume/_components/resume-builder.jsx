"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Download, Edit, Loader2, Monitor, Save } from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { useUser } from "@clerk/nextjs";
import { saveResume } from "@/actions/resume";
import useFetch from "@/hooks/use-fetch";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";
import { downloadResumePdf } from "@/lib/resumePdf";
import { EntryForm } from "./entry-form";

const CONTACT = [
  { name: "email", label: "Email", type: "email", placeholder: "your@email.com" },
  { name: "mobile", label: "Mobile Number", type: "tel", placeholder: "+91 98765 43210" },
  { name: "linkedin", label: "LinkedIn URL", type: "url", placeholder: "https://linkedin.com/in/your-profile" },
  { name: "twitter", label: "Twitter/X Profile", type: "url", placeholder: "https://twitter.com/your-handle" },
];
const TEXTS = [
  { name: "summary", label: "Professional Summary", placeholder: "Write a short professional summary..." },
  { name: "skills", label: "Skills", placeholder: "List your key skills..." },
];
const ENTRIES = [
  { name: "experience", label: "Work Experience", type: "Experience" },
  { name: "education", label: "Education", type: "Education" },
  { name: "projects", label: "Projects", type: "Project" },
];

export default function ResumeBuilder({ initialContent }) {
  const [activeTab, setActiveTab] = useState(initialContent ? "preview" : "edit");
  const [previewContent, setPreviewContent] = useState(initialContent);
  const { user } = useUser();
  const [resumeMode, setResumeMode] = useState("preview");

  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      contactInfo: {},
      summary: "",
      skills: "",
      experience: [],
      education: [],
      projects: [],
    },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: saveResult,
    error: saveError,
  } = useFetch(saveResume);

  // Watch form fields for preview updates
  const formValues = watch();

  // Update preview content when form values change
  useEffect(() => {
    if (activeTab === "edit") {
      const newContent = getCombinedContent();
      setPreviewContent(newContent ? newContent : initialContent);
    }
  }, [formValues, activeTab]);

  // Handle save result
  useEffect(() => {
    if (saveResult && !isSaving) {
      toast.success("Resume saved successfully!");
    }
    if (saveError) {
      toast.error(saveError.message || "Failed to save resume");
    }
  }, [saveResult, saveError, isSaving]);

  const getContactMarkdown = () => {
  const { contactInfo } = formValues;
  const parts = [];
  if (contactInfo.email) parts.push(contactInfo.email);
  if (contactInfo.mobile) parts.push(contactInfo.mobile);
  if (contactInfo.linkedin) parts.push(`[LinkedIn](${contactInfo.linkedin})`);
  if (contactInfo.twitter) parts.push(`[Twitter](${contactInfo.twitter})`);

  return parts.length > 0
    ? `# <div align="center">${user?.fullName || ""}</div>\n\n<div align="center">\n\n${parts.join(" | ")}\n\n</div>`
    : "";
};

  const getCombinedContent = () => {
    const { summary, skills, experience, education, projects } = formValues;
    return [
      getContactMarkdown(),
      summary && `## Professional Summary\n\n${summary}`,
      skills && `## Skills\n\n${skills}`,
      entriesToMarkdown(experience, "Work Experience"),
      entriesToMarkdown(education, "Education"),
      entriesToMarkdown(projects, "Projects"),
    ]
      .filter(Boolean)
      .join("\n\n");
  };

  const generatePDF = () => {
    const root = document.getElementById("resume-pdf");
    if (!root?.textContent.trim()) return toast.error("Your resume is empty");
    try {
      const name = (user?.fullName || "My").replace(/[^\w]+/g, "-");
      downloadResumePdf(root, `${name}-Resume.pdf`);
      toast.success("PDF downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF");
    }
  };

  const save = async () => {
    if (!previewContent?.trim()) return toast.error("Your resume is empty");
    await saveResumeFn(previewContent);
  };

  // text edited on the preview tab is saved as it is; the form is checked first
  const onSave =
    activeTab === "preview"
      ? save
      : handleSubmit(save, () => toast.error("Please fill the required fields in the form"));

  const error = (message) => message && <p className="text-sm text-red-500 mt-1">{message}</p>;

  return (
    <div className="container mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-4xl md:text-6xl font-bold">Resume Builder</h1>
        <div className="flex gap-3">
          <button type="button" className="btn ghost" onClick={onSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="inline h-4 w-4 mr-2 animate-spin" /> : <Save className="inline h-4 w-4 mr-2" />}
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button type="button" className="btn" onClick={generatePDF}>
            <Download className="inline h-4 w-4 mr-2" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {[["edit", "Form"], ["preview", "Resume"]].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={activeTab === value} className={`btn ${activeTab === value ? "" : "ghost"}`} onClick={() => setActiveTab(value)}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === "edit" ? (
        // a div, not a form: the entry form's reset() would clear every box inside a parent form
        <div className="space-y-6">
          <section className="card in">
            <h3 className="dot text-2xl mb-4">Contact Information</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {CONTACT.map(({ name, label, ...input }) => (
                <label key={name} className="block text-sm">
                  {label}
                  <input className="field mt-1" {...input} {...register(`contactInfo.${name}`)} />
                  {error(errors.contactInfo?.[name]?.message)}
                </label>
              ))}
            </div>
          </section>

          {TEXTS.map(({ name, label, placeholder }) => (
            <section key={name} className="card in">
              <h3 className="dot text-2xl mb-4">{label}</h3>
              <textarea className="field h-32" placeholder={placeholder} {...register(name)} />
              {error(errors[name]?.message)}
            </section>
          ))}

          {ENTRIES.map(({ name, label, type }) => (
            <section key={name} className="space-y-3">
              <h3 className="dot text-2xl">{label}</h3>
              <Controller
                name={name}
                control={control}
                render={({ field }) => (
                  <EntryForm type={type} entries={field.value} onChange={field.onChange} />
                )}
              />
              {error(errors[name]?.message)}
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <button type="button" className="btn ghost" onClick={() => setResumeMode(resumeMode === "preview" ? "edit" : "preview")}>
            {resumeMode === "preview" ? (
              <><Edit className="inline h-4 w-4 mr-2" />Edit Text</>
            ) : (
              <><Monitor className="inline h-4 w-4 mr-2" />Show Preview</>
            )}
          </button>

          {resumeMode === "preview" ? (
            <div className="sheet in" data-color-mode="light">
              <MDEditor.Markdown source={previewContent || "Fill in the form to see your resume here."} />
            </div>
          ) : (
            <>
              <div className="flex p-3 gap-2 items-center border border-yellow-600 text-yellow-500 rounded-2xl text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                If you change the form after this, your text edits here will be lost.
              </div>
              <div className="editor" data-color-mode="dark">
                <MDEditor value={previewContent} onChange={setPreviewContent} height={700} preview="edit" />
              </div>
            </>
          )}
        </div>
      )}

      {/* hidden copy that the PDF is built from; kept outside the tabs so download works on both */}
      <div className="hidden">
        <div id="resume-pdf">
          <ReactMarkdown
            rehypePlugins={[rehypeRaw]}
            components={{
              a: ({ href, children }) => {
                let link = href;
                if (href?.includes("@") && !href.startsWith("mailto:")) link = `mailto:${href}`;
                else if (/^[0-9+\-()\s]+$/.test(href)) link = `tel:${href.replace(/\s+/g, "")}`;
                return <a href={link}>{children}</a>;
              },
            }}
          >
            {previewContent || ""}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
