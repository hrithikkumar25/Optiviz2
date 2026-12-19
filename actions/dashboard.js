"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";

export async function getIndustryInsights(forceRefresh = false) {
  const user = await getSessionUser();
  if (!user) return null;

  const data = await springFetch(
    `/api/dashboard/insights?refresh=${forceRefresh ? "true" : "false"}`,
    {
      headers: { "X-User-Id": user.id },
    }
  );

  if (forceRefresh) {
    revalidatePath("/dashboard");
  }
  return data;
}

export async function refreshIndustryInsights() {
  return await getIndustryInsights(true);
}
