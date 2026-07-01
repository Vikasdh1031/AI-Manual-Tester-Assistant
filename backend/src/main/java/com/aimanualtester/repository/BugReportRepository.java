package com.aimanualtester.repository;

import com.aimanualtester.entity.BugReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BugReportRepository extends JpaRepository<BugReport, Long> {
    Page<BugReport> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<BugReport> findTop5ByUserIdOrderByCreatedAtDesc(Long userId);
    long countByUserId(Long userId);
    long countByUserIdAndStatus(Long userId, BugReport.Status status);
    long countByUserIdAndSeverity(Long userId, BugReport.Severity severity);

    @Query("SELECT MAX(br.bugIdDisplay) FROM BugReport br WHERE br.user.id = :userId AND br.bugIdDisplay LIKE 'BUG-%'")
    Optional<String> findMaxBugId(@Param("userId") Long userId);

    @Query("SELECT br FROM BugReport br WHERE br.user.id = :userId " +
           "AND (:status IS NULL OR br.status = :status) " +
           "AND (:severity IS NULL OR br.severity = :severity) " +
           "AND (LOWER(br.title) LIKE LOWER(CONCAT('%', :q, '%')) OR :q IS NULL)")
    Page<BugReport> searchAndFilter(@Param("userId") Long userId,
                                    @Param("q") String q,
                                    @Param("status") BugReport.Status status,
                                    @Param("severity") BugReport.Severity severity,
                                    Pageable pageable);
}
