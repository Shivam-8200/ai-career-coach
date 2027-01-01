"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "@/lib/ai/insights";
import { checkUser } from "@/lib/checkUser";
import { rateLimit } from "@/lib/redis";

export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await checkUser();
  if (!user) throw new Error("User not found");

  // editing to a new industry calls the AI, so limit it (first onboarding is not limited)
  if (user.industry && user.industry !== data.industry) {
    try {
      await rateLimit("profile", user.id, 5);
    } catch {
      return { error: "Profile change limit reached. Please try again later." };
    }
  }

  try {
    // Slow AI call happens OUTSIDE the transaction
    const existing = await db.industryInsight.findUnique({
      where: { industry: data.industry },
    });
    const generated = existing ? null : await generateAIInsights(data.industry);

    const updatedUser = await db.$transaction(async (tx) => {
      if (!existing) {
        await tx.industryInsight.upsert({
          where: { industry: data.industry },
          update: {},
          create: {
            industry: data.industry,
            ...generated,
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        });
      }
      return tx.user.update({
        where: { id: user.id },
        data: {
          industry: data.industry,
          experience: data.experience,
          bio: data.bio,
          skills: data.skills,
        },
      });
    });

    revalidatePath("/");
    return { success: true, user: updatedUser };
  } catch (error) {
    console.error("Error updating user and industry:", error.message);
    throw new Error("Failed to update profile: " + error.message);
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // creates the user first if this is their very first visit
  const user = await checkUser();
  if (!user) throw new Error("User not found");

  return { isOnboarded: !!user.industry };
}
