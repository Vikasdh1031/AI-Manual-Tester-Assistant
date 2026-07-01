package com.aimanualtester.util;

import com.aimanualtester.dto.response.BugReportResponse;
import com.aimanualtester.dto.response.StepResponse;
import com.aimanualtester.dto.response.TestCaseResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Component
@Slf4j
public class ExportUtil {

    // ── Excel Export ──────────────────────────────────────────────────────────

    public byte[] exportTestCasesToExcel(List<TestCaseResponse> testCases) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Test Cases");

            // Header style
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setBorderBottom(BorderStyle.THIN);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);

            // Alternating row style
            CellStyle altStyle = workbook.createCellStyle();
            altStyle.setFillForegroundColor(IndexedColors.LIGHT_TURQUOISE.getIndex());
            altStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Headers
            String[] headers = {"ID", "Test Case ID", "Title", "Type", "Priority", "Severity",
                    "Category", "Preconditions", "Steps", "Expected Result", "Est. Time (min)", "Status"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Data rows
            int rowNum = 1;
            for (TestCaseResponse tc : testCases) {
                Row row = sheet.createRow(rowNum);
                if (rowNum % 2 == 0) {
                    for (int i = 0; i < headers.length; i++) {
                        row.createCell(i).setCellStyle(altStyle);
                    }
                }
                row.createCell(0).setCellValue(tc.getId());
                row.createCell(1).setCellValue(tc.getTestCaseIdDisplay());
                row.createCell(2).setCellValue(tc.getTitle());
                row.createCell(3).setCellValue(tc.getType());
                row.createCell(4).setCellValue(tc.getPriority());
                row.createCell(5).setCellValue(tc.getSeverity());
                row.createCell(6).setCellValue(tc.getCategory() != null ? tc.getCategory() : "");
                row.createCell(7).setCellValue(tc.getPreconditions() != null ? tc.getPreconditions() : "");
                row.createCell(8).setCellValue(formatSteps(tc.getSteps()));
                row.createCell(9).setCellValue(tc.getExpectedResult());
                row.createCell(10).setCellValue(tc.getEstimatedTimeMinutes());
                row.createCell(11).setCellValue(tc.getStatus());
                rowNum++;
            }

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
                if (sheet.getColumnWidth(i) > 15000) sheet.setColumnWidth(i, 15000);
            }

            workbook.write(out);
            return out.toByteArray();
        }
    }

    public byte[] exportBugReportsToExcel(List<BugReportResponse> bugs) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Bug Reports");

            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.RED.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            String[] headers = {"Bug ID", "Title", "Severity", "Priority", "Status",
                    "Environment", "Browser", "OS", "Steps to Reproduce", "Expected", "Actual", "Root Cause"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (BugReportResponse bug : bugs) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(bug.getBugIdDisplay());
                row.createCell(1).setCellValue(bug.getTitle());
                row.createCell(2).setCellValue(bug.getSeverity());
                row.createCell(3).setCellValue(bug.getPriority());
                row.createCell(4).setCellValue(bug.getStatus());
                row.createCell(5).setCellValue(orEmpty(bug.getEnvironment()));
                row.createCell(6).setCellValue(orEmpty(bug.getBrowser()));
                row.createCell(7).setCellValue(orEmpty(bug.getOs()));
                row.createCell(8).setCellValue(orEmpty(bug.getStepsToReproduce()));
                row.createCell(9).setCellValue(orEmpty(bug.getExpectedBehavior()));
                row.createCell(10).setCellValue(orEmpty(bug.getActualBehavior()));
                row.createCell(11).setCellValue(orEmpty(bug.getSuggestedRootCause()));
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
                if (sheet.getColumnWidth(i) > 15000) sheet.setColumnWidth(i, 15000);
            }

            workbook.write(out);
            return out.toByteArray();
        }
    }

    // ── Markdown Export ───────────────────────────────────────────────────────

    public String exportTestCasesToMarkdown(List<TestCaseResponse> testCases) {
        StringBuilder md = new StringBuilder();
        md.append("# Test Cases Export\n\n");
        md.append("**Total:** ").append(testCases.size()).append(" test cases\n\n");
        md.append("---\n\n");

        for (TestCaseResponse tc : testCases) {
            md.append("## ").append(tc.getTestCaseIdDisplay()).append(" — ").append(tc.getTitle()).append("\n\n");
            md.append("| Field | Value |\n|-------|-------|\n");
            md.append("| **Type** | ").append(tc.getType()).append(" |\n");
            md.append("| **Priority** | ").append(tc.getPriority()).append(" |\n");
            md.append("| **Severity** | ").append(tc.getSeverity()).append(" |\n");
            md.append("| **Category** | ").append(orEmpty(tc.getCategory())).append(" |\n");
            md.append("| **Est. Time** | ").append(tc.getEstimatedTimeMinutes()).append(" min |\n\n");

            if (tc.getDescription() != null && !tc.getDescription().isBlank()) {
                md.append("**Description:** ").append(tc.getDescription()).append("\n\n");
            }
            if (tc.getPreconditions() != null && !tc.getPreconditions().isBlank()) {
                md.append("**Preconditions:** ").append(tc.getPreconditions()).append("\n\n");
            }

            if (tc.getSteps() != null && !tc.getSteps().isEmpty()) {
                md.append("**Test Steps:**\n\n");
                md.append("| # | Action | Test Data | Expected Outcome |\n|---|--------|-----------|------------------|\n");
                for (StepResponse step : tc.getSteps()) {
                    md.append("| ").append(step.getStepNumber())
                      .append(" | ").append(escapeMarkdown(step.getAction()))
                      .append(" | ").append(escapeMarkdown(orEmpty(step.getTestData())))
                      .append(" | ").append(escapeMarkdown(orEmpty(step.getExpectedOutcome())))
                      .append(" |\n");
                }
                md.append("\n");
            }

            md.append("**Expected Result:** ").append(tc.getExpectedResult()).append("\n\n");
            md.append("---\n\n");
        }
        return md.toString();
    }

    public String exportBugReportsToMarkdown(List<BugReportResponse> bugs) {
        StringBuilder md = new StringBuilder();
        md.append("# Bug Reports Export\n\n");
        md.append("**Total:** ").append(bugs.size()).append(" bug reports\n\n---\n\n");

        for (BugReportResponse bug : bugs) {
            md.append("## ").append(bug.getBugIdDisplay()).append(" — ").append(bug.getTitle()).append("\n\n");
            md.append("| Field | Value |\n|-------|-------|\n");
            md.append("| **Severity** | ").append(bug.getSeverity()).append(" |\n");
            md.append("| **Priority** | ").append(bug.getPriority()).append(" |\n");
            md.append("| **Status** | ").append(bug.getStatus()).append(" |\n");
            md.append("| **Environment** | ").append(orEmpty(bug.getEnvironment())).append(" |\n");
            md.append("| **Browser** | ").append(orEmpty(bug.getBrowser())).append(" |\n");
            md.append("| **OS** | ").append(orEmpty(bug.getOs())).append(" |\n\n");
            md.append("**Description:** ").append(bug.getDescription()).append("\n\n");
            if (bug.getStepsToReproduce() != null) {
                md.append("**Steps to Reproduce:**\n").append(bug.getStepsToReproduce()).append("\n\n");
            }
            if (bug.getExpectedBehavior() != null) {
                md.append("**Expected:** ").append(bug.getExpectedBehavior()).append("\n\n");
            }
            if (bug.getActualBehavior() != null) {
                md.append("**Actual:** ").append(bug.getActualBehavior()).append("\n\n");
            }
            if (bug.getSuggestedRootCause() != null) {
                md.append("**Suggested Root Cause:** ").append(bug.getSuggestedRootCause()).append("\n\n");
            }
            md.append("---\n\n");
        }
        return md.toString();
    }

    // ── JSON Export ───────────────────────────────────────────────────────────

    public String exportToJson(Object data) throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        mapper.enable(SerializationFeature.INDENT_OUTPUT);
        return mapper.writeValueAsString(data);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String formatSteps(List<StepResponse> steps) {
        if (steps == null || steps.isEmpty()) return "";
        StringBuilder sb = new StringBuilder();
        for (StepResponse s : steps) {
            sb.append(s.getStepNumber()).append(". ").append(s.getAction());
            if (s.getTestData() != null && !s.getTestData().isBlank()) {
                sb.append(" [Data: ").append(s.getTestData()).append("]");
            }
            sb.append("\n");
        }
        return sb.toString().trim();
    }

    private String escapeMarkdown(String text) {
        if (text == null) return "";
        return text.replace("|", "\\|").replace("\n", " ");
    }

    private String orEmpty(String s) {
        return s != null ? s : "";
    }
}
