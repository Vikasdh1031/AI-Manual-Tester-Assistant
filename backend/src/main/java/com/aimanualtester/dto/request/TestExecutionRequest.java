package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TestExecutionRequest {
    @NotBlank String title;
    String description;
    String environment;
    String browser;
    String os;
    String buildVersion;
    @NotEmpty List<Long> testCaseIds;
}
