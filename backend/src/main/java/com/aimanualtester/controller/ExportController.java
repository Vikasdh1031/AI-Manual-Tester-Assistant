package com.aimanualtester.controller;

import com.aimanualtester.dto.response.BugReportResponse;
import com.aimanualtester.dto.response.TestCaseResponse;
import com.aimanualtester.service.impl.BugReportService;
import com.aimanualtester.service.impl.TestCaseService;
import com.aimanualtester.util.ExportUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
@Tag(name = "Export", description = "Export test cases and bug reports in multiple formats")
public class ExportController {

    private final TestCaseService testCaseService;
    private final BugReportService bugReportService;
    private final ExportUtil exportUtil;

    // ── Test Cases ────────────────────────────────────────────────────────────

    @GetMapping("/test-cases/excel")
    @Operation(summary = "Export test cases as Excel (.xlsx)")
    public ResponseEntity<byte[]> exportTestCasesExcel(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String priority) throws IOException {
        List<TestCaseResponse> cases = testCaseService.search(0, 10000, q, type, priority).getContent();
        byte[] data = exportUtil.exportTestCasesToExcel(cases);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"test-cases.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    @GetMapping("/test-cases/markdown")
    @Operation(summary = "Export test cases as Markdown (.md)")
    public ResponseEntity<byte[]> exportTestCasesMarkdown(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String priority) throws IOException {
        List<TestCaseResponse> cases = testCaseService.search(0, 10000, q, type, priority).getContent();
        String md = exportUtil.exportTestCasesToMarkdown(cases);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"test-cases.md\"")
                .contentType(MediaType.TEXT_PLAIN)
                .body(md.getBytes());
    }

    @GetMapping("/test-cases/json")
    @Operation(summary = "Export test cases as JSON")
    public ResponseEntity<byte[]> exportTestCasesJson(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String priority) throws IOException {
        List<TestCaseResponse> cases = testCaseService.search(0, 10000, q, type, priority).getContent();
        String json = exportUtil.exportToJson(cases);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"test-cases.json\"")
                .contentType(MediaType.APPLICATION_JSON)
                .body(json.getBytes());
    }

    // ── Bug Reports ───────────────────────────────────────────────────────────

    @GetMapping("/bugs/excel")
    @Operation(summary = "Export bug reports as Excel (.xlsx)")
    public ResponseEntity<byte[]> exportBugsExcel(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity) throws IOException {
        List<BugReportResponse> bugs = bugReportService.search(0, 10000, q, status, severity).getContent();
        byte[] data = exportUtil.exportBugReportsToExcel(bugs);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bug-reports.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    @GetMapping("/bugs/markdown")
    @Operation(summary = "Export bug reports as Markdown (.md)")
    public ResponseEntity<byte[]> exportBugsMarkdown(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity) throws IOException {
        List<BugReportResponse> bugs = bugReportService.search(0, 10000, q, status, severity).getContent();
        String md = exportUtil.exportBugReportsToMarkdown(bugs);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bug-reports.md\"")
                .contentType(MediaType.TEXT_PLAIN)
                .body(md.getBytes());
    }

    @GetMapping("/bugs/json")
    @Operation(summary = "Export bug reports as JSON")
    public ResponseEntity<byte[]> exportBugsJson(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity) throws IOException {
        List<BugReportResponse> bugs = bugReportService.search(0, 10000, q, status, severity).getContent();
        String json = exportUtil.exportToJson(bugs);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bug-reports.json\"")
                .contentType(MediaType.APPLICATION_JSON)
                .body(json.getBytes());
    }
}
