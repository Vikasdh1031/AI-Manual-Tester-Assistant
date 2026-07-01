package com.aimanualtester.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "test_execution_results")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestExecutionResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "execution_id", nullable = false)
    private TestExecution execution;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_case_id", nullable = false)
    private TestCase testCase;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.NOT_EXECUTED;

    @Column(columnDefinition = "LONGTEXT")
    private String notes;

    @Column(name = "actual_result", columnDefinition = "LONGTEXT")
    private String actualResult;

    @Column(name = "execution_time_seconds")
    private Integer executionTimeSeconds;

    @CreationTimestamp
    @Column(name = "executed_at", updatable = false)
    private LocalDateTime executedAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Status { PASS, FAIL, BLOCKED, NOT_EXECUTED }
}
