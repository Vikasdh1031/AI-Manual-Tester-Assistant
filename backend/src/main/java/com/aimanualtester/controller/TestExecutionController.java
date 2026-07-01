package com.aimanualtester.controller;

import com.aimanualtester.dto.request.TestExecutionRequest;
import com.aimanualtester.dto.request.UpdateResultRequest;
import com.aimanualtester.dto.response.*;
import com.aimanualtester.service.impl.TestExecutionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/executions")
@RequiredArgsConstructor
@Tag(name = "Test Execution", description = "Execute test cases and record results")
public class TestExecutionController {

    private final TestExecutionService executionService;

    @PostMapping
    @Operation(summary = "Create a new test execution run")
    public ResponseEntity<ApiResponse<TestExecutionResponse>> create(
            @Valid @RequestBody TestExecutionRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Execution created", executionService.create(request)));
    }

    @GetMapping
    @Operation(summary = "List all test executions")
    public ResponseEntity<ApiResponse<Page<TestExecutionResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(executionService.getAll(page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get execution details with all results")
    public ResponseEntity<ApiResponse<TestExecutionResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(executionService.getById(id)));
    }

    @PutMapping("/{executionId}/results/{resultId}")
    @Operation(summary = "Update the result status for a single test case in an execution")
    public ResponseEntity<ApiResponse<TestExecutionResultResponse>> updateResult(
            @PathVariable Long executionId,
            @PathVariable Long resultId,
            @Valid @RequestBody UpdateResultRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Result updated",
                executionService.updateResult(executionId, resultId, request)));
    }

    @PostMapping("/{id}/complete")
    @Operation(summary = "Mark an execution as completed")
    public ResponseEntity<ApiResponse<TestExecutionResponse>> complete(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Execution completed", executionService.completeExecution(id)));
    }
}
