"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateUser } from "@/lib/auth-helper";
import { generateAIInsights } from "./dashboard";

export async function updateUser(data) {
  const user = await getOrCreateUser();

  try {
    let industryInsight = await db.industryInsight.findUnique({
      where: { industry: data.industry },
    });

    if (!industryInsight) {
      const insights = await generateAIInsights(data.industry);
      industryInsight = await db.industryInsight.create({
        data: {
          industry: data.industry,
          salaryRanges: JSON.stringify(insights.salaryRanges || []),
          growthRate: Number(insights.growthRate) || 8.5,
          demandLevel: insights.demandLevel || "High",
          topSkills: JSON.stringify(insights.topSkills || []),
          marketOutlook: insights.marketOutlook || "Positive",
          keyTrends: JSON.stringify(insights.keyTrends || []),
          recommendedSkills: JSON.stringify(insights.recommendedSkills || []),
          lastUpdated: new Date(),
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        industry: data.industry,
        experience: Number(data.experience),
        bio: data.bio,
        skills: Array.isArray(data.skills)
          ? data.skills.join(", ")
          : data.skills,
      },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    return { success: true, user: updatedUser };
  } catch (error) {
    console.error("Profile update error:", error);
    throw new Error("Failed to update profile");
  }
}

export async function getUserOnboardingStatus() {
  try {
    const user = await getOrCreateUser();
    return {
      isOnboarded: !!user?.industry,
    };
  } catch (error) {
    console.error("Onboarding status error:", error);
    return { isOnboarded: false };
  }
}
