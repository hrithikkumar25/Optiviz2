import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
      process.env.CLERK_SECRET_KEY?.trim()
  );
}

export async function getAuthUserId() {
  if (isClerkConfigured()) {
    const { userId } = await auth();
    return userId;
  }

  const sessionUser = await getSessionUser();
  return sessionUser?.clerkUserId || null;
}

export async function getOrCreateUser(options = {}) {
  if (isClerkConfigured()) {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    return await db.user.upsert({
      where: { clerkUserId: userId },
      create: {
        clerkUserId: userId,
        email: "",
        name: "User",
      },
      update: {},
      ...options,
    });
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) throw new Error("Unauthorized");

  if (options?.include) {
    return await db.user.findUnique({
      where: { id: sessionUser.id },
      ...options,
    });
  }

  return sessionUser;
}
