package com.aimanualtester.controller;

import com.aimanualtester.dto.request.GenerateTestCasesRequest;
import com.aimanualtester.dto.request.TestCaseRequest;
import com.aimanualtester.dto.response.ApiResponse;
import com.aimanualtester.dto.response.TestCaseResponse;
import com.aimanualtester.service.impl.TestCaseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/test-cases")
@RequiredArgsConstructor
@Tag(name = "Test Cases", description = "Test case library management and AI generation")
public class TestCaseController {

    private final TestCaseService testCaseService;

    @PostMapping("/generate")
    @Operation(summary = "AI-generate test cases from a requirement")
    public ResponseEntity<ApiResponse<List<TestCaseResponse>>> generate(
            @RequestBody GenerateTestCasesRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Test cases generated",
                testCaseService.generateFromRequirement(request.getRequirementId(), request.getTypes())));
    }

    @PostMapping
    @Operation(summary = "Manually create a test case")
    public ResponseEntity<ApiResponse<TestCaseResponse>> create(
            @Valid @RequestBody TestCaseRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Test case created", testCaseService.create(request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing test case")
    public ResponseEntity<ApiResponse<TestCaseResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody TestCaseRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Test case updated", testCaseService.update(id, request)));
    }

    @PostMapping("/{id}/duplicate")
    @Operation(summary = "Duplicate a test case")
    public ResponseEntity<ApiResponse<TestCaseResponse>> duplicate(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Test case duplicated", testCaseService.duplicate(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Archive (soft-delete) a test case")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        testCaseService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Test case archived", null));
    }

    @GetMapping
    @Operation(summary = "Search and filter test cases")
    public ResponseEntity<ApiResponse<Page<TestCaseResponse>>> search(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String priority) {
        return ResponseEntity.ok(ApiResponse.ok(testCaseService.search(page, size, q, type, priority)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a test case by ID")
    public ResponseEntity<ApiResponse<TestCaseResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(testCaseService.getById(id)));
    }
}
