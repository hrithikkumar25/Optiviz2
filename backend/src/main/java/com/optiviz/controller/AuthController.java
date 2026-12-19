package com.optiviz.controller;

import com.optiviz.model.UserEntity;
import com.optiviz.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private String hash(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            return raw;
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signUp(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        String name = body.getOrDefault("name", "OptiViz User").trim();
        String targetRole = body.getOrDefault("targetRole", "");

        if (email.isEmpty() || password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid email and password (min 6 chars) required."));
        }

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists."));
        }

        UserEntity user = new UserEntity();
        user.setClerkUserId("sb_" + UUID.randomUUID());
        user.setEmail(email);
        user.setName(name);
        user.setPasswordHash(hash(password));
        if (!targetRole.isBlank()) {
            user.setBio("Aspiring " + targetRole);
        }
        user = userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "user", user,
                "redirectTo", "/onboarding"
        ));
    }

    @PostMapping("/signin")
    public ResponseEntity<?> signIn(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");

        Optional<UserEntity> opt = userRepository.findByEmail(email);
        if (opt.isEmpty() || !hash(password).equals(opt.get().getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password."));
        }

        UserEntity user = opt.get();
        String redirect = (user.getIndustry() != null && !user.getIndustry().isBlank())
                ? "/dashboard"
                : "/onboarding";

        return ResponseEntity.ok(Map.of(
                "success", true,
                "user", user,
                "redirectTo", redirect
        ));
    }

    @PostMapping("/google")
    public ResponseEntity<?> googleSignIn(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String name = body.getOrDefault("name", "").trim();
        String picture = body.getOrDefault("imageUrl", null);

        if (email.isEmpty() || !email.contains("@")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid Google email required."));
        }

        UserEntity user = userRepository.findByEmail(email).orElseGet(() -> {
            UserEntity u = new UserEntity();
            u.setClerkUserId("google_" + UUID.randomUUID());
            u.setEmail(email);
            return u;
        });
        user.setName(name.isBlank() ? email.split("@")[0] : name);
        if (picture != null) user.setImageUrl(picture);
        user.setUpdatedAt(Instant.now());
        user = userRepository.save(user);

        String redirect = (user.getIndustry() != null && !user.getIndustry().isBlank())
                ? "/dashboard"
                : "/onboarding";

        return ResponseEntity.ok(Map.of(
                "success", true,
                "user", user,
                "redirectTo", redirect
        ));
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUser(@PathVariable String id) {
        return userRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
