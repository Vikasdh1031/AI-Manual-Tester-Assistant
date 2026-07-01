package com.aimanualtester.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "test_executions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestExecution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 100)
    @Builder.Default
    private String environment = "QA";

    @Column(length = 100)
    private String browser;

    @Column(length = 100)
    private String os;

    @Column(name = "build_version", length = 100)
    private String buildVersion;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.IN_PROGRESS;

    @Column(name = "total_cases")
    @Builder.Default
    private int totalCases = 0;

    @Column
    @Builder.Default
    private int passed = 0;

    @Column
    @Builder.Default
    private int failed = 0;

    @Column
    @Builder.Default
    private int blocked = 0;

    @Column(name = "not_executed")
    @Builder.Default
    private int notExecuted = 0;

    @OneToMany(mappedBy = "execution", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<TestExecutionResult> results = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "started_at", updatable = false)
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public enum Status { IN_PROGRESS, COMPLETED, ABORTED }
}
