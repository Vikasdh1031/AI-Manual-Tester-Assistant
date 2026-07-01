package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TestExecutionResultResponse {
    Long id;
    Long testCaseId;
    String testCaseIdDisplay;
    String testCaseTitle;
    String status;
    String notes;
    String actualResult;
    Integer executionTimeSeconds;
    LocalDateTime executedAt;
}
