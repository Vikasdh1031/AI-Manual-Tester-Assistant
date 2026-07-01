package com.aimanualtester.controller;

import com.aimanualtester.dto.response.ApiResponse;
import com.aimanualtester.dto.response.ScreenshotAnalysisResponse;
import com.aimanualtester.service.impl.ScreenshotAnalyzerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/screenshot")
@RequiredArgsConstructor
@Tag(name = "Screenshot Analyzer", description = "AI-powered UI screenshot bug detection")
public class ScreenshotController {

    private final ScreenshotAnalyzerService screenshotAnalyzerService;

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a screenshot and let AI detect UI issues")
    public ResponseEntity<ApiResponse<ScreenshotAnalysisResponse>> analyze(
            @RequestParam("screenshot") MultipartFile screenshot,
            @RequestParam(value = "context", required = false) String context) {
        return ResponseEntity.ok(ApiResponse.ok("Screenshot analyzed",
                screenshotAnalyzerService.analyze(screenshot, context)));
    }
}
