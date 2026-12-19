"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";

export async function updateUser(data) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  const res = await springFetch("/api/users/profile", {
    method: "PUT",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify(data),
  });

  revalidatePath("/");
  revalidatePath("/dashboard");
  return res;
}

export async function getUserOnboardingStatus() {
  try {
    const user = await getSessionUser();
    if (!user) return { isOnboarded: false };
    return await springFetch("/api/users/onboarding-status", {
      headers: { "X-User-Id": user.id },
    });
  } catch {
    return { isOnboarded: false };
  }
}
