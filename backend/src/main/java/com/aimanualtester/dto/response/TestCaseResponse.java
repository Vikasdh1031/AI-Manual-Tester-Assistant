package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TestCaseResponse {
    Long id;
    String testCaseIdDisplay;
    String title;
    String description;
    String preconditions;
    String expectedResult;
    String priority;
    String severity;
    String category;
    String type;
    int estimatedTimeMinutes;
    int version;
    String status;
    Long requirementId;
    List<StepResponse> steps;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
