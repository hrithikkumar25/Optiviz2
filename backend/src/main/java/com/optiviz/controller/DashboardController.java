package com.optiviz.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.optiviz.model.IndustryInsightEntity;
import com.optiviz.model.UserEntity;
import com.optiviz.repository.IndustryInsightRepository;
import com.optiviz.repository.UserRepository;
import com.optiviz.service.GeminiAiService;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final IndustryInsightRepository insightRepo;
    private final UserRepository userRepo;
    private final GeminiAiService aiService;
    private final ObjectMapper mapper = new ObjectMapper();

    public DashboardController(IndustryInsightRepository insightRepo, UserRepository userRepo, GeminiAiService aiService) {
        this.insightRepo = insightRepo;
        this.userRepo = userRepo;
        this.aiService = aiService;
    }

    public IndustryInsightEntity ensureIndustryInsight(String industry) {
        return insightRepo.findByIndustry(industry).orElseGet(() -> generateAndSave(industry));
    }

    private IndustryInsightEntity generateAndSave(String industry) {
        String prompt = "Analyze the current state of the " + industry + " industry and return ONLY JSON with keys: salaryRanges (array of {role, min, max, median, location}), growthRate (number), demandLevel (High|Medium|Low), topSkills (array), marketOutlook (Positive|Neutral|Negative), keyTrends (array), recommendedSkills (array).";

        String json = aiService.generate(prompt, () -> defaultInsightJson(industry));
        String cleaned = json.replaceAll("```(?:json)?\\n?", "").trim();

        IndustryInsightEntity entity = insightRepo.findByIndustry(industry).orElse(new IndustryInsightEntity());
        entity.setIndustry(industry);
        try {
            JsonNode n = mapper.readTree(cleaned);
            entity.setSalaryRanges(mapper.writeValueAsString(n.path("salaryRanges")));
            entity.setGrowthRate(n.path("growthRate").asDouble(9.5));
            entity.setDemandLevel(n.path("demandLevel").asText("High"));
            entity.setTopSkills(mapper.writeValueAsString(n.path("topSkills")));
            entity.setMarketOutlook(n.path("marketOutlook").asText("Positive"));
            entity.setKeyTrends(mapper.writeValueAsString(n.path("keyTrends")));
            entity.setRecommendedSkills(mapper.writeValueAsString(n.path("recommendedSkills")));
        } catch (Exception e) {
            try {
                JsonNode n = mapper.readTree(defaultInsightJson(industry));
                entity.setSalaryRanges(mapper.writeValueAsString(n.path("salaryRanges")));
                entity.setGrowthRate(n.path("growthRate").asDouble(9.5));
                entity.setDemandLevel(n.path("demandLevel").asText("High"));
                entity.setTopSkills(mapper.writeValueAsString(n.path("topSkills")));
                entity.setMarketOutlook(n.path("marketOutlook").asText("Positive"));
                entity.setKeyTrends(mapper.writeValueAsString(n.path("keyTrends")));
                entity.setRecommendedSkills(mapper.writeValueAsString(n.path("recommendedSkills")));
            } catch (Exception ignored) {}
        }
        entity.setLastUpdated(Instant.now());
        entity.setNextUpdate(Instant.now().plusSeconds(7 * 24 * 3600L));
        return insightRepo.save(entity);
    }

    private String defaultInsightJson(String industry) {
        String key = industry == null ? "tech" : industry.toLowerCase();
        if (key.contains("finance")) {
            return """
                {
                  "salaryRanges": [
                    {"role":"Financial Analyst","min":70000,"max":130000,"median":98000,"location":"New York"},
                    {"role":"Quantitative Developer","min":110000,"max":220000,"median":165000,"location":"New York"},
                    {"role":"FinTech Engineer","min":95000,"max":175000,"median":135000,"location":"San Francisco"},
                    {"role":"Risk Manager","min":85000,"max":160000,"median":120000,"location":"Chicago"},
                    {"role":"Product Manager","min":100000,"max":185000,"median":142000,"location":"New York"}
                  ],
                  "growthRate": 7.4,
                  "demandLevel": "High",
                  "topSkills": ["Python","SQL","Financial Modeling","Risk Analytics","Excel","Data Visualization"],
                  "marketOutlook": "Positive",
                  "keyTrends": ["AI-driven algorithmic trading","Real-time payment rails","RegTech compliance","Cloud banking"],
                  "recommendedSkills": ["Machine Learning","Cloud Architecture","TypeScript","Spark"]
                }""";
        }
        return """
            {
              "salaryRanges": [
                {"role":"Software Engineer","min":80000,"max":165000,"median":120000,"location":"San Francisco"},
                {"role":"Full-Stack Developer","min":75000,"max":150000,"median":112000,"location":"Remote"},
                {"role":"AI / ML Engineer","min":110000,"max":210000,"median":158000,"location":"Seattle"},
                {"role":"Product Manager","min":95000,"max":180000,"median":138000,"location":"New York"},
                {"role":"DevOps / Cloud Engineer","min":85000,"max":160000,"median":122000,"location":"Austin"}
              ],
              "growthRate": 9.8,
              "demandLevel": "High",
              "topSkills": ["TypeScript","React","Next.js","Java","Spring Boot","Python","SQL","AWS"],
              "marketOutlook": "Positive",
              "keyTrends": ["Generative AI & agentic workflows","Spring Boot microservices","Full-stack TypeScript","Cloud-native DevSecOps"],
              "recommendedSkills": ["LLM Engineering","Docker","Kubernetes","GraphQL","CI/CD"]
            }""";
    }

    @GetMapping("/insights")
    public Map<String, Object> getInsights(
            @RequestHeader("X-User-Id") String userId,
            @RequestParam(defaultValue = "false") boolean refresh) throws Exception {
        UserEntity user = userRepo.findById(userId).orElse(null);
        String industry = (user != null && user.getIndustry() != null)
                ? user.getIndustry()
                : "tech-software-development";

        IndustryInsightEntity entity = refresh
                ? generateAndSave(industry)
                : ensureIndustryInsight(industry);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", entity.getId());
        res.put("industry", entity.getIndustry());
        res.put("salaryRanges", mapper.readValue(entity.getSalaryRanges(), List.class));
        res.put("growthRate", entity.getGrowthRate());
        res.put("demandLevel", entity.getDemandLevel());
        res.put("topSkills", mapper.readValue(entity.getTopSkills(), List.class));
        res.put("marketOutlook", entity.getMarketOutlook());
        res.put("keyTrends", mapper.readValue(entity.getKeyTrends(), List.class));
        res.put("recommendedSkills", mapper.readValue(entity.getRecommendedSkills(), List.class));
        res.put("lastUpdated", entity.getLastUpdated());
        res.put("nextUpdate", entity.getNextUpdate());
        res.put("userSkills", user != null && user.getSkills() != null ? user.getSkills() : "");
        return res;
    }
}
