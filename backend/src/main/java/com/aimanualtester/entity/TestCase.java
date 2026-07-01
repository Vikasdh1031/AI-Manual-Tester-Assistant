package com.aimanualtester.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "test_cases")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_id")
    private TestScenario scenario;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requirement_id")
    private Requirement requirement;

    @Column(name = "test_case_id_display", nullable = false, unique = true, length = 50)
    private String testCaseIdDisplay;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(columnDefinition = "LONGTEXT")
    private String description;

    @Column(columnDefinition = "LONGTEXT")
    private String preconditions;

    @Column(name = "expected_result", columnDefinition = "LONGTEXT", nullable = false)
    private String expectedResult;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Severity severity = Severity.MAJOR;

    @Column(length = 100)
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private TestType type = TestType.FUNCTIONAL;

    @Column(name = "estimated_time_minutes")
    @Builder.Default
    private int estimatedTimeMinutes = 5;

    @Column(nullable = false)
    @Builder.Default
    private int version = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.ACTIVE;

    @Column(columnDefinition = "JSON")
    private String tags;

    @OneToMany(mappedBy = "testCase", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("stepNumber ASC")
    @Builder.Default
    private List<TestCaseStep> steps = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Priority { CRITICAL, HIGH, MEDIUM, LOW }
    public enum Severity { BLOCKER, CRITICAL, MAJOR, MINOR, TRIVIAL }
    public enum Status { ACTIVE, ARCHIVED, DRAFT }
    public enum TestType {
        FUNCTIONAL, NON_FUNCTIONAL, REGRESSION, SMOKE, SANITY, INTEGRATION,
        BOUNDARY, NEGATIVE, SECURITY, ACCESSIBILITY, USABILITY, COMPATIBILITY
    }
}
