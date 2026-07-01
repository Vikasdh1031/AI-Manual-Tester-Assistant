package com.aimanualtester.dto.response;
import lombok.*;
import java.time.LocalDateTime;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserResponse {
    Long id;
    String username;
    String email;
    String fullName;
    String role;
    boolean active;
    LocalDateTime createdAt;
}
