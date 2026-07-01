package com.aimanualtester.dto.response;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CoverageReportResponse {
    Long requirementId;
    String requirementTitle;
    int totalTestCases;
    double coveragePercentage;
    String summary;
    int missingBoundaryTests;
    int missingNegativeTests;
    int missingSecurityTests;
    int missingAccessibilityTests;
    int missingCompatibilityTests;
    int missingPerformanceTests;
    int missingLocalizationTests;
    List<Suggestion> suggestions;
    List<String> coveredAreas;
    List<String> uncoveredAreas;
    Map<String, Long> testCasesByType;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Suggestion {
        String type;
        String title;
        String description;
        String priority;
    }
}
