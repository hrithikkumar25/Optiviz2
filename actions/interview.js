"use server";

import { getSessionUser } from "@/lib/session";
import { springFetch } from "@/lib/spring-api";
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
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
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
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch("/api/interview/live/question", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify({
      cvText,
      coachGender,
      history,
      excludeQuestions,
      targetRole,
    }),
  });
}

export async function evaluateFaceToFaceAnswer({
  question,
  answer,
  cvText = "",
  coachGender = "female",
}) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch("/api/interview/live/evaluate", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify({ question, answer, cvText, coachGender }),
  });
}

export async function saveQuizResult(questions, answers, score) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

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
    improvementTip = `Great effort! Review the ${wrongAnswers.length} missed concept${
      wrongAnswers.length > 1 ? "s" : ""
    } above and practice applying them in small hands-on examples.`;
  }

  return await springFetch("/api/interview/assessments", {
    method: "POST",
    headers: { "X-User-Id": user.id },
    body: JSON.stringify({
      quizScore: score,
      questions: questionResults,
      improvementTip,
    }),
  });
}

export async function getAssessments() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");

  return await springFetch("/api/interview/assessments", {
    headers: { "X-User-Id": user.id },
  });
}
