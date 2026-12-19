"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  SESSION_COOKIE,
} from "@/lib/session";

async function setSessionCookie(userId) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function signUpUser({ name, email, password, targetRole }) {
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail || !password || password.length < 6) {
    return { error: "Please enter a valid email and password (min 6 characters)." };
  }

  const existing = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  const user = await db.user.create({
    data: {
      clerkUserId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      email: normalizedEmail,
      name: (name || "OptiViz User").trim(),
      passwordHash: hashPassword(password),
      bio: targetRole ? `Aspiring ${targetRole}` : null,
    },
  });

  await setSessionCookie(user.id);
  revalidatePath("/");
  return { success: true, redirectTo: "/onboarding" };
}

export async function signInUser({ email, password }) {
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return { error: "Email and password are required." };
  }

  const user = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Invalid email or password." };
  }

  await setSessionCookie(user.id);
  revalidatePath("/");
  return {
    success: true,
    redirectTo: user.industry ? "/dashboard" : "/onboarding",
  };
}

export async function googleQuickSignIn({ name, email }) {
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    return { error: "Please enter a valid Google email address." };
  }

  const user = await db.user.upsert({
    where: { email: normalizedEmail },
    create: {
      clerkUserId: `google_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      email: normalizedEmail,
      name: (name || normalizedEmail.split("@")[0]).trim(),
    },
    update: {
      name: name?.trim() || undefined,
    },
  });

  await setSessionCookie(user.id);
  revalidatePath("/");
  return {
    success: true,
    redirectTo: user.industry ? "/dashboard" : "/onboarding",
  };
}

export async function signOutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  revalidatePath("/");
  redirect("/");
}
