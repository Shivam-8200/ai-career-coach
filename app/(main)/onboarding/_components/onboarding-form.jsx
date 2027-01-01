"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";
import { onboardingSchema } from "@/app/lib/schema";
import { updateUser } from "@/actions/user";

// extra interests are saved with the skills under this label, so no database change is needed
const TAG = "Interest: ";
const MAX_EXTRAS = 5;
const splitList = (text) => String(text || "").split(",").map((s) => s.trim()).filter(Boolean);

const OnboardingForm = ({ industries, initial }) => {
  const router = useRouter();
  const editing = Boolean(initial);
  const saved = splitList(initial?.skills);
  const [extras, setExtras] = useState(saved.filter((s) => s.startsWith(TAG)).map((s) => s.slice(TAG.length)));
  const [custom, setCustom] = useState("");
  const { loading, fn: updateUserFn, data: result } = useFetch(updateUser);
  const { register, handleSubmit, formState: { errors, isSubmitted }, setValue, watch } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: initial
      ? { ...initial, skills: saved.filter((s) => !s.startsWith(TAG)).join(", ") }
      : { industry: "", subIndustry: "", experience: "", skills: "", bio: "" },
  });

  const industryId = watch("industry");
  const sub = watch("subIndustry");
  const skills = splitList(watch("skills"));
  const industry = industries.find((i) => i.id === industryId);
  const pick = (name, value) => setValue(name, value, { shouldValidate: isSubmitted });

  // the main specialization is never repeated as an extra
  const chosen = extras.filter((name) => name !== sub);
  const toggleExtra = (name) => {
    if (extras.includes(name)) return setExtras(extras.filter((x) => x !== name));
    if (chosen.length >= MAX_EXTRAS) return toast.error(`You can add up to ${MAX_EXTRAS} extra interests`);
    setExtras([...extras, name]);
  };
  const addCustom = () => {
    const name = custom.replace(/,/g, " ").trim();
    if (!name) return;
    if (!chosen.some((x) => x.toLowerCase() === name.toLowerCase())) toggleExtra(name);
    setCustom("");
  };

  const onSubmit = async (values) => {
    try {
      await updateUserFn({
        ...values,
        skills: [...(values.skills || []), ...chosen.map((name) => TAG + name)],
        industry: `${values.industry}-${values.subIndustry.toLowerCase().replace(/ /g, "-")}`,
      });
    } catch (error) {
      console.error("Onboarding error:", error);
    }
  };

  useEffect(() => {
    if (result?.error) toast.error(result.error);
    else if (result?.success) {
      toast.success(editing ? "Profile updated" : "Profile completed successfully!");
      router.push("/dashboard");
      router.refresh();
    }
  }, [result]);

  const error = (name) =>
    errors[name] && <p className="text-sm text-red-500 mt-2">{errors[name].message}</p>;

  return (
    <div className="mx-auto max-w-3xl py-6">
      <h1 className="text-4xl md:text-6xl font-bold mb-2">
        {editing ? "Edit Your Profile" : "Complete Your Profile"}
      </h1>
      <p className="text-gray-400 mb-6">
        Your dashboard, quizzes, cover letters and roadmap are built from these answers.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <section className="card in">
          <h2 className="dot text-2xl mb-4">Industry</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {industries.map((item) => (
              <button key={item.id} type="button" className="tile" aria-pressed={industryId === item.id}
                onClick={() => {
                  // clicking the selected one again removes it
                  pick("industry", item.id === industryId ? "" : item.id);
                  setValue("subIndustry", "");
                }}>
                {item.name}
              </button>
            ))}
          </div>
          {error("industry")}
        </section>

        {industry && (
          <section key={industry.id} className="card in">
            <h2 className="dot text-2xl">Main specialization</h2>
            <p className="text-sm text-gray-400 mb-4">Pick one. It decides your dashboard. Click it again to remove it.</p>
            <div className="flex flex-wrap gap-2">
              {industry.subIndustries.map((name) => (
                <button key={name} type="button" className="pill-pick" aria-pressed={sub === name}
                  onClick={() => pick("subIndustry", sub === name ? "" : name)}>
                  {name}
                </button>
              ))}
            </div>
            {error("subIndustry")}
          </section>
        )}

        {industry && (
          <section className="card in space-y-4">
            <div>
              <h2 className="dot text-2xl">Also interested in</h2>
              <p className="text-sm text-gray-400">Optional, up to {MAX_EXTRAS}. Click again to remove.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...new Set([...industry.subIndustries, ...chosen])].filter((name) => name !== sub).map((name) => (
                <button key={name} type="button" className="pill-pick" aria-pressed={chosen.includes(name)}
                  onClick={() => toggleExtra(name)}>
                  {name}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <input className="field" maxLength={40} value={custom} aria-label="Add your own interest"
                placeholder="Not in the list? Type your own" onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  addCustom();
                }} />
              <button type="button" className="btn ghost" onClick={addCustom}>Add</button>
            </div>
          </section>
        )}

        <section className="card in space-y-5">
          <h2 className="dot text-2xl">About you</h2>
          <label className="block text-sm">
            Years of experience
            <input className="field mt-2" type="number" min="0" max="50" placeholder="0 if you are a fresher" {...register("experience")} />
            {error("experience")}
          </label>
          <label className="block text-sm">
            Skills (separate with commas)
            <input className="field mt-2" placeholder="For example: React, Node.js, Python" {...register("skills")} />
            {error("skills")}
          </label>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map((s, i) => <span key={i} className="tag">{s}</span>)}
            </div>
          )}
          <label className="block text-sm">
            Professional bio
            <textarea className="field mt-2 h-32" placeholder="Tell us about your professional background..." {...register("bio")} />
            {error("bio")}
          </label>
        </section>

        <div className="flex justify-end gap-3">
          {editing && <Link href="/dashboard" className="btn ghost">Cancel</Link>}
          <button type="submit" className="btn" disabled={loading}>
            {loading && <Loader2 className="inline mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Saving..." : editing ? "Save changes" : "Complete Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OnboardingForm;
