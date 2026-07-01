package com.aimanualtester.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "bug_reports")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BugReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "execution_result_id")
    private TestExecutionResult executionResult;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requirement_id")
    private Requirement requirement;

    @Column(name = "bug_id_display", nullable = false, unique = true, length = 50)
    private String bugIdDisplay;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String description;

    @Column(name = "steps_to_reproduce", columnDefinition = "LONGTEXT")
    private String stepsToReproduce;

    @Column(name = "expected_behavior", columnDefinition = "LONGTEXT")
    private String expectedBehavior;

    @Column(name = "actual_behavior", columnDefinition = "LONGTEXT")
    private String actualBehavior;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Severity severity = Severity.MAJOR;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Priority priority = Priority.HIGH;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.OPEN;

    @Column(length = 200)
    private String environment;

    @Column(length = 100)
    private String browser;

    @Column(length = 100)
    private String os;

    @Column(name = "build_version", length = 100)
    private String buildVersion;

    @Column(name = "suggested_root_cause", columnDefinition = "LONGTEXT")
    private String suggestedRootCause;

    @Column(name = "user_short_description", columnDefinition = "TEXT")
    private String userShortDescription;

    @Column(name = "user_logs", columnDefinition = "LONGTEXT")
    private String userLogs;

    @Column(name = "ai_generated")
    @Builder.Default
    private boolean aiGenerated = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Severity { BLOCKER, CRITICAL, MAJOR, MINOR, TRIVIAL }
    public enum Priority { CRITICAL, HIGH, MEDIUM, LOW }
    public enum Status { OPEN, IN_PROGRESS, RESOLVED, CLOSED, WONT_FIX }
}
