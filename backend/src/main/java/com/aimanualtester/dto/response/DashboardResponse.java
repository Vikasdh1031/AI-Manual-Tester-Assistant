package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardResponse {
    long totalRequirements;
    long totalTestCases;
    long totalExecutions;
    long totalBugs;
    long openBugs;
    long totalPassed;
    long totalFailed;
    List<RecentExecution> recentExecutions;
    List<RecentBug> recentBugs;
    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RecentExecution {
        Long id; String title; String status; int passed; int failed; int totalCases; LocalDateTime startedAt;
    }
    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RecentBug {
        Long id; String bugIdDisplay; String title; String severity; String status; LocalDateTime createdAt;
    }
}
