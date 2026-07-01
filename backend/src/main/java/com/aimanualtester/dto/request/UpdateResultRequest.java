package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UpdateResultRequest {
    @NotBlank String status;
    String notes;
    String actualResult;
    Integer executionTimeSeconds;
}
