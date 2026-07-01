package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ChatRequest {
    @NotBlank String message;
    @NotBlank String sessionId;
}
