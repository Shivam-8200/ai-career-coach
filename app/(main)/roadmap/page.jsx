import { getRoadmapProfile } from "@/actions/roadmap";
import Roadmap from "./_components/roadmap";

export default async function RoadmapPage() {
  const profile = await getRoadmapProfile();

  return (
    <div className="container mx-auto max-w-3xl py-6">
      <h1 className="text-4xl md:text-6xl font-bold mb-2">Career Roadmap</h1>
      <p className="text-gray-400 mb-6">A step by step plan you can tick off and download.</p>
      <Roadmap profile={profile} />
    </div>
  );
}
