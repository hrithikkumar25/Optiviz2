package com.optiviz.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "industry_insights")
public class IndustryInsightEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true)
    private String industry;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String salaryRanges = "[]";

    private Double growthRate = 0.0;
    private String demandLevel = "High";

    @Lob
    @Column(columnDefinition = "TEXT")
    private String topSkills = "[]";

    private String marketOutlook = "Positive";

    @Lob
    @Column(columnDefinition = "TEXT")
    private String keyTrends = "[]";

    @Lob
    @Column(columnDefinition = "TEXT")
    private String recommendedSkills = "[]";

    private Instant lastUpdated = Instant.now();
    private Instant nextUpdate = Instant.now().plusSeconds(7 * 24 * 3600L);

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getIndustry() { return industry; }
    public void setIndustry(String industry) { this.industry = industry; }
    public String getSalaryRanges() { return salaryRanges; }
    public void setSalaryRanges(String salaryRanges) { this.salaryRanges = salaryRanges; }
    public Double getGrowthRate() { return growthRate; }
    public void setGrowthRate(Double growthRate) { this.growthRate = growthRate; }
    public String getDemandLevel() { return demandLevel; }
    public void setDemandLevel(String demandLevel) { this.demandLevel = demandLevel; }
    public String getTopSkills() { return topSkills; }
    public void setTopSkills(String topSkills) { this.topSkills = topSkills; }
    public String getMarketOutlook() { return marketOutlook; }
    public void setMarketOutlook(String marketOutlook) { this.marketOutlook = marketOutlook; }
    public String getKeyTrends() { return keyTrends; }
    public void setKeyTrends(String keyTrends) { this.keyTrends = keyTrends; }
    public String getRecommendedSkills() { return recommendedSkills; }
    public void setRecommendedSkills(String recommendedSkills) { this.recommendedSkills = recommendedSkills; }
    public Instant getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(Instant lastUpdated) { this.lastUpdated = lastUpdated; }
    public Instant getNextUpdate() { return nextUpdate; }
    public void setNextUpdate(Instant nextUpdate) { this.nextUpdate = nextUpdate; }
}
