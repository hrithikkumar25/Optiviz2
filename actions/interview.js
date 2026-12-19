"use server";

import { db } from "@/lib/prisma";
import { getOrCreateUser } from "@/lib/auth-helper";
import { generateWithAI, parseUserSkills } from "@/lib/ai-helper";

const SKILL_QUESTION_BANK = {
  react: [
    {
      question: "In React, which hook is best suited for memoizing an expensive calculation?",
      options: ["useEffect", "useRef", "useMemo", "useState"],
      correctAnswer: "useMemo",
      explanation: "useMemo caches the result of an expensive computation between re-renders.",
    },
    {
      question: "What is the primary purpose of the `key` prop when rendering lists in React?",
      options: [
        "To style list items",
        "To help React identify which items changed, added, or removed",
        "To pass data to child components",
        "To enable CSS animations",
      ],
      correctAnswer: "To help React identify which items changed, added, or removed",
      explanation: "Keys give elements a stable identity during reconciliation.",
    },
    {
      question: "Which hook allows you to persist a mutable value across renders without causing a re-render?",
      options: ["useState", "useRef", "useCallback", "useContext"],
      correctAnswer: "useRef",
      explanation: "Updating a ref's `.current` property does not trigger a component re-render.",
    },
  ],
  javascript: [
    {
      question: "What does `Array.prototype.reduce` return?",
      options: [
        "Always a new array",
        "A single accumulated value",
        "A boolean",
        "Undefined",
      ],
      correctAnswer: "A single accumulated value",
      explanation: "reduce() executes a reducer callback on each element, resulting in a single output value.",
    },
    {
      question: "Which statement accurately describes a JavaScript closure?",
      options: [
        "A function that runs only once",
        "A function bundled with references to its lexical environment",
        "A syntax for async loops",
        "A private class constructor",
      ],
      correctAnswer: "A function bundled with references to its lexical environment",
      explanation: "Closures allow inner functions to access variables from their outer scope even after the outer function returns.",
    },
  ],
  python: [
    {
      question: "Which Python data structure is immutable?",
      options: ["list", "dict", "set", "tuple"],
      correctAnswer: "tuple",
      explanation: "Tuples cannot be modified after creation, unlike lists, dicts, and sets.",
    },
    {
      question: "What is the purpose of a Python generator (`yield`)?",
      options: [
        "To compile Python to C",
        "To produce values lazily one at a time without storing the entire sequence in memory",
        "To enforce static types",
        "To run threads in parallel",
      ],
      correctAnswer: "To produce values lazily one at a time without storing the entire sequence in memory",
      explanation: "Generators yield items on demand, making them memory-efficient for large datasets.",
    },
  ],
  sql: [
    {
      question: "Which SQL clause filters groups created by GROUP BY?",
      options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
      correctAnswer: "HAVING",
      explanation: "WHERE filters rows before grouping, whereas HAVING filters groups after aggregation.",
    },
    {
      question: "What is the primary purpose of an index in a relational database?",
      options: [
        "Encrypt table columns",
        "Speed up data retrieval queries",
        "Enforce foreign key syntax",
        "Compress binary blobs",
      ],
      correctAnswer: "Speed up data retrieval queries",
      explanation: "Indexes create a fast lookup structure (like a B-tree) to avoid full table scans.",
    },
  ],
  "system design": [
    {
      question: "What is the primary benefit of placing a CDN in front of your web application?",
      options: [
        "Replacing the primary database",
        "Serving static assets from edge locations closer to users to reduce latency",
        "Compiling TypeScript faster",
        "Eliminating the need for HTTPS",
      ],
      correctAnswer: "Serving static assets from edge locations closer to users to reduce latency",
      explanation: "CDNs cache content at geographically distributed edge nodes.",
    },
    {
      question: "Which caching strategy writes data to the cache and the database simultaneously?",
      options: ["Write-Through", "Write-Behind", "Cache-Aside", "Read-Through"],
      correctAnswer: "Write-Through",
      explanation: "Write-Through ensures the cache and backing store stay consistent on every write.",
    },
  ],
  general: [
    {
      question: "What is the average time complexity of a hash table lookup?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
      correctAnswer: "O(1)",
      explanation: "Hash tables compute an index directly from the key, yielding O(1) average lookup time.",
    },
    {
      question: "Which HTTP status code indicates a resource was successfully created?",
      options: ["200 OK", "201 Created", "204 No Content", "301 Moved Permanently"],
      correctAnswer: "201 Created",
      explanation: "201 Created indicates that the request succeeded and resulted in a new resource.",
    },
    {
      question: "Which principle in SOLID states that software entities should be open for extension but closed for modification?",
      options: [
        "Single Responsibility",
        "Open-Closed Principle",
        "Liskov Substitution",
        "Dependency Inversion",
      ],
      correctAnswer: "Open-Closed Principle",
      explanation: "The Open-Closed Principle encourages extending behavior without altering existing tested code.",
    },
    {
      question: "Which data structure operates on a First-In, First-Out (FIFO) basis?",
      options: ["Stack", "Queue", "Binary Heap", "Trie"],
      correctAnswer: "Queue",
      explanation: "A Queue processes elements in the exact order they were added (FIFO).",
    },
    {
      question: "What does CORS stand for in web security?",
      options: [
        "Cross-Origin Resource Sharing",
        "Client-Oriented Request Service",
        "Centralized Origin Routing System",
        "Cookie Origin Restriction Standard",
      ],
      correctAnswer: "Cross-Origin Resource Sharing",
      explanation: "CORS is an HTTP-header mechanism that controls which origins can access a server's resources.",
    },
    {
      question: "Which Git command creates a new branch and immediately switches to it?",
      options: ["git branch -d", "git checkout -b", "git merge --no-ff", "git rebase -i"],
      correctAnswer: "git checkout -b",
      explanation: "git checkout -b <name> creates and checks out a new branch.",
    },
    {
      question: "In Next.js App Router, which directive marks a file as a Client Component?",
      options: ["'use server'", "'use client'", "'use browser'", "'use effect'"],
      correctAnswer: "'use client'",
      explanation: "Adding 'use client' at the top of a file opts it and its imports into the client bundle.",
    },
    {
      question: "What is the worst-case time complexity of Binary Search on a sorted array of n elements?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctAnswer: "O(log n)",
      explanation: "Binary search halves the search space on every comparison.",
    },
  ],
};

