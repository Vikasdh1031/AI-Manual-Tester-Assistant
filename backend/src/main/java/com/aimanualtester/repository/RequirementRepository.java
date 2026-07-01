package com.aimanualtester.repository;

import com.aimanualtester.entity.Requirement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RequirementRepository extends JpaRepository<Requirement, Long> {
    Page<Requirement> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    long countByUserId(Long userId);

    @Query("SELECT r FROM Requirement r WHERE r.user.id = :userId AND LOWER(r.title) LIKE LOWER(CONCAT('%', :q, '%'))")
    Page<Requirement> searchByTitle(@Param("userId") Long userId, @Param("q") String q, Pageable pageable);
}
