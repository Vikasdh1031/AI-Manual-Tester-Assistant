package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UpdateProfileRequest {
    @NotBlank String fullName;
    @Email String email;
}
