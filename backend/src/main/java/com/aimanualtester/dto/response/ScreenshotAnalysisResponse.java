package com.aimanualtester.dto.response;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ScreenshotAnalysisResponse {
    String summary;
    List<Issue> issues;
    BugDraft bugDraft;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Issue {
        String type;
        String title;
        String description;
        String severity;
        String location;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class BugDraft {
        String title;
        String description;
        String stepsToReproduce;
        String expectedBehavior;
        String actualBehavior;
        String severity;
        String priority;
    }
}
