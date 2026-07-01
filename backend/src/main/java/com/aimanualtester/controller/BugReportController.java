package com.aimanualtester.controller;

import com.aimanualtester.dto.request.BugReportRequest;
import com.aimanualtester.dto.response.ApiResponse;
import com.aimanualtester.dto.response.BugReportResponse;
import com.aimanualtester.service.impl.BugReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bugs")
@RequiredArgsConstructor
@Tag(name = "Bug Reports", description = "AI-powered bug report generation and management")
public class BugReportController {

    private final BugReportService bugReportService;

    @PostMapping("/generate")
    @Operation(summary = "AI-generate a bug report from a short description")
    public ResponseEntity<ApiResponse<BugReportResponse>> generate(@RequestBody BugReportRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Bug report generated", bugReportService.generateWithAi(request)));
    }

    @PostMapping
    @Operation(summary = "Manually create a bug report")
    public ResponseEntity<ApiResponse<BugReportResponse>> create(@RequestBody BugReportRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Bug report created", bugReportService.create(request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a bug report")
    public ResponseEntity<ApiResponse<BugReportResponse>> update(
            @PathVariable Long id,
            @RequestBody BugReportRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Bug report updated", bugReportService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a bug report")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        bugReportService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Bug report deleted", null));
    }

    @GetMapping
    @Operation(summary = "Search and filter bug reports")
    public ResponseEntity<ApiResponse<Page<BugReportResponse>>> search(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity) {
        return ResponseEntity.ok(ApiResponse.ok(bugReportService.search(page, size, q, status, severity)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a bug report by ID")
    public ResponseEntity<ApiResponse<BugReportResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(bugReportService.getById(id)));
    }
}
