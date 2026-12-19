"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signSessionToken, SESSION_COOKIE } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";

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
  try {
    const res = await springFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password, targetRole }),
    });
    if (res?.user?.id) {
      await setSessionCookie(res.user.id);
    }
    revalidatePath("/");
    return { success: true, redirectTo: res.redirectTo || "/onboarding" };
  } catch (error) {
    return { error: error.message || "Failed to create account" };
  }
}

export async function signInUser({ email, password }) {
  try {
    const res = await springFetch("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (res?.user?.id) {
      await setSessionCookie(res.user.id);
    }
    revalidatePath("/");
    return { success: true, redirectTo: res.redirectTo || "/dashboard" };
  } catch (error) {
    return { error: error.message || "Invalid email or password" };
  }
}

export async function googleQuickSignIn({ name, email }) {
  try {
    const res = await springFetch("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ name, email }),
    });
    if (res?.user?.id) {
      await setSessionCookie(res.user.id);
    }
    revalidatePath("/");
    return { success: true, redirectTo: res.redirectTo || "/dashboard" };
  } catch (error) {
    return { error: error.message || "Google sign-in failed" };
  }
}

export async function signOutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  revalidatePath("/");
  redirect("/");
}
