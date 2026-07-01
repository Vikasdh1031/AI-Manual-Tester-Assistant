package com.aimanualtester.repository;

import com.aimanualtester.entity.AiConversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AiConversationRepository extends JpaRepository<AiConversation, Long> {
    Optional<AiConversation> findBySessionIdAndUserId(String sessionId, Long userId);
    List<AiConversation> findByUserIdOrderByCreatedAtDesc(Long userId);
}
