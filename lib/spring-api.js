export const SPRING_BOOT_URL =
  process.env.SPRING_BOOT_URL?.trim() || "http://localhost:8080";

export async function springFetch(path, options = {}) {
  const url = `${SPRING_BOOT_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Spring Boot error (${res.status})`);
  }

  return data;
}
