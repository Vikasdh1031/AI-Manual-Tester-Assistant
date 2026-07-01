package com.aimanualtester.repository;

import com.aimanualtester.entity.TestCase;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TestCaseRepository extends JpaRepository<TestCase, Long> {
    Page<TestCase> findByUserIdAndStatusNotOrderByCreatedAtDesc(Long userId, TestCase.Status status, Pageable pageable);

    @Query("SELECT tc FROM TestCase tc WHERE tc.user.id = :userId AND tc.status != 'ARCHIVED' " +
           "AND (:type IS NULL OR tc.type = :type) " +
           "AND (:priority IS NULL OR tc.priority = :priority) " +
           "AND (LOWER(tc.title) LIKE LOWER(CONCAT('%', :q, '%')) OR :q IS NULL)")
    Page<TestCase> searchAndFilter(@Param("userId") Long userId,
                                   @Param("q") String q,
                                   @Param("type") TestCase.TestType type,
                                   @Param("priority") TestCase.Priority priority,
                                   Pageable pageable);

    long countByUserId(Long userId);
    long countByUserIdAndStatus(Long userId, TestCase.Status status);

    @Query("SELECT MAX(tc.testCaseIdDisplay) FROM TestCase tc WHERE tc.user.id = :userId AND tc.testCaseIdDisplay LIKE 'TC-%'")
    Optional<String> findMaxTestCaseId(@Param("userId") Long userId);

    List<TestCase> findByScenarioId(Long scenarioId);
    List<TestCase> findByRequirementId(Long requirementId);
}
