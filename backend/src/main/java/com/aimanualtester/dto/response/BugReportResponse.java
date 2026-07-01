package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BugReportResponse {
    Long id;
    String bugIdDisplay;
    String title;
    String description;
    String stepsToReproduce;
    String expectedBehavior;
    String actualBehavior;
    String severity;
    String priority;
    String status;
    String environment;
    String browser;
    String os;
    String buildVersion;
    String suggestedRootCause;
    boolean aiGenerated;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
