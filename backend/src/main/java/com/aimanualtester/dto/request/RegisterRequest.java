package com.aimanualtester.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RegisterRequest {
    @NotBlank @Size(min=3,max=50) String username;
    @NotBlank @Email String email;
    @NotBlank @Size(min=6) String password;
    @NotBlank @Size(max=100) String fullName;
}
