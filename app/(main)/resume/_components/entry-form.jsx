"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parse } from "date-fns";
import { entrySchema } from "@/app/lib/schema";
import { Sparkles, X, Loader2 } from "lucide-react";
import { improveWithAI } from "@/actions/resume";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";

const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const date = parse(dateString, "yyyy-MM", new Date());
  return format(date, "MMM yyyy");
};

export function EntryForm({ type, entries, onChange }) {
  const [isAdding, setIsAdding] = useState(false);

  const {
    register,
    handleSubmit: handleValidation,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: "",
      organization: "",
      startDate: "",
      endDate: "",
      description: "",
      current: false,
    },
  });

  const current = watch("current");

  const handleAdd = handleValidation((data) => {
    const formattedEntry = {
      ...data,
      startDate: formatDisplayDate(data.startDate),
      endDate: data.current ? "" : formatDisplayDate(data.endDate),
    };

    onChange([...entries, formattedEntry]);

    reset();
    setIsAdding(false);
  });

  const handleDelete = (index) => {
    const newEntries = entries.filter((_, i) => i !== index);
    onChange(newEntries);
  };

  const {
    loading: isImproving,
    fn: improveWithAIFn,
    data: improvedContent,
    error: improveError,
  } = useFetch(improveWithAI);

  // Add this effect to handle the improvement result
  useEffect(() => {
    if (improvedContent?.error) {
      toast.error(improvedContent.error);
    } else if (improvedContent && !isImproving) {
      setValue("description", improvedContent);
      toast.success("Description improved successfully!");
    }
    if (improveError) {
      toast.error(improveError.message || "Failed to improve description");
    }
  }, [improvedContent, improveError, isImproving, setValue]);

  // Replace handleImproveDescription with this
  const handleImproveDescription = async () => {
    const description = watch("description");
    if (!description) {
      toast.error("Please enter a description first");
      return;
    }

    await improveWithAIFn({
      current: description,
      type: type.toLowerCase(), // 'experience', 'education', or 'project'
    });
  };

  const error = (name) =>
    errors[name] && <p className="text-sm text-red-500 mt-1">{errors[name].message}</p>;

  return (
    <div className="space-y-4">
      {entries.map((item, index) => (
        <div key={index} className="card in">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{item.title} @ {item.organization}</p>
              <p className="text-xs text-gray-400">
                {item.startDate} - {item.current ? "Present" : item.endDate}
              </p>
            </div>
            <button type="button" className="btn ghost" aria-label="Remove entry" onClick={() => handleDelete(index)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-300 whitespace-pre-wrap">{item.description}</p>
        </div>
      ))}

      {isAdding ? (
        <div className="card in space-y-4">
          <h4 className="dot text-xl">Add {type}</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <input className="field" placeholder="Title/Position" {...register("title")} />
              {error("title")}
            </div>
            <div>
              <input className="field" placeholder="Organization/Company" {...register("organization")} />
              {error("organization")}
            </div>
            <label className="text-sm">
              Start month
              <input className="field mt-1" type="month" {...register("startDate")} />
              {error("startDate")}
            </label>
            <label className="text-sm">
              End month
              <input className="field mt-1" type="month" disabled={current} {...register("endDate")} />
              {error("endDate")}
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              {...register("current")}
              onChange={(e) => {
                setValue("current", e.target.checked);
                if (e.target.checked) setValue("endDate", "");
              }}
            />
            Current {type}
          </label>
          <div>
            <textarea className="field h-32" placeholder={`Description of your ${type.toLowerCase()}`} {...register("description")} />
            {error("description")}
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <button type="button" className="btn ghost" onClick={handleImproveDescription} disabled={isImproving || !watch("description")}>
              {isImproving ? (
                <><Loader2 className="inline h-4 w-4 mr-2 animate-spin" />Improving...</>
              ) : (
                <><Sparkles className="inline h-4 w-4 mr-2" />Improve with AI</>
              )}
            </button>
            <div className="flex gap-3">
              <button type="button" className="btn ghost" onClick={() => { reset(); setIsAdding(false); }}>
                Cancel
              </button>
              <button type="button" className="btn" onClick={handleAdd}>Add Entry</button>
            </div>
          </div>
        </div>
      ) : (
        <button type="button" className="btn ghost w-full" onClick={() => setIsAdding(true)}>
          + Add {type}
        </button>
      )}
    </div>
  );
}
