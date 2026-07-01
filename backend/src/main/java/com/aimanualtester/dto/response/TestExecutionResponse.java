package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TestExecutionResponse {
    Long id;
    String title;
    String description;
    String environment;
    String browser;
    String os;
    String buildVersion;
    String status;
    int totalCases;
    int passed;
    int failed;
    int blocked;
    int notExecuted;
    LocalDateTime startedAt;
    LocalDateTime completedAt;
    List<TestExecutionResultResponse> results;
}
