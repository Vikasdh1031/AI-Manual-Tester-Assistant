package com.aimanualtester.controller;

import com.aimanualtester.dto.request.RequirementRequest;
import com.aimanualtester.dto.response.ApiResponse;
import com.aimanualtester.dto.response.RequirementResponse;
import com.aimanualtester.service.impl.RequirementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/requirements")
@RequiredArgsConstructor
@Tag(name = "Requirements", description = "Requirement upload and AI analysis")
public class RequirementController {

    private final RequirementService requirementService;

    @PostMapping("/text")
    @Operation(summary = "Analyze a pasted text requirement")
    public ResponseEntity<ApiResponse<RequirementResponse>> createFromText(
            @Valid @RequestBody RequirementRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Requirement analyzed successfully",
                requirementService.createFromText(request)));
    }

    @PostMapping(value = "/file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a PDF or DOCX requirement file for analysis")
    public ResponseEntity<ApiResponse<RequirementResponse>> createFromFile(
            @RequestParam("title") String title,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(ApiResponse.ok("File analyzed successfully",
                requirementService.createFromFile(title, file)));
    }

    @GetMapping
    @Operation(summary = "List all requirements with optional search")
    public ResponseEntity<ApiResponse<Page<RequirementResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String q) {
        return ResponseEntity.ok(ApiResponse.ok(requirementService.getAll(page, size, q)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a specific requirement by ID")
    public ResponseEntity<ApiResponse<RequirementResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(requirementService.getById(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a requirement")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        requirementService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Requirement deleted", null));
    }
}
