package com.aimanualtester.service.impl;

import com.aimanualtester.dto.response.CoverageReportResponse;
import com.aimanualtester.entity.*;
import com.aimanualtester.exception.ResourceNotFoundException;
import com.aimanualtester.repository.*;
import com.aimanualtester.service.ai.AiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CoverageService {

    private final RequirementRepository requirementRepository;
    private final TestCaseRepository testCaseRepository;
    private final UserRepository userRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public CoverageReportResponse analyze(Long requirementId) {
        User user = getCurrentUser();
        Requirement req = requirementRepository.findById(requirementId)
                .filter(r -> r.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found: " + requirementId));

        List<TestCase> testCases = testCaseRepository.findByRequirementId(requirementId);

        // Build prompt for AI analysis
        String prompt = buildCoveragePrompt(req, testCases);
        String aiResponse = aiService.complete(getCoverageSystemPrompt(), prompt);

        return parseCoverageResponse(aiResponse, req, testCases);
    }

    private String getCoverageSystemPrompt() {
        return """
                You are a senior QA architect analyzing test coverage. Given a requirement and existing test cases,
                identify gaps in coverage across all testing dimensions.
                Respond ONLY with valid JSON:
                {
                  "coveragePercentage": 65,
                  "summary": "Overall coverage assessment...",
                  "missingBoundaryTests": 3,
                  "missingNegativeTests": 2,
                  "missingSecurityTests": 4,
                  "missingAccessibilityTests": 2,
                  "missingCompatibilityTests": 3,
                  "missingPerformanceTests": 2,
                  "missingLocalizationTests": 1,
                  "suggestions": [
                    {
                      "type": "BOUNDARY",
                      "title": "Test with maximum field length",
                      "description": "No boundary test for max character limit in name field",
                      "priority": "HIGH"
                    }
                  ],
                  "coveredAreas": ["Login functional flow", "Basic validation"],
                  "uncoveredAreas": ["SQL injection", "Empty field submission", "Browser compatibility"]
                }
                """;
    }

    private String buildCoveragePrompt(Requirement req, List<TestCase> testCases) {
        StringBuilder sb = new StringBuilder();
        sb.append("Analyze test coverage for this requirement:\n\n");
        sb.append("REQUIREMENT:\n").append(req.getRawContent()).append("\n\n");

        if (!req.getExtractedFeatures().isEmpty()) {
            sb.append("FEATURES:\n");
            req.getExtractedFeatures().forEach(f ->
                sb.append("- [").append(f.getFeatureType()).append("] ").append(f.getTitle()).append("\n")
            );
            sb.append("\n");
        }

        sb.append("EXISTING TEST CASES (").append(testCases.size()).append(" total):\n");
        if (testCases.isEmpty()) {
            sb.append("None — no test cases have been created yet.\n");
        } else {
            testCases.forEach(tc ->
                sb.append("- [").append(tc.getType()).append("] [").append(tc.getPriority()).append("] ")
                  .append(tc.getTitle()).append("\n")
            );
        }
        sb.append("\nIdentify ALL missing coverage gaps and provide specific actionable suggestions.");
        return sb.toString();
    }

    private CoverageReportResponse parseCoverageResponse(String json, Requirement req, List<TestCase> testCases) {
        try {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            var node = objectMapper.readTree(json);

            List<CoverageReportResponse.Suggestion> suggestions = new ArrayList<>();
            var suggestionsNode = node.path("suggestions");
            if (suggestionsNode.isArray()) {
                for (var s : suggestionsNode) {
                    suggestions.add(CoverageReportResponse.Suggestion.builder()
                            .type(s.path("type").asText())
                            .title(s.path("title").asText())
                            .description(s.path("description").asText())
                            .priority(s.path("priority").asText("MEDIUM"))
                            .build());
                }
            }

            List<String> coveredAreas = new ArrayList<>();
            List<String> uncoveredAreas = new ArrayList<>();
            node.path("coveredAreas").forEach(n -> coveredAreas.add(n.asText()));
            node.path("uncoveredAreas").forEach(n -> uncoveredAreas.add(n.asText()));

            // Count by type
            Map<String, Long> typeCount = testCases.stream()
                    .collect(Collectors.groupingBy(tc -> tc.getType().name(), Collectors.counting()));

            return CoverageReportResponse.builder()
                    .requirementId(req.getId())
                    .requirementTitle(req.getTitle())
                    .totalTestCases(testCases.size())
                    .coveragePercentage(node.path("coveragePercentage").asDouble(0))
                    .summary(node.path("summary").asText(""))
                    .missingBoundaryTests(node.path("missingBoundaryTests").asInt(0))
                    .missingNegativeTests(node.path("missingNegativeTests").asInt(0))
                    .missingSecurityTests(node.path("missingSecurityTests").asInt(0))
                    .missingAccessibilityTests(node.path("missingAccessibilityTests").asInt(0))
                    .missingCompatibilityTests(node.path("missingCompatibilityTests").asInt(0))
                    .missingPerformanceTests(node.path("missingPerformanceTests").asInt(0))
                    .missingLocalizationTests(node.path("missingLocalizationTests").asInt(0))
                    .suggestions(suggestions)
                    .coveredAreas(coveredAreas)
                    .uncoveredAreas(uncoveredAreas)
                    .testCasesByType(typeCount)
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse coverage response: {}", e.getMessage());
            return CoverageReportResponse.builder()
                    .requirementId(req.getId())
                    .requirementTitle(req.getTitle())
                    .totalTestCases(testCases.size())
                    .coveragePercentage(0)
                    .summary("Coverage analysis failed. Please try again.")
                    .suggestions(List.of())
                    .coveredAreas(List.of())
                    .uncoveredAreas(List.of())
                    .build();
        }
    }

    private User getCurrentUser() {
        return userRepository.findByUsername(
                SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
