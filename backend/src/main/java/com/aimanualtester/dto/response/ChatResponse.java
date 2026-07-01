package com.aimanualtester.dto.response;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ChatResponse {
    String sessionId;
    String message;
    Long conversationId;
}
