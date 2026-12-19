package com.optiviz.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "assessments")
public class AssessmentEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String userId;
    private Double quizScore = 0.0;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String questions = "[]";

    private String category = "Technical";

    @Column(length = 1000)
    private String improvementTip;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public Double getQuizScore() { return quizScore; }
    public void setQuizScore(Double quizScore) { this.quizScore = quizScore; }
    public String getQuestions() { return questions; }
    public void setQuestions(String questions) { this.questions = questions; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getImprovementTip() { return improvementTip; }
    public void setImprovementTip(String improvementTip) { this.improvementTip = improvementTip; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
