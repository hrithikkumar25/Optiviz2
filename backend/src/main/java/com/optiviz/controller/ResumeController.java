package com.optiviz.controller;

import com.optiviz.model.ResumeEntity;
import com.optiviz.model.UserEntity;
import com.optiviz.repository.ResumeRepository;
import com.optiviz.repository.UserRepository;
import com.optiviz.service.GeminiAiService;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    private final ResumeRepository resumeRepo;
    private final UserRepository userRepo;
    private final GeminiAiService aiService;

    public ResumeController(ResumeRepository resumeRepo, UserRepository userRepo, GeminiAiService aiService) {
        this.resumeRepo = resumeRepo;
        this.userRepo = userRepo;
        this.aiService = aiService;
    }

    @GetMapping
    public Map<String, Object> getResume(@RequestHeader("X-User-Id") String userId) {
        UserEntity user = userRepo.findById(userId).orElse(null);
        ResumeEntity resume = resumeRepo.findFirstByUserId(userId).orElse(null);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("resume", resume);
        res.put("user", user);
        return res;
    }

    @PostMapping
    public ResumeEntity saveResume(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody Map<String, Object> body) {
        ResumeEntity resume = resumeRepo.findFirstByUserId(userId).orElse(new ResumeEntity());
        resume.setUserId(userId);
        resume.setTitle(String.valueOf(body.getOrDefault("title", "My Resume")));
        resume.setContent(String.valueOf(body.getOrDefault("content", "")));
        if (body.get("formData") != null) {
            resume.setFormData(String.valueOf(body.get("formData")));
        }
        if (body.get("atsScore") != null) {
            resume.setAtsScore(Double.parseDouble(String.valueOf(body.get("atsScore"))));
        }
        resume.setUpdatedAt(Instant.now());
        return resumeRepo.save(resume);
    }

    @PostMapping("/improve")
    public Map<String, String> improveWithAI(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody Map<String, String> body) {
        String current = body.getOrDefault("current", "").trim();
        String type = body.getOrDefault("type", "experience");
        UserEntity user = userRepo.findById(userId).orElse(null);
        String industry = user != null && user.getIndustry() != null ? user.getIndustry() : "technology";

        String prompt = "Improve this " + type + " bullet for a " + industry + " resume using strong action verbs and metrics. Content: \"" + current + "\"";
        String improved = aiService.generate(prompt, () -> {
            if (current.isEmpty()) return "";
            String clean = current.replaceFirst("(?i)^(i |worked on |responsible for |helped )", "");
            String lower = Character.toLowerCase(clean.charAt(0)) + clean.substring(1);
            if ("education".equalsIgnoreCase(type)) {
                return "• Completed rigorous coursework and capstone projects in " + lower + ", demonstrating strong analytical and technical execution.";
            }
            if ("project".equalsIgnoreCase(type)) {
                return "• Engineered " + lower + ", improving end-to-end reliability and user experience by 35% through clean architecture.";
            }
            return "• Spearheaded " + lower + ", driving 25%+ measurable efficiency gains across cross-functional engineering teams.";
        });

        return Map.of("improved", improved);
    }

    @PostMapping("/ats")
    public Map<String, Object> analyzeAts(@RequestBody Map<String, String> body) {
        String text = body.getOrDefault("content", "");
        String targetRole = body.getOrDefault("targetRole", "");

        int score = 0;
        List<String> strengths = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        if (text.contains("@")) {
            score += 15;
            strengths.add("Contact email included");
        } else {
            improvements.add("Add a professional email address in Contact Info");
        }

        if (text.toLowerCase().contains("professional summary") && text.length() > 120) {
            score += 15;
            strengths.add("Professional Summary section present");
        } else {
            improvements.add("Write a compelling 2-3 sentence Professional Summary");
        }

        if (text.toLowerCase().contains("skills")) {
            score += 15;
            strengths.add("Dedicated Skills section");
        } else {
            improvements.add("Add a dedicated Skills section for ATS keyword parsing");
        }

        if (text.toLowerCase().contains("work experience") || text.toLowerCase().contains("projects")) {
            score += 20;
            strengths.add("Experience / Projects documented");
        } else {
            improvements.add("Add at least one Work Experience or Project entry");
        }

        if (text.toLowerCase().contains("education")) {
            score += 10;
            strengths.add("Education history included");
        } else {
            improvements.add("Include your Education background");
        }

        Matcher m = Pattern.compile("\\d+%|\\$\\d+|\\d+\\+").matcher(text);
        int metricsCount = 0;
        while (m.find()) metricsCount++;
        if (metricsCount >= 2) {
            score += 15;
            strengths.add("Strong quantifiable impact (" + metricsCount + " metrics found)");
        } else {
            improvements.add("Add quantifiable metrics (e.g., '30% faster', '10k+ users')");
        }

        List<String> verbs = List.of("led", "built", "designed", "developed", "engineered", "spearheaded", "optimized", "architected", "delivered");
        long usedVerbs = verbs.stream().filter(v -> text.toLowerCase().contains(v)).count();
        if (usedVerbs >= 2) {
            score += 10;
            strengths.add("Uses strong ATS action verbs");
        } else {
            improvements.add("Start bullet points with strong action verbs (Engineered, Optimized, Led)");
        }

        Integer roleMatch = null;
        if (!targetRole.isBlank()) {
            String[] words = Arrays.stream(targetRole.toLowerCase().split("\\s+"))
                    .filter(w -> w.length() > 2).toArray(String[]::new);
            if (words.length > 0) {
                long matched = Arrays.stream(words).filter(w -> text.toLowerCase().contains(w)).count();
                roleMatch = (int) Math.round((matched * 100.0) / words.length);
            } else {
                roleMatch = 100;
            }
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("score", Math.min(score, 100));
        res.put("strengths", strengths);
        res.put("improvements", improvements);
        res.put("roleMatch", roleMatch);
        return res;
    }
}
