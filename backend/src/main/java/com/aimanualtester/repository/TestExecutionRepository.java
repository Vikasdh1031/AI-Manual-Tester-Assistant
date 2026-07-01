package com.aimanualtester.repository;

import com.aimanualtester.entity.TestExecution;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TestExecutionRepository extends JpaRepository<TestExecution, Long> {
    Page<TestExecution> findByUserIdOrderByStartedAtDesc(Long userId, Pageable pageable);
    List<TestExecution> findTop5ByUserIdOrderByStartedAtDesc(Long userId);
    long countByUserId(Long userId);

    @Query("SELECT SUM(te.passed) FROM TestExecution te WHERE te.user.id = :userId")
    Long sumPassedByUserId(@Param("userId") Long userId);

    @Query("SELECT SUM(te.failed) FROM TestExecution te WHERE te.user.id = :userId")
    Long sumFailedByUserId(@Param("userId") Long userId);
}
