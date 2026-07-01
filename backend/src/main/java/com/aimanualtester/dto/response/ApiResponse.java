package com.aimanualtester.dto.response;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ApiResponse<T> {
    boolean success;
    String message;
    T data;
    public static <T> ApiResponse<T> ok(T data) { return new ApiResponse<>(true, "Success", data); }
    public static <T> ApiResponse<T> ok(String msg, T data) { return new ApiResponse<>(true, msg, data); }
    public static <T> ApiResponse<T> error(String msg) { return new ApiResponse<>(false, msg, null); }
}
