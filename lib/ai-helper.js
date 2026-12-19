import { GoogleGenerativeAI } from "@google/generative-ai";

export async function generateWithAI(prompt, fallbackFn) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const result = await model.generateContent(prompt);
      const text = result.response.text()?.trim();
      if (text) return text;
    } catch (error) {
      console.warn(
        "Gemini API unavailable, using intelligent local fallback:",
        error?.message || error
      );
    }
  }

  return typeof fallbackFn === "function" ? fallbackFn() : "";
}

export function parseUserSkills(skills) {
  if (!skills) return [];
  if (Array.isArray(skills)) return skills;
  try {
    const parsed = JSON.parse(skills);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to comma-separated string
  }
  return String(skills)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
