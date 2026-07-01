package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RequirementRequest {
    @NotBlank String title;
    @NotBlank String content;
}
