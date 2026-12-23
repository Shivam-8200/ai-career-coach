import { db } from "@/lib/prisma";
import { inngest } from "./client";
import { generateAIInsights } from "@/lib/ai/insights";

export const generateIndustryInsights = inngest.createFunction(
  { id: "generate-industry-insights", name: "Generate Industry Insights" },
  { cron: "0 0 * * 0" }, // every Sunday midnight
  async ({ step }) => {
    const industries = await step.run("fetch-industries", () =>
      db.industryInsight.findMany({ select: { industry: true } })
    );

    for (const { industry } of industries) {
      // each step retries on its own if Gemini fails
      const insights = await step.run(`generate-${industry}`, () =>
        generateAIInsights(industry)
      );

      await step.run(`update-${industry}`, () =>
        db.industryInsight.update({
          where: { industry },
          data: {
            ...insights,
            lastUpdated: new Date(),
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        })
      );
    }
  }
);