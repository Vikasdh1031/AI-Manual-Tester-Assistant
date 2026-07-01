package com.aimanualtester.repository;

import com.aimanualtester.entity.TestExecutionResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TestExecutionResultRepository extends JpaRepository<TestExecutionResult, Long> {
    List<TestExecutionResult> findByExecutionId(Long executionId);
    Optional<TestExecutionResult> findByExecutionIdAndTestCaseId(Long executionId, Long testCaseId);
    long countByExecutionIdAndStatus(Long executionId, TestExecutionResult.Status status);
}
