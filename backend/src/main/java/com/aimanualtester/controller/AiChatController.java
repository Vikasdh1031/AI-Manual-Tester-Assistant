package com.aimanualtester.controller;

import com.aimanualtester.dto.request.ChatRequest;
import com.aimanualtester.dto.response.ApiResponse;
import com.aimanualtester.dto.response.ChatResponse;
import com.aimanualtester.service.impl.AiChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@Tag(name = "AI Chat", description = "Chat with the AI QA assistant")
public class AiChatController {

    private final AiChatService chatService;

    @PostMapping
    @Operation(summary = "Send a message to the AI QA assistant")
    public ResponseEntity<ApiResponse<ChatResponse>> chat(@Valid @RequestBody ChatRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(chatService.chat(request)));
    }

    @GetMapping("/history/{sessionId}")
    @Operation(summary = "Get conversation history for a session")
    public ResponseEntity<ApiResponse<List<Map<String, String>>>> getHistory(@PathVariable String sessionId) {
        return ResponseEntity.ok(ApiResponse.ok(chatService.getHistory(sessionId)));
    }
}
