package com.aimanualtester.dto.request;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BugReportRequest {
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
    String userShortDescription;
    String userLogs;
}
