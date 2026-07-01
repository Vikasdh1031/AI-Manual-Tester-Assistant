package com.aimanualtester.dto.response;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ExtractedFeatureResponse {
    Long id;
    String featureType;
    String title;
    String description;
    String priority;
    int orderIndex;
}