function buildFallbackQuiz(skillList, count, difficulty) {
  const pool = [];
  const lowerSkills = skillList.map((s) => s.toLowerCase());

  for (const [key, qs] of Object.entries(SKILL_QUESTION_BANK)) {
    if (key !== "general" && lowerSkills.some((s) => s.includes(key) || key.includes(s))) {
      pool.push(...qs);
    }
  }
  pool.push(...SKILL_QUESTION_BANK.general);

  // If user requested more questions or custom skills not in the static bank, synthesize extra skill-focused questions
  const primarySkill = skillList[0] || "Software Engineering";
  const dynamicTemplates = [
    {
      question: `[${difficulty}] When designing a production feature using ${primarySkill}, what is the best way to handle unexpected errors?`,
      options: [
        "Ignore exceptions silently",
        "Log structured context, return a safe user-facing error, and add retry/fallback handling",
        "Expose raw stack traces to end users",
        "Disable validation checks",
      ],
      correctAnswer: "Log structured context, return a safe user-facing error, and add retry/fallback handling",
      explanation: `Resilient ${primarySkill} systems isolate failures, log diagnostics, and keep the user experience safe.`,
    },
    {
      question: `[${difficulty}] Which practice most improves maintainability in a growing ${primarySkill} codebase?`,
      options: [
        "Duplicating logic across files",
        "Modularizing shared logic, writing unit/integration tests, and enforcing clear interfaces",
        "Skipping code reviews",
        "Hardcoding environment secrets",
      ],
      correctAnswer: "Modularizing shared logic, writing unit/integration tests, and enforcing clear interfaces",
      explanation: `Clean modular boundaries and automated tests keep ${primarySkill} projects easy to evolve.`,
    },
    {
      question: `[${difficulty}] How should you optimize a slow bottleneck in a ${primarySkill} application?`,
      options: [
        "Guess randomly without measuring",
        "Profile and benchmark first, then optimize the hottest path or add caching",
        "Rewrite the entire application from scratch",
        "Increase client timeouts indefinitely",
      ],
      correctAnswer: "Profile and benchmark first, then optimize the hottest path or add caching",
      explanation: "Data-driven profiling ensures you fix the actual bottleneck rather than premature optimization.",
    },
    {
      question: `[${difficulty}] What is the most important security habit when building with ${primarySkill}?`,
      options: [
        "Trusting all client-side input",
        "Validating/sanitizing inputs on the server and following least-privilege access",
        "Storing passwords in plain text",
        "Disabling HTTPS in production",
      ],
      correctAnswer: "Validating/sanitizing inputs on the server and following least-privilege access",
      explanation: "Server-side validation and least privilege protect against injection and unauthorized access.",
    },
  ];

  const combined = [...pool, ...dynamicTemplates];
  const shuffled = combined.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export async function generateQuiz(options = {}) {
  const user = await getOrCreateUser();
  const userSkills = parseUserSkills(user.skills);

  const rawSkills = options?.skills;
  const skillList = Array.isArray(rawSkills)
    ? rawSkills
    : typeof rawSkills === "string" && rawSkills.trim()
    ? rawSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : userSkills.length
    ? userSkills
    : ["Software Engineering"];

  const count = Math.min(Math.max(Number(options?.count) || 10, 5), 25);
  const difficulty = options?.difficulty || "Intermediate";
  const exclude = Array.isArray(options?.excludeQuestions)
    ? options.excludeQuestions.slice(0, 10)
    : [];

  const prompt = `
    Generate ${count} ${difficulty}-level technical interview questions for a ${
    user.industry || "technology"
  } professional focusing on: ${skillList.join(", ")}.
    ${
      exclude.length
        ? `Do NOT repeat these questions: ${exclude.join(" | ")}`
        : ""
    }
    
    Each question should be multiple choice with 4 distinct options.
    
    Return ONLY valid JSON in this exact format:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `;

  const fallback = () =>
    JSON.stringify({
      questions: buildFallbackQuiz(skillList, count, difficulty),
    });

  try {
    const text = await generateWithAI(prompt, fallback);
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const quiz = JSON.parse(cleanedText);
    if (Array.isArray(quiz?.questions) && quiz.questions.length > 0) {
      return quiz.questions;
    }
    return buildFallbackQuiz(skillList, count, difficulty);
  } catch (error) {
    console.error("Error generating quiz:", error);
    return buildFallbackQuiz(skillList, count, difficulty);
  }
}

export async function generateFaceToFaceQuestion({
  cvText = "",
  coachGender = "female",
  history = [],
  excludeQuestions = [],
  targetRole = "Software Engineer",
}) {
  const user = await getOrCreateUser();
  const coachName = coachGender === "male" ? "Alex" : "Maya";
  const stepNum = history.length + 1;

  // Step 1 is ALWAYS a natural human introduction (with varied phrasing so repeats feel fresh)
  if (stepNum === 1) {
    const intros = [
      `Hi! I'm ${coachName}, and I'll be taking your interview today for the ${targetRole} role. Before we look at your CV, please introduce yourself and tell me a bit about your background.`,
      `Hello and welcome! I'm ${coachName}, your interviewer for the ${targetRole} position. To start off, could you introduce yourself and share what excites you about this field?`,
      `Good to see you! I'm ${coachName}. Before we dive into your resume for the ${targetRole} role, tell me about yourself and your journey so far.`,
    ];
    const availableIntros = intros.filter((q) => !excludeQuestions.includes(q));
    const chosen =
      availableIntros[Math.floor(Math.random() * availableIntros.length)] || intros[0];
    return {
      question: chosen,
      isCoding: false,
    };
  }

  // Step 5 (and every 4th question after) is a practical coding question where the Code Editor opens
  const isCodingStep = stepNum === 5 || (stepNum > 5 && stepNum % 4 === 1);

  const prompt = `
    You are ${coachName}, a friendly, realistic AI interviewer conducting a live 1-on-1 video interview for a ${targetRole} position.
    
    Candidate's Uploaded CV:
    """
    ${(cvText || "").slice(0, 3500) || `Name: ${user.name || "Candidate"}, Skills: ${user.skills || "Web Development"}`}
    """

    Conversation so far:
    ${history.map((h, i) => `Q${i + 1}: ${h.question}\nA${i + 1}: ${h.answer}`).join("\n\n")}

    Do NOT repeat any of these previously asked questions:
    ${[...history.map((h) => h.question), ...excludeQuestions].slice(-12).join(" | ")}

    ${
      isCodingStep
        ? `Ask Question #${stepNum}: Give a fresh, practical coding problem based on a language/skill in their CV (e.g., JavaScript, Python, SQL, or Java) and ask them to write the code in the code editor.`
        : `Ask Question #${stepNum} ONLY based on what is written in the candidate's CV above (mention a specific skill, project, company, or degree from their CV). Use very simple, clear everyday spoken English (1–2 short sentences).`
    }
    Return ONLY the question text.
  `;

  const fallback = () => {
    const cleanText = (cvText || "").trim();
    const lines = cleanText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 15 && !l.startsWith("%") && !l.includes("FlateDecode"));

    const foundSkills = cleanText.match(
      /\b(React|Next\.js|Python|Java|C\+\+|Node\.js|SQL|MongoDB|AWS|Docker|TypeScript|JavaScript|HTML|CSS|Machine Learning|Data Science|Flutter|Android|Spring Boot|Django|Flask|Git|Linux)\b/gi
    );
    const uniqueSkills = Array.from(new Set((foundSkills || []).map((s) => s.trim())));
    const randomSkill = (idx = 0) =>
      uniqueSkills.length
        ? uniqueSkills[(idx + Math.floor(Math.random() * uniqueSkills.length)) % uniqueSkills.length]
        : "your main skill";

    const projectLines = lines.filter((l) =>
      /project|built|developed|created|app|system|platform|website/i.test(l)
    );
    const randomProject =
      (projectLines.length
        ? projectLines[Math.floor(Math.random() * projectLines.length)]
        : lines[2] || "your main project"
      ).slice(0, 80);

    const expLines = lines.filter((l) =>
      /intern|engineer|developer|worked|experience|company|college|university/i.test(l)
    );
    const randomExp =
      (expLines.length
        ? expLines[Math.floor(Math.random() * expLines.length)]
        : lines[1] || "your background"
      ).slice(0, 80);

    const allAsked = new Set([
      ...history.map((h) => h.question),
      ...excludeQuestions,
    ]);

    if (isCodingStep) {
      const lang =
        uniqueSkills.find((s) => /python|javascript|typescript|java|c\+\+|sql/i.test(s)) ||
        "JavaScript or Python";
      const codingBank = [
        `Now let's do a coding round. Write a function in ${lang} to find the first non-repeating character in a string.`,
        `Let's test your coding skills. Write a function in ${lang} to reverse the words in a sentence without reversing each word.`,
        `Coding challenge: Write a function in ${lang} that removes duplicate values from an array while keeping the original order.`,
        `Let's write some code in ${lang}: Write a function to check if two strings are anagrams of each other.`,
      ];
      const fresh = codingBank.filter((q) => !allAsked.has(q));
      return (fresh.length ? fresh : codingBank)[
        Math.floor(Math.random() * (fresh.length || codingBank.length))
      ];
    }

    const s1 = randomSkill(0);
    const s2 = randomSkill(1);
    const bank = [
      `Looking at your CV, I see ${s1}. Can you explain in simple words how you used ${s1} in a real project?`,
      `On your CV where it mentions "${randomProject}", what was your exact role and what problem did you solve?`,
      `I also noticed ${s2} on your resume. What was the hardest bug or challenge you faced with it, and how did you fix it?`,
      `If you had to rebuild "${randomProject}" from scratch today, what would you improve and why?`,
      `Based on your experience ("${randomExp}"), how did you test your work to make sure there were no bugs?`,
      `Out of all the skills on your CV (${uniqueSkills.slice(0, 3).join(", ") || s1}), which one are you strongest in and why?`,
      `Tell me about a time while working on ${s1} when something broke or took longer than expected — how did you handle it?`,
    ];

    const fresh = bank.filter((q) => !allAsked.has(q));
    const pool = fresh.length ? fresh : bank;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const question = await generateWithAI(prompt, fallback);
  return { question, isCoding: isCodingStep };
}

