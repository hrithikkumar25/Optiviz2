"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";

export async function getResume() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch("/api/resume", {
    headers: { "X-User-Id": user.id },
  });
}

export async function saveResume(payload) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  const isString = typeof payload === "string";
  const body = {
    title: isString ? "My Resume" : payload?.title || "My Resume",
    content: isString ? payload : payload?.content || "",
    formData:
      !isString && payload?.formData
        ? typeof payload.formData === "string"
          ? payload.formData
          : JSON.stringify(payload.formData)
        : undefined,
    atsScore: !isString ? payload?.atsScore : undefined,
  };

  const saved = await springFetch("/api/resume", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify(body),
  });

  revalidatePath("/resume");
  return saved;
}

export async function improveWithAI({ current, type }) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  const res = await springFetch("/api/resume/improve", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify({ current, type }),
  });
  return res.improved;
}

export async function analyzeResumeATS({ content, targetRole }) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch("/api/resume/ats", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify({ content, targetRole }),
  });
}
