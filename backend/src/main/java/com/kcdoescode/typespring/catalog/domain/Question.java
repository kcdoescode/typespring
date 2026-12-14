package com.kcdoescode.typespring.catalog.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "module_id", nullable = false)
    private Module module;

    @Column(nullable = false, unique = true, length = 120)
    private String slug;

    @Column(nullable = false, length = 180)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Difficulty difficulty;

    @Enumerated(EnumType.STRING)
    @Column(name = "lesson_type", nullable = false, length = 20)
    private LessonType lessonType = LessonType.STANDARD;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String prompt = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String code;

    @Column(name = "starter_code", nullable = false, columnDefinition = "TEXT")
    private String starterCode = "";

    @Column(name = "sample_output", nullable = false, columnDefinition = "TEXT")
    private String sampleOutput = "";

    @Column(name = "test_harness", nullable = false, columnDefinition = "TEXT")
    private String testHarness = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String explanation;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private List<LineCallout> callouts = List.of();

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Question() {
    }

    public Question(
            Module module,
            String slug,
            String title,
            Difficulty difficulty,
            LessonType lessonType,
            String prompt,
            String code,
            String starterCode,
            String sampleOutput,
            String testHarness,
            String explanation,
            List<LineCallout> callouts,
            int sortOrder
    ) {
        this.module = module;
        this.slug = slug;
        this.title = title;
        this.difficulty = difficulty;
        this.lessonType = lessonType != null ? lessonType : LessonType.STANDARD;
        this.prompt = prompt != null ? prompt : "";
        this.code = code;
        this.starterCode = starterCode != null ? starterCode : "";
        this.sampleOutput = sampleOutput != null ? sampleOutput : "";
        this.testHarness = testHarness != null ? testHarness : "";
        this.explanation = explanation;
        this.callouts = callouts != null ? List.copyOf(callouts) : List.of();
        this.sortOrder = sortOrder;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public Module getModule() {
        return module;
    }

    public String getSlug() {
        return slug;
    }

    public String getTitle() {
        return title;
    }

    public Difficulty getDifficulty() {
        return difficulty;
    }

    public LessonType getLessonType() {
        return lessonType;
    }

    public String getPrompt() {
        return prompt;
    }

    public String getCode() {
        return code;
    }

    public String getStarterCode() {
        return starterCode;
    }

    public String getSampleOutput() {
        return sampleOutput;
    }

    public String getTestHarness() {
        return testHarness;
    }

    public String getExplanation() {
        return explanation;
    }

    public List<LineCallout> getCallouts() {
        return callouts != null ? List.copyOf(callouts) : List.of();
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
