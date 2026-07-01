package com.aimanualtester.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "test_case_steps")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestCaseStep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_case_id", nullable = false)
    private TestCase testCase;

    @Column(name = "step_number", nullable = false)
    private int stepNumber;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String action;

    @Column(name = "test_data", columnDefinition = "TEXT")
    private String testData;

    @Column(name = "expected_outcome", columnDefinition = "LONGTEXT")
    private String expectedOutcome;
}
