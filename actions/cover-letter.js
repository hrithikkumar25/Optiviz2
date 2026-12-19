"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";

export async function generateCoverLetter(data) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  const created = await springFetch("/api/cover-letters", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify(data),
  });

  revalidatePath("/ai-cover-letter");
  return created;
}

export async function getCoverLetters() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch("/api/cover-letters", {
    headers: { "X-User-Id": user.id },
  });
}

export async function getCoverLetter(id) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch(`/api/cover-letters/${encodeURIComponent(id)}`, {
    headers: { "X-User-Id": user.id },
  });
}

export async function updateCoverLetter(id, content) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  const updated = await springFetch(`/api/cover-letters/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify({ content }),
  });

  revalidatePath(`/ai-cover-letter/${id}`);
  revalidatePath("/ai-cover-letter");
  return updated;
}

export async function deleteCoverLetter(id) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  const deleted = await springFetch(`/api/cover-letters/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { "X-User-Id": user.id },
  });

  revalidatePath("/ai-cover-letter");
  return deleted;
}
