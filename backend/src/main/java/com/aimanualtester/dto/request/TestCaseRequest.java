package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TestCaseRequest {
    @NotBlank String title;
    String description;
    String preconditions;
    @NotBlank String expectedResult;
    @NotBlank String priority;
    @NotBlank String severity;
    String category;
    @NotBlank String type;
    int estimatedTimeMinutes = 5;
    Long requirementId;
    List<StepRequest> steps;
    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class StepRequest {
        @NotBlank String action;
        String testData;
        String expectedOutcome;
    }
}
