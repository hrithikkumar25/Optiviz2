"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateUser } from "@/lib/auth-helper";
import { generateWithAI, parseUserSkills } from "@/lib/ai-helper";

export async function getResume() {
  const user = await getOrCreateUser();

  const resume = await db.resume.findFirst({
    where: { userId: user.id },
  });

  return { resume, user };
}

export async function saveResume(payload) {
  const user = await getOrCreateUser();

  const isString = typeof payload === "string";
  const content = isString ? payload : payload?.content || "";
  const title = isString ? "My Resume" : payload?.title || "My Resume";
  const formData =
    !isString && payload?.formData
      ? typeof payload.formData === "string"
        ? payload.formData
        : JSON.stringify(payload.formData)
      : undefined;
  const atsScore = !isString ? payload?.atsScore : undefined;

  try {
    const existingResume = await db.resume.findFirst({
      where: { userId: user.id },
    });

    if (existingResume) {
      const updated = await db.resume.update({
        where: { id: existingResume.id },
        data: {
          title,
          content,
          ...(formData !== undefined ? { formData } : {}),
          ...(atsScore !== undefined ? { atsScore } : {}),
        },
      });

      revalidatePath("/resume");
      return updated;
    } else {
      const created = await db.resume.create({
        data: {
          userId: user.id,
          title,
          content,
          formData: formData || null,
          atsScore: atsScore ?? null,
        },
      });

      revalidatePath("/resume");
      return created;
    }
  } catch (error) {
    console.error("Resume save error:", error);
    throw new Error("Failed to save resume");
  }
}

export async function improveWithAI({ current, type }) {
  const user = await getOrCreateUser();
  const skills = parseUserSkills(user.skills);

  const prompt = `
    As an expert resume writer, improve the following ${type} description for a ${
    user.industry || "technology"
  } professional${skills.length ? ` with skills in ${skills.join(", ")}` : ""}.
    Make it more impactful, quantifiable, and aligned with industry standards.
    Current content: "${current}"

    Requirements:
    1. Use strong action verbs
    2. Include metrics and results where possible
    3. Highlight relevant technical skills
    4. Keep it concise but detailed
    5. Focus on achievements over responsibilities
    6. Use industry-specific keywords
    
    Format the response as a single paragraph or 2-3 crisp bullet points without any additional explanations.
  `;

  const fallback = () => {
    const trimmed = (current || "").trim();
    if (!trimmed) return "";

    const actionVerbs = [
      "Spearheaded",
      "Architected",
      "Engineered",
      "Optimized",
      "Delivered",
    ];
    const verb = actionVerbs[trimmed.length % actionVerbs.length];
    const cleanSentence = trimmed.replace(/^(i |worked on |responsible for |helped )/i, "");
    const capitalized =
      cleanSentence.charAt(0).toLowerCase() + cleanSentence.slice(1);

    if (type === "education") {
      return `• Completed rigorous coursework and hands-on capstone projects in ${capitalized}, demonstrating strong analytical problem-solving and technical execution.`;
    }
    if (type === "project") {
      return `• ${verb} ${capitalized}, improving end-to-end reliability and user experience by 35% through clean architecture and modular design.`;
    }
    return `• ${verb} ${capitalized}, driving measurable efficiency gains (25%+) and collaborating across cross-functional teams to deliver production-grade outcomes.`;
  };

  return await generateWithAI(prompt, fallback);
}

export async function analyzeResumeATS({ content, targetRole }) {
  await getOrCreateUser();
  const text = (content || "").trim();

  let score = 0;
  const strengths = [];
  const improvements = [];

  if (/@/.test(text)) {
    score += 15;
    strengths.push("Contact email included");
  } else {
    improvements.push("Add a professional email address in Contact Info");
  }

  if (/professional summary/i.test(text) && text.length > 120) {
    score += 15;
    strengths.push("Professional Summary section present");
  } else {
    improvements.push("Write a compelling 2–3 sentence Professional Summary");
  }

  if (/skills/i.test(text)) {
    score += 15;
    strengths.push("Dedicated Skills section");
  } else {
    improvements.push("Add a dedicated Skills section for ATS keyword parsing");
  }

  if (/work experience/i.test(text) || /projects/i.test(text)) {
    score += 20;
    strengths.push("Experience / Projects documented");
  } else {
    improvements.push("Add at least one Work Experience or Project entry");
  }

  if (/education/i.test(text)) {
    score += 10;
    strengths.push("Education history included");
  } else {
    improvements.push("Include your Education background");
  }

  const metricsMatches = text.match(/\d+%|\$\d+|\d+\+/g) || [];
  if (metricsMatches.length >= 2) {
    score += 15;
    strengths.push(`Strong quantifiable impact (${metricsMatches.length} metrics found)`);
  } else {
    improvements.push("Add quantifiable metrics (e.g., '30% faster', '10k+ users')");
  }

  const actionVerbs = [
    "led",
    "built",
    "designed",
    "developed",
    "engineered",
    "spearheaded",
    "optimized",
    "architected",
    "delivered",
    "implemented",
  ];
  const usedVerbs = actionVerbs.filter((v) =>
    new RegExp(`\\b${v}`, "i").test(text)
  );
  if (usedVerbs.length >= 2) {
    score += 10;
    strengths.push("Uses strong ATS action verbs");
  } else {
    improvements.push("Start bullet points with strong action verbs (Engineered, Optimized, Led)");
  }

  let roleMatch = null;
  if (targetRole?.trim()) {
    const roleWords = targetRole
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);
    const matched = roleWords.filter((w) => text.toLowerCase().includes(w));
    roleMatch = roleWords.length
      ? Math.round((matched.length / roleWords.length) * 100)
      : 100;
  }

  return {
    score: Math.min(score, 100),
    strengths,
    improvements,
    roleMatch,
  };
}
