package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ResetPasswordRequest {
    @NotBlank String token;
    @NotBlank @Size(min=6) String newPassword;
}