export async function evaluateFaceToFaceAnswer({
  question,
  answer,
  cvText = "",
  coachGender = "female",
}) {
  await getOrCreateUser();
  const coachName = coachGender === "male" ? "Alex" : "Maya";

  const prompt = `
    You are ${coachName}, a fair, realistic technical interviewer.
    Evaluate the candidate's answer honestly (give 1-3 for empty/irrelevant/very weak answers, 4-6 for partial answers, 7-8 for good answers, 9-10 for thorough answers with concrete examples/metrics).
    Also provide the ideal "correctAnswer" (2-3 clear sentences showing what a top candidate would say).

    Question: "${question}"
    Candidate Answer: "${answer}"
    CV Context: "${(cvText || "").slice(0, 1000)}"

    Return ONLY valid JSON:
    {
      "score": number (1 to 10),
      "feedback": "2 concise, honest sentences on what was good and what was missing.",
      "correctAnswer": "A clear, strong 2-3 sentence model answer to this exact question."
    }
  `;

  const fallback = () => {
    const cleanAns = (answer || "").trim();
    const words = cleanAns.split(/\s+/).filter(Boolean).length;
    const isLowEffort =
      words < 5 ||
      /^(idk|i don'?t know|no idea|nothing|skip|pass|na|none)\.?$/i.test(cleanAns);

    let score = 1;
    if (!isLowEffort) {
      score = 4;
      if (words >= 15) score += 1;
      if (words >= 30) score += 1;
      if (words >= 50) score += 1;
      if (/\b(because|result|improved|built|designed|tested|used|function|return|for|if)\b/i.test(cleanAns)) {
        score += 1;
      }
      if (/\d+%|\d+x|\$\d+|\d+/.test(cleanAns)) score += 1;
      score = Math.min(score, 10);
    }

    const qLower = (question || "").toLowerCase();
    let correctAnswer =
      "A strong answer explains the situation briefly, describes the exact steps and tools you personally used, and ends with a measurable result (like faster speed, fewer bugs, or happier users).";

    if (qLower.includes("introduce yourself")) {
      correctAnswer =
        "Start with your current role or degree, highlight 2–3 core skills and one proud project with real impact, and close with why you're excited about this role.";
    } else if (qLower.includes("non-repeating")) {
      correctAnswer =
        "Use a frequency map/dictionary to count each character in O(n) time, then loop through the string a second time and return the first character with count === 1.";
    } else if (qLower.includes("reverse the words")) {
      correctAnswer =
        "Trim extra spaces, split the string by whitespace into an array of words, reverse the array, and join it back with a single space in O(n) time.";
    } else if (qLower.includes("duplicate")) {
      correctAnswer =
        "Iterate through the array while tracking seen items in a Set; only push an item to the result array if it isn't in the Set yet, preserving order in O(n) time.";
    } else if (qLower.includes("anagram")) {
      correctAnswer =
        "If lengths differ return false; otherwise count character frequencies of the first string in a map and decrement for the second string, returning true if all counts reach zero.";
    } else if (qLower.includes("bug") || qLower.includes("challenge")) {
      correctAnswer =
        "Describe the exact bug symptom, how you reproduced and debugged it (logs, breakpoints, or isolating inputs), the root-cause fix you shipped, and how you prevented it from happening again.";
    }

    const feedback = isLowEffort
      ? "That answer was too brief. Try giving a complete explanation with a real example from your work."
      : score >= 8
      ? "Great answer! Clear structure, relevant details, and strong practical understanding."
      : "Good effort! Adding a specific example and one measurable outcome will push your score even higher.";

    return JSON.stringify({ score, feedback, correctAnswer });
  };

  try {
    const text = await generateWithAI(prompt, fallback);
    const cleaned = text.replace(/```(?:json)?\n?/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return JSON.parse(fallback());
  }
}

export async function saveQuizResult(questions, answers, score) {
  const user = await getOrCreateUser();

  const questionResults = questions.map((q, index) => ({
    question: q.question,
    answer: q.correctAnswer,
    userAnswer: answers[index],
    isCorrect: q.correctAnswer === answers[index],
    explanation: q.explanation,
  }));

  const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

  let improvementTip = null;
  if (wrongAnswers.length > 0) {
    const wrongQuestionsText = wrongAnswers
      .map(
        (q) =>
          `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
      )
      .join("\n\n");

    const improvementPrompt = `
      The user got the following ${user.industry || "technical"} interview questions wrong:

      ${wrongQuestionsText}

      Based on these mistakes, provide a concise, specific improvement tip.
      Keep the response under 2 sentences and make it encouraging.
    `;

    const fallbackTip = () =>
      `Great effort! Review the ${wrongAnswers.length} missed concept${
        wrongAnswers.length > 1 ? "s" : ""
      } above and practice applying them in small hands-on examples to lock in your understanding.`;

    improvementTip = await generateWithAI(improvementPrompt, fallbackTip);
  }

  try {
    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: score,
        questions: JSON.stringify(questionResults),
        category: "Technical",
        improvementTip,
      },
    });

    return {
      ...assessment,
      questions: questionResults,
    };
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const user = await getOrCreateUser();

  try {
    const assessments = await db.assessment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return assessments.map((a) => ({
      ...a,
      questions: (() => {
        try {
          return JSON.parse(a.questions || "[]");
        } catch {
          return [];
        }
      })(),
    }));
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}
