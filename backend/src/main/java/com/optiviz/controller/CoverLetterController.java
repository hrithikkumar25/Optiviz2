package com.optiviz.controller;

import com.optiviz.model.CoverLetterEntity;
import com.optiviz.model.UserEntity;
import com.optiviz.repository.CoverLetterRepository;
import com.optiviz.repository.UserRepository;
import com.optiviz.service.GeminiAiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cover-letters")
public class CoverLetterController {

    private final CoverLetterRepository coverRepo;
    private final UserRepository userRepo;
    private final GeminiAiService aiService;

    public CoverLetterController(CoverLetterRepository coverRepo, UserRepository userRepo, GeminiAiService aiService) {
        this.coverRepo = coverRepo;
        this.userRepo = userRepo;
        this.aiService = aiService;
    }

    @GetMapping
    public List<CoverLetterEntity> list(@RequestHeader("X-User-Id") String userId) {
        return coverRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String id) {
        return coverRepo.findByIdAndUserId(id, userId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public CoverLetterEntity generate(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody Map<String, String> body) {
        UserEntity user = userRepo.findById(userId).orElse(null);
        String company = body.getOrDefault("companyName", "Company");
        String jobTitle = body.getOrDefault("jobTitle", "Role");
        String jd = body.getOrDefault("jobDescription", "");
        String tone = body.getOrDefault("tone", "Professional");

        String candidateName = user != null && user.getName() != null ? user.getName() : "OptiViz Candidate";
        String skills = user != null && user.getSkills() != null ? user.getSkills() : "Java, Spring Boot, React, SQL";
        int exp = user != null && user.getExperience() != null ? user.getExperience() : 2;

        String prompt = "Write a " + tone + " markdown cover letter for " + jobTitle + " at " + company
                + ". Candidate: " + candidateName + ", Experience: " + exp + " yrs, Skills: " + skills
                + ". Job Description: " + jd;

        String content = aiService.generate(prompt, () -> {
            String today = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy"));
            return today + "\n\n**Hiring Team**  \n**" + company + "**\n\nDear Hiring Manager,\n\n"
                    + "I am writing to express my strong interest in the **" + jobTitle + "** position at **" + company + "**. "
                    + "With " + exp + "+ years of hands-on experience in **" + skills + "**, I am excited to contribute measurable impact to your engineering team.\n\n"
                    + "### Key Highlights I Bring to " + company + ":\n"
                    + "- **Technical Mastery:** Proven track record applying " + skills + " to build reliable, scalable solutions.\n"
                    + "- **Measurable Impact:** Improved system performance, reliability, and delivery velocity across projects.\n"
                    + "- **Collaboration:** Partnered with product and engineering teams to deliver milestones on schedule.\n\n"
                    + "Thank you for your time and consideration.\n\nSincerely,  \n**" + candidateName + "**";
        });

        CoverLetterEntity entity = new CoverLetterEntity();
        entity.setUserId(userId);
        entity.setCompanyName(company);
        entity.setJobTitle(jobTitle);
        entity.setJobDescription(jd);
        entity.setTone(tone);
        entity.setContent(content);
        entity.setStatus("completed");
        return coverRepo.save(entity);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        return coverRepo.findByIdAndUserId(id, userId).map(letter -> {
            letter.setContent(body.getOrDefault("content", letter.getContent()));
            letter.setUpdatedAt(Instant.now());
            return ResponseEntity.ok(coverRepo.save(letter));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String id) {
        return coverRepo.findByIdAndUserId(id, userId).map(letter -> {
            coverRepo.delete(letter);
            return ResponseEntity.ok(Map.of("deleted", true));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
