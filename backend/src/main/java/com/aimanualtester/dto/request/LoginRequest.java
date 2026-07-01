package com.aimanualtester.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LoginRequest {
    @NotBlank String usernameOrEmail;
    @NotBlank String password;
}
