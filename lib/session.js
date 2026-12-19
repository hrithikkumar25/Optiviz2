import { cookies } from "next/headers";
import crypto from "crypto";
import { springFetch } from "@/lib/spring-api";

export const SESSION_COOKIE = "optiviz_session";
const SECRET = process.env.AUTH_SECRET || "optiviz-local-auth-secret-2026";

export function signSessionToken(userId) {
  const sig = crypto.createHmac("sha256", SECRET).update(userId).digest("hex");
  return `${userId}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes(".")) return null;
  const [userId, sig] = token.split(".");
  if (!userId || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(userId).digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) {
    return null;
  }
  return userId;
}

export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    const userId = verifySessionToken(token);
    if (!userId) return null;

    return await springFetch(`/api/auth/user/${encodeURIComponent(userId)}`);
  } catch {
    return null;
  }
}
