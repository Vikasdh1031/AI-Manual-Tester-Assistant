package com.aimanualtester.repository;

import com.aimanualtester.entity.TestScenario;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestScenarioRepository extends JpaRepository<TestScenario, Long> {
    Page<TestScenario> findByRequirementIdOrderByCreatedAtDesc(Long requirementId, Pageable pageable);
    List<TestScenario> findByRequirementId(Long requirementId);
    long countByUserId(Long userId);
}
