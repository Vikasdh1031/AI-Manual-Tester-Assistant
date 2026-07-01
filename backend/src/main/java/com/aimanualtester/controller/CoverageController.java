package com.aimanualtester.controller;

import com.aimanualtester.dto.response.ApiResponse;
import com.aimanualtester.dto.response.CoverageReportResponse;
import com.aimanualtester.service.impl.CoverageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coverage")
@RequiredArgsConstructor
@Tag(name = "Coverage Checker", description = "AI-powered test coverage analysis")
public class CoverageController {

    private final CoverageService coverageService;

    @GetMapping("/analyze/{requirementId}")
    @Operation(summary = "Analyze coverage for a requirement and suggest missing tests")
    public ResponseEntity<ApiResponse<CoverageReportResponse>> analyze(@PathVariable Long requirementId) {
        return ResponseEntity.ok(ApiResponse.ok(coverageService.analyze(requirementId)));
    }
}
