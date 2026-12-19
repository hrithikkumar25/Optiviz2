"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateUser } from "@/lib/auth-helper";
import { generateWithAI, parseUserSkills } from "@/lib/ai-helper";

export async function generateCoverLetter(data) {
  const user = await getOrCreateUser();
  const skills = parseUserSkills(user.skills);
  const tone = data.tone || "Professional";

  const prompt = `
    Write a ${tone.toLowerCase()} cover letter for a ${data.jobTitle} position at ${data.companyName}.
    
    About the candidate:
    - Name: ${user.name || "Candidate"}
    - Industry: ${user.industry || "Technology"}
    - Years of Experience: ${user.experience ?? 2}
    - Skills: ${skills.join(", ") || "Problem solving, Teamwork, Communication"}
    - Professional Background: ${user.bio || "Experienced professional delivering high-impact solutions."}
    
    Job Description:
    ${data.jobDescription}
    
    Requirements:
    1. Use a ${tone.toLowerCase()} tone
    2. Highlight relevant skills and experience
    3. Show understanding of the company's needs
    4. Keep it concise (max 400 words)
    5. Use proper business letter formatting in markdown
    6. Include specific examples of achievements
    7. Relate candidate's background to job requirements
    
    Format the letter in markdown.
  `;

  const fallback = () => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const skillHighlight =
      skills.slice(0, 4).join(", ") || "modern software engineering and cross-functional delivery";
    const jdSnippet = (data.jobDescription || "")
      .split(/[.!?]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15)[0];

    const openingByTone = {
      Enthusiastic: `I am thrilled to apply for the **${data.jobTitle}** role at **${data.companyName}**!`,
      Executive: `I am writing to express my strong interest in leading key initiatives as **${data.jobTitle}** at **${data.companyName}**.`,
      Concise: `Please accept my application for the **${data.jobTitle}** position at **${data.companyName}**.`,
      Professional: `I am writing to express my enthusiastic interest in the **${data.jobTitle}** position at **${data.companyName}**.`,
    };

    return `${today}

**Hiring Team**  
**${data.companyName}**

Dear Hiring Manager,

${openingByTone[tone] || openingByTone.Professional} With ${
      user.experience ?? 2
    }+ years of experience in **${(user.industry || "technology").replace(/-/g, " ")}** and deep hands-on expertise in **${skillHighlight}**, I am confident in my ability to deliver immediate value to your team.

${
  jdSnippet
    ? `Your focus on *"${jdSnippet}"* resonates strongly with my background.`
    : `Your commitment to engineering excellence and customer-centric innovation aligns closely with my career path.`
} ${
      user.bio
        ? user.bio
        : "Throughout my career, I have consistently translated complex requirements into reliable, scalable outcomes."
    }

### Key Highlights I Bring to ${data.companyName}:
- **Technical & Domain Mastery:** Proven track record applying ${skillHighlight} to ship high-quality, maintainable solutions.
- **Measurable Impact:** Improved workflow efficiency, system reliability, and delivery velocity across cross-functional projects.
- **Ownership & Collaboration:** Partnered closely with product, design, and engineering stakeholders to hit ambitious milestones on schedule.

I would welcome the opportunity to discuss how my skills and experience align with ${data.companyName}'s goals for the **${data.jobTitle}** role. Thank you for your time and consideration.

Sincerely,  
**${user.name || "OptiViz Candidate"}**`;
  };

  try {
    const content = await generateWithAI(prompt, fallback);

    const coverLetter = await db.coverLetter.create({
      data: {
        content,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        tone,
        status: "completed",
        userId: user.id,
      },
    });

    revalidatePath("/ai-cover-letter");
    return coverLetter;
  } catch (error) {
    console.error("Error generating cover letter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function getCoverLetters() {
  const user = await getOrCreateUser();

  return await db.coverLetter.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getCoverLetter(id) {
  const user = await getOrCreateUser();

  return await db.coverLetter.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });
}

export async function updateCoverLetter(id, content) {
  const user = await getOrCreateUser();

  const updated = await db.coverLetter.updateMany({
    where: {
      id,
      userId: user.id,
    },
    data: { content },
  });

  revalidatePath(`/ai-cover-letter/${id}`);
  revalidatePath("/ai-cover-letter");
  return updated;
}

export async function deleteCoverLetter(id) {
  const user = await getOrCreateUser();

  const deleted = await db.coverLetter.deleteMany({
    where: {
      id,
      userId: user.id,
    },
  });

  revalidatePath("/ai-cover-letter");
  return deleted;
}
