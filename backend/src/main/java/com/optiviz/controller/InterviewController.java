package com.optiviz.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.optiviz.model.AssessmentEntity;
import com.optiviz.repository.AssessmentRepository;
import com.optiviz.service.GeminiAiService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/interview")
public class InterviewController {

    private final AssessmentRepository assessmentRepo;
    private final GeminiAiService aiService;
    private final ObjectMapper mapper = new ObjectMapper();

    public InterviewController(AssessmentRepository assessmentRepo, GeminiAiService aiService) {
        this.assessmentRepo = assessmentRepo;
        this.aiService = aiService;
    }

    @PostMapping("/parse-cv")
    public ResponseEntity<?> parseCv(@RequestParam("file") MultipartFile file) {
        try {
            String name = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
            String text;
            if (name.endsWith(".pdf")) {
                try (PDDocument doc = PDDocument.load(file.getInputStream())) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    text = stripper.getText(doc);
                }
            } else {
                text = new String(file.getBytes(), StandardCharsets.UTF_8)
                        .replaceAll("<[^>]+>", " ")
                        .replaceAll("[^\\x20-\\x7E\\r\\n]", " ");
            }
            String cleaned = text.replaceAll("\\r\\n", "\n").replaceAll("[ \\t]{2,}", " ").trim();
            if (cleaned.length() < 20) {
                return ResponseEntity.unprocessableEntity().body(Map.of("error", "Could not extract readable text from this file."));
            }
            return ResponseEntity.ok(Map.of(
                    "filename", file.getOriginalFilename() != null ? file.getOriginalFilename() : "cv.pdf",
                    "text", cleaned.substring(0, Math.min(cleaned.length(), 8000))
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to read CV file."));
        }
    }

    @GetMapping("/assessments")
    public List<Map<String, Object>> getAssessments(@RequestHeader("X-User-Id") String userId) {
        return assessmentRepo.findByUserIdOrderByCreatedAtDesc(userId).stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("userId", a.getUserId());
            m.put("quizScore", a.getQuizScore());
            m.put("category", a.getCategory());
            m.put("improvementTip", a.getImprovementTip());
            m.put("createdAt", a.getCreatedAt());
            try {
                m.put("questions", mapper.readValue(a.getQuestions(), List.class));
            } catch (Exception e) {
                m.put("questions", List.of());
            }
            return m;
        }).toList();
    }

    @PostMapping("/assessments")
    public Map<String, Object> saveAssessment(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody Map<String, Object> body) throws Exception {
        double score = Double.parseDouble(String.valueOf(body.getOrDefault("quizScore", 0)));
        String questionsJson = mapper.writeValueAsString(body.getOrDefault("questions", List.of()));
        String tip = body.get("improvementTip") != null ? String.valueOf(body.get("improvementTip")) : null;

        AssessmentEntity entity = new AssessmentEntity();
        entity.setUserId(userId);
        entity.setQuizScore(score);
        entity.setQuestions(questionsJson);
        entity.setCategory("Technical");
        entity.setImprovementTip(tip);
        entity = assessmentRepo.save(entity);

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", entity.getId());
        m.put("quizScore", entity.getQuizScore());
        m.put("questions", body.getOrDefault("questions", List.of()));
        m.put("improvementTip", entity.getImprovementTip());
        m.put("createdAt", entity.getCreatedAt());
        return m;
    }

    @PostMapping("/live/question")
    public Map<String, Object> liveQuestion(@RequestBody Map<String, Object> body) {
        String cvText = String.valueOf(body.getOrDefault("cvText", ""));
        String coachGender = String.valueOf(body.getOrDefault("coachGender", "female"));
        String targetRole = String.valueOf(body.getOrDefault("targetRole", "Software Engineer"));
        List<?> history = body.get("history") instanceof List<?> h ? h : List.of();
        List<?> exclude = body.get("excludeQuestions") instanceof List<?> ex ? ex : List.of();

        String coachName = "male".equalsIgnoreCase(coachGender) ? "Alex" : "Maya";
        int stepNum = history.size() + 1;

        if (stepNum == 1) {
            List<String> intros = List.of(
                    "Hi! I'm " + coachName + ", and I'll be taking your interview today for the " + targetRole + " role. Before we look at your CV, please introduce yourself and tell me a bit about your background.",
                    "Hello and welcome! I'm " + coachName + ", your interviewer for the " + targetRole + " position. To start off, could you introduce yourself and share what excites you about this field?"
            );
            String chosen = intros.get(new Random().nextInt(intros.size()));
            return Map.of("question", chosen, "isCoding", false);
        }

        boolean isCoding = (stepNum == 5) || (stepNum > 5 && stepNum % 4 == 1);

        String prompt = "You are " + coachName + ", a friendly AI interviewer for " + targetRole + ". Candidate CV: " + cvText.substring(0, Math.min(cvText.length(), 3000))
                + (isCoding ? " Ask a short practical coding question based on a language in their CV." : " Ask Question #" + stepNum + " ONLY from their CV in simple spoken English (1-2 sentences).");

        String q = aiService.generate(prompt, () -> {
            List<String> skills = new ArrayList<>();
            Matcher m = Pattern.compile("\\b(React|Next\\.js|Python|Java|Spring Boot|C\\+\\+|Node\\.js|SQL|MongoDB|AWS|Docker|TypeScript|JavaScript|HTML|CSS|Machine Learning)\\b", Pattern.CASE_INSENSITIVE).matcher(cvText);
            while (m.find()) {
                String s = m.group();
                if (!skills.contains(s)) skills.add(s);
            }
            String s1 = skills.isEmpty() ? "your main skill" : skills.get(new Random().nextInt(skills.size()));
            String s2 = skills.size() > 1 ? skills.get(1) : s1;

            if (isCoding) {
                List<String> coding = List.of(
                        "Now let's do a coding round. Write a function in " + s1 + " to find the first non-repeating character in a string.",
                        "Coding challenge: Write a function in " + s1 + " that removes duplicates from an array while keeping the original order.",
                        "Let's write some code: Write a function in " + s1 + " to check if two strings are anagrams."
                );
                return coding.get(new Random().nextInt(coding.size()));
            }

            List<String> bank = new ArrayList<>(List.of(
                    "Looking at your CV, I see " + s1 + ". Can you explain in simple words how you used " + s1 + " in a real project?",
                    "I noticed " + s2 + " on your resume. What was the hardest bug you faced with it and how did you fix it?",
                    "Out of all the skills on your CV (" + String.join(", ", skills.subList(0, Math.min(3, skills.size()))) + "), which one are you strongest in and why?",
                    "How did you test your projects mentioned on your CV to make sure there were no bugs?"
            ));
            Set<String> asked = new HashSet<>();
            exclude.forEach(o -> asked.add(String.valueOf(o)));
            List<String> fresh = bank.stream().filter(item -> !asked.contains(item)).toList();
            List<String> pool = fresh.isEmpty() ? bank : fresh;
            return pool.get(new Random().nextInt(pool.size()));
        });

        return Map.of("question", q, "isCoding", isCoding);
    }

    @PostMapping("/live/evaluate")
    public Map<String, Object> evaluateLive(@RequestBody Map<String, String> body) {
        String question = body.getOrDefault("question", "");
        String answer = body.getOrDefault("answer", "");
        String coachGender = body.getOrDefault("coachGender", "female");
        String coachName = "male".equalsIgnoreCase(coachGender) ? "Alex" : "Maya";

        String prompt = "Evaluate this interview answer honestly (1-10) and provide feedback + ideal correctAnswer in JSON {score, feedback, correctAnswer}. Q: " + question + " A: " + answer;
        String json = aiService.generate(prompt, () -> {
            String clean = answer.trim();
            int words = clean.isEmpty() ? 0 : clean.split("\\s+").length;
            boolean lowEffort = words < 5 || clean.matches("(?i)^(idk|i don'?t know|no idea|skip|pass|na|none)\\.?$");
            int score = 1;
            if (!lowEffort) {
                score = 4;
                if (words >= 15) score++;
                if (words >= 30) score++;
                if (words >= 50) score++;
                if (clean.matches("(?i).*\\b(because|result|improved|built|designed|tested|used|function|return)\\b.*")) score++;
                if (clean.matches(".*\\d+.*")) score++;
                score = Math.min(score, 10);
            }
            String correct = "Explain the context briefly, describe the exact tools and steps you used, and finish with a measurable outcome.";
            if (question.toLowerCase().contains("introduce yourself")) {
                correct = "Start with your degree or current role, mention 2-3 core skills and one impactful project, and explain why you want this role.";
            } else if (question.toLowerCase().contains("non-repeating")) {
                correct = "Count character frequencies in a HashMap/Map in O(n) time, then iterate again to return the first character with count 1.";
            }
            String fb = lowEffort
                    ? "That answer was too brief. Try giving a complete explanation with a real example."
                    : score >= 8 ? "Great answer! Clear structure and practical depth."
                    : "Good effort! Adding a specific example and metric will raise your score.";
            return "{\"score\":" + score + ",\"feedback\":\"" + fb.replace("\"", "'") + "\",\"correctAnswer\":\"" + correct.replace("\"", "'") + "\"}";
        });

        try {
            JsonNode n = mapper.readTree(json.replaceAll("```(?:json)?\\n?", "").trim());
            return Map.of(
                    "score", n.path("score").asInt(6),
                    "feedback", n.path("feedback").asText("Good answer!"),
                    "correctAnswer", n.path("correctAnswer").asText("Include concrete examples and measurable impact.")
            );
        } catch (Exception e) {
            return Map.of("score", 6, "feedback", "Good effort!", "correctAnswer", "Include concrete examples and measurable impact.");
        }
    }
}
