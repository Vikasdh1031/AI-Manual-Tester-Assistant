package com.aimanualtester.service.impl;

import com.aimanualtester.dto.request.ChatRequest;
import com.aimanualtester.dto.response.ChatResponse;
import com.aimanualtester.entity.*;
import com.aimanualtester.exception.ResourceNotFoundException;
import com.aimanualtester.repository.*;
import com.aimanualtester.service.ai.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiChatService {

    private final AiConversationRepository conversationRepository;
    private final UserRepository userRepository;
    private final AiService aiService;

    private static final String SYSTEM_PROMPT = """
            You are an expert QA assistant specializing in software testing. You help manual testers with:
            - Test case design and best practices
            - Bug writing and reporting techniques
            - Testing techniques: Equivalence Partitioning, Boundary Value Analysis, Decision Tables
            - Regression testing strategies
            - Accessibility testing (WCAG guidelines)
            - Security testing basics
            - Test coverage analysis
            - Risk-based testing
            
            Be concise, practical, and provide examples when helpful. Use clear formatting.
            """;

    @Transactional
    public ChatResponse chat(ChatRequest request) {
        User user = getCurrentUser();

        AiConversation conversation = conversationRepository
                .findBySessionIdAndUserId(request.getSessionId(), user.getId())
                .orElseGet(() -> {
                    AiConversation c = AiConversation.builder()
                            .user(user)
                            .sessionId(request.getSessionId())
                            .contextType(AiConversation.ContextType.CHAT)
                            .build();
                    return conversationRepository.save(c);
                });

        // Build message history
        List<Map<String, String>> messages = conversation.getMessages().stream()
                .map(m -> Map.of("role", m.getRole().name().toLowerCase(), "content", m.getContent()))
                .collect(Collectors.toList());
        messages.add(Map.of("role", "user", "content", request.getMessage()));

        // Save user message
        AiMessage userMsg = AiMessage.builder()
                .conversation(conversation)
                .role(AiMessage.Role.USER)
                .content(request.getMessage())
                .build();
        conversation.getMessages().add(userMsg);

        // Call AI
        String aiReply = aiService.chat(SYSTEM_PROMPT, messages);

        // Save assistant message
        AiMessage assistantMsg = AiMessage.builder()
                .conversation(conversation)
                .role(AiMessage.Role.ASSISTANT)
                .content(aiReply)
                .build();
        conversation.getMessages().add(assistantMsg);
        conversationRepository.save(conversation);

        return ChatResponse.builder()
                .sessionId(request.getSessionId())
                .message(aiReply)
                .conversationId(conversation.getId())
                .build();
    }

    @Transactional(readOnly = true)
    public List<Map<String, String>> getHistory(String sessionId) {
        User user = getCurrentUser();
        return conversationRepository
                .findBySessionIdAndUserId(sessionId, user.getId())
                .map(c -> c.getMessages().stream()
                        .map(m -> Map.of(
                                "role", m.getRole().name().toLowerCase(),
                                "content", m.getContent(),
                                "createdAt", m.getCreatedAt().toString()))
                        .collect(Collectors.toList()))
                .orElse(List.of());
    }

    private User getCurrentUser() {
        return userRepository.findByUsername(
                SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
