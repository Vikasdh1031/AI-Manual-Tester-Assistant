package com.aimanualtester.dto.request;
import lombok.*;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class GenerateTestCasesRequest {
    Long requirementId;
    List<String> types;
}
