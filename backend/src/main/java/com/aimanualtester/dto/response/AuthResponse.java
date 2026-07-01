package com.aimanualtester.dto.response;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    String token;
    String tokenType;
    UserResponse user;
}
