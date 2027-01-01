import { redirect } from "next/navigation";
import { industries } from "@/data/industries";
import OnboardingForm from "./_components/onboarding-form";
import { getUserOnboardingStatus } from "@/actions/user";
import { checkUser } from "@/lib/checkUser";

const slug = (name) => name.toLowerCase().replace(/ /g, "-");

export default async function OnboardingPage({ searchParams }) {
  const editing = (await searchParams)?.edit === "1";
  const { isOnboarded } = await getUserOnboardingStatus();

  // onboarded users only come here to edit their profile
  if (isOnboarded && !editing) redirect("/dashboard");

  let initial = null;
  if (isOnboarded) {
    const user = await checkUser();
    // "tech-software-development" -> industry "tech" + "Software Development"
    const [id, ...rest] = user.industry.split("-");
    const industry = industries.find((i) => i.id === id);
    initial = {
      industry: industry?.id || "",
      subIndustry: industry?.subIndustries.find((s) => slug(s) === rest.join("-")) || "",
      experience: String(user.experience ?? ""),
      skills: user.skills?.join(", ") || "",
      bio: user.bio || "",
    };
  }

  return (
    <main>
      <OnboardingForm industries={industries} initial={initial} />
    </main>
  );
}
