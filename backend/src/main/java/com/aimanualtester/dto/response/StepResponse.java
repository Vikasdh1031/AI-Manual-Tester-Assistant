package com.aimanualtester.dto.response;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StepResponse {
    Long id;
    int stepNumber;
    String action;
    String testData;
    String expectedOutcome;
}
