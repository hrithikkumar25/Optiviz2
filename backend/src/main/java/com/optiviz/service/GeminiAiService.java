package com.optiviz.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

@Service
public class GeminiAiService {

    @Value("${optiviz.gemini.api-key:}")
    private String geminiApiKey;

    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String generate(String prompt, Supplier<String> fallback) {
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="
                        + geminiApiKey.trim();
                String body = mapper.writeValueAsString(Map.of(
                        "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
                ));

                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(body))
                        .build();

                HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (res.statusCode() == 200) {
                    JsonNode root = mapper.readTree(res.body());
                    String text = root.path("candidates").path(0).path("content")
                            .path("parts").path(0).path("text").asText("");
                    if (!text.isBlank()) {
                        return text.trim();
                    }
                }
            } catch (Exception ignored) {
                // Fall back to local generator cleanly
            }
        }
        return fallback.get();
    }
}
