package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RequirementResponse {
    Long id;
    String title;
    String rawContent;
    String contentType;
    String originalFilename;
    String status;
    List<ExtractedFeatureResponse> extractedFeatures;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
