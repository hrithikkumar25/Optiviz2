package com.optiviz.controller;

import com.optiviz.model.UserEntity;
import com.optiviz.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final DashboardController dashboardController;

    public UserController(UserRepository userRepository, DashboardController dashboardController) {
        this.userRepository = userRepository;
        this.dashboardController = dashboardController;
    }

    @GetMapping
    public List<UserEntity> listUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/onboarding-status")
    public Map<String, Object> onboardingStatus(@RequestHeader("X-User-Id") String userId) {
        return userRepository.findById(userId)
                .map(u -> Map.<String, Object>of("isOnboarded", u.getIndustry() != null && !u.getIndustry().isBlank()))
                .orElse(Map.of("isOnboarded", false));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody Map<String, Object> body) {
        UserEntity user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("error", "User not found"));
        }

        String industry = String.valueOf(body.getOrDefault("industry", "tech-software-development"));
        user.setIndustry(industry);
        if (body.get("experience") != null) {
            user.setExperience(Integer.parseInt(String.valueOf(body.get("experience"))));
        }
        if (body.get("bio") != null) {
            user.setBio(String.valueOf(body.get("bio")));
        }
        Object skillsObj = body.get("skills");
        if (skillsObj instanceof List<?> list) {
            user.setSkills(String.join(", ", list.stream().map(String::valueOf).toList()));
        } else if (skillsObj != null) {
            user.setSkills(String.valueOf(skillsObj));
        }
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        dashboardController.ensureIndustryInsight(industry);

        return ResponseEntity.ok(Map.of("success", true, "user", user));
    }
}
