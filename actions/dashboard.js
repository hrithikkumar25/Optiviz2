"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateUser } from "@/lib/auth-helper";
import { generateWithAI } from "@/lib/ai-helper";

export async function generateAIInsights(industry) {
  const prompt = `
    Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
    {
      "salaryRanges": [
        { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
      ],
      "growthRate": number,
      "demandLevel": "High" | "Medium" | "Low",
      "topSkills": ["skill1", "skill2"],
      "marketOutlook": "Positive" | "Neutral" | "Negative",
      "keyTrends": ["trend1", "trend2"],
      "recommendedSkills": ["skill1", "skill2"]
    }
    
    IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
    Include at least 5 common roles for salary ranges.
    Growth rate should be a percentage.
    Include at least 5 skills and trends.
  `;

  const fallback = () => {
    const key = (industry || "tech").toLowerCase();

    if (key.includes("finance")) {
      return JSON.stringify({
        salaryRanges: [
          { role: "Financial Analyst", min: 70000, max: 130000, median: 98000, location: "New York" },
          { role: "Quantitative Developer", min: 110000, max: 220000, median: 165000, location: "New York" },
          { role: "FinTech Engineer", min: 95000, max: 175000, median: 135000, location: "San Francisco" },
          { role: "Risk Manager", min: 85000, max: 160000, median: 120000, location: "Chicago" },
          { role: "Product Manager", min: 100000, max: 185000, median: 142000, location: "New York" },
        ],
        growthRate: 7.4,
        demandLevel: "High",
        topSkills: ["Python", "SQL", "Financial Modeling", "Risk Analytics", "Excel", "Data Visualization"],
        marketOutlook: "Positive",
        keyTrends: [
          "AI-driven algorithmic trading and fraud detection",
          "Real-time payment rails and embedded finance",
          "Automated regulatory compliance (RegTech)",
          "Cloud-native core banking modernization",
          "Sustainable & ESG portfolio analytics",
        ],
        recommendedSkills: ["Machine Learning", "Cloud Architecture", "TypeScript", "Spark", "Regulatory Compliance"],
      });
    }

    if (key.includes("healthcare")) {
      return JSON.stringify({
        salaryRanges: [
          { role: "Health Data Analyst", min: 68000, max: 125000, median: 94000, location: "Boston" },
          { role: "Bioinformatics Engineer", min: 85000, max: 155000, median: 118000, location: "Boston" },
          { role: "Clinical Systems Architect", min: 95000, max: 165000, median: 128000, location: "Remote" },
          { role: "Healthcare Product Mgr", min: 90000, max: 170000, median: 130000, location: "San Francisco" },
          { role: "Medical AI Researcher", min: 110000, max: 195000, median: 150000, location: "Seattle" },
        ],
        growthRate: 9.2,
        demandLevel: "High",
        topSkills: ["Python", "SQL", "FHIR/HL7", "Biostatistics", "HIPAA Compliance", "Data Engineering"],
        marketOutlook: "Positive",
        keyTrends: [
          "AI-assisted diagnostics and medical imaging",
          "Telehealth and remote patient monitoring platforms",
          "Interoperable EHR data pipelines (FHIR)",
          "Precision medicine and genomic analytics",
          "Automated clinical documentation",
        ],
        recommendedSkills: ["Machine Learning", "Cloud Security", "R", "NLP", "Healthcare Interoperability"],
      });
    }

    return JSON.stringify({
      salaryRanges: [
        { role: "Software Engineer", min: 80000, max: 165000, median: 120000, location: "San Francisco" },
        { role: "Full-Stack Developer", min: 75000, max: 150000, median: 112000, location: "Remote" },
        { role: "AI / ML Engineer", min: 110000, max: 210000, median: 158000, location: "Seattle" },
        { role: "Product Manager", min: 95000, max: 180000, median: 138000, location: "New York" },
        { role: "DevOps / Cloud Engineer", min: 85000, max: 160000, median: 122000, location: "Austin" },
      ],
      growthRate: 9.8,
      demandLevel: "High",
      topSkills: ["TypeScript", "React", "Next.js", "Python", "SQL", "AWS", "System Design"],
      marketOutlook: "Positive",
      keyTrends: [
        "Generative AI & agentic workflow integration",
        "Full-stack TypeScript and edge computing",
        "Cloud-native microservices & Kubernetes adoption",
        "Zero-trust security and automated DevSecOps",
        "Real-time analytics and data-driven product decisions",
      ],
      recommendedSkills: ["LLM Engineering", "Docker", "GraphQL", "CI/CD", "PostgreSQL", "Performance Optimization"],
    });
  };

  const text = await generateWithAI(prompt, fallback);
  const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
  return JSON.parse(cleanedText);
}

function formatInsightRecord(record) {
  if (!record) return null;
  const safeParse = (val, def = []) => {
    if (Array.isArray(val)) return val;
    try {
      return JSON.parse(val || "[]");
    } catch {
      return def;
    }
  };

  return {
    ...record,
    salaryRanges: safeParse(record.salaryRanges),
    topSkills: safeParse(record.topSkills),
    keyTrends: safeParse(record.keyTrends),
    recommendedSkills: safeParse(record.recommendedSkills),
  };
}

export async function getIndustryInsights(forceRefresh = false) {
  const user = await getOrCreateUser({
    include: { industryInsight: true },
  });

  const targetIndustry = user.industry || "tech-software-development";

  if (!user.industryInsight || forceRefresh) {
    const insights = await generateAIInsights(targetIndustry);

    const dataPayload = {
      salaryRanges: JSON.stringify(insights.salaryRanges || []),
      growthRate: Number(insights.growthRate) || 8.5,
      demandLevel: insights.demandLevel || "High",
      topSkills: JSON.stringify(insights.topSkills || []),
      marketOutlook: insights.marketOutlook || "Positive",
      keyTrends: JSON.stringify(insights.keyTrends || []),
      recommendedSkills: JSON.stringify(insights.recommendedSkills || []),
      lastUpdated: new Date(),
      nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };

    const upserted = await db.industryInsight.upsert({
      where: { industry: targetIndustry },
      create: {
        industry: targetIndustry,
        ...dataPayload,
      },
      update: dataPayload,
    });

    if (forceRefresh) {
      revalidatePath("/dashboard");
    }

    return {
      ...formatInsightRecord(upserted),
      userSkills: user.skills || "",
    };
  }

  return {
    ...formatInsightRecord(user.industryInsight),
    userSkills: user.skills || "",
  };
}

export async function refreshIndustryInsights() {
  return await getIndustryInsights(true);
}
