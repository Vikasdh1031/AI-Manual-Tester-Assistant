package com.aimanualtester.service.impl;

import com.aimanualtester.dto.request.TestCaseRequest;
import com.aimanualtester.dto.response.*;
import com.aimanualtester.entity.*;
import com.aimanualtester.exception.ResourceNotFoundException;
import com.aimanualtester.repository.*;
import com.aimanualtester.service.ai.AiService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TestCaseService {

    private final TestCaseRepository testCaseRepository;
    private final TestScenarioRepository testScenarioRepository;
    private final RequirementRepository requirementRepository;
    private final UserRepository userRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public List<TestCaseResponse> generateFromRequirement(Long requirementId, List<String> types) {
        User user = getCurrentUser();
        Requirement req = requirementRepository.findById(requirementId)
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found"));

        String prompt = buildGenerationPrompt(req.getRawContent(), types, req.getExtractedFeatures());
        String aiResponse = aiService.complete(getSystemPrompt(), prompt);
        List<TestCase> cases = parseTestCases(aiResponse, user, req, null);
        List<TestCase> saved = testCaseRepository.saveAll(cases);
        return saved.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public TestCaseResponse create(TestCaseRequest request) {
        User user = getCurrentUser();
        TestCase tc = buildFromRequest(request, user);
        tc.setTestCaseIdDisplay(generateTestCaseId(user.getId()));
        tc = testCaseRepository.save(tc);
        return toResponse(tc);
    }

    @Transactional
    public TestCaseResponse update(Long id, TestCaseRequest request) {
        TestCase tc = findByIdForCurrentUser(id);
        tc.setTitle(request.getTitle());
        tc.setDescription(request.getDescription());
        tc.setPreconditions(request.getPreconditions());
        tc.setExpectedResult(request.getExpectedResult());
        tc.setPriority(TestCase.Priority.valueOf(request.getPriority()));
        tc.setSeverity(TestCase.Severity.valueOf(request.getSeverity()));
        tc.setCategory(request.getCategory());
        tc.setType(TestCase.TestType.valueOf(request.getType()));
        tc.setEstimatedTimeMinutes(request.getEstimatedTimeMinutes());
        tc.setVersion(tc.getVersion() + 1);

        // Rebuild steps
        tc.getSteps().clear();
        if (request.getSteps() != null) {
            int stepNum = 1;
            for (var stepReq : request.getSteps()) {
                TestCaseStep step = new TestCaseStep();
                step.setTestCase(tc);
                step.setStepNumber(stepNum++);
                step.setAction(stepReq.getAction());
                step.setTestData(stepReq.getTestData());
                step.setExpectedOutcome(stepReq.getExpectedOutcome());
                tc.getSteps().add(step);
            }
        }
        return toResponse(testCaseRepository.save(tc));
    }

    @Transactional
    public TestCaseResponse duplicate(Long id) {
        TestCase original = findByIdForCurrentUser(id);
        User user = getCurrentUser();

        TestCase copy = TestCase.builder()
                .user(user)
                .testCaseIdDisplay(generateTestCaseId(user.getId()))
                .title("Copy of " + original.getTitle())
                .description(original.getDescription())
                .preconditions(original.getPreconditions())
                .expectedResult(original.getExpectedResult())
                .priority(original.getPriority())
                .severity(original.getSeverity())
                .category(original.getCategory())
                .type(original.getType())
                .estimatedTimeMinutes(original.getEstimatedTimeMinutes())
                .scenario(original.getScenario())
                .requirement(original.getRequirement())
                .build();

        List<TestCaseStep> steps = original.getSteps().stream().map(s -> {
            TestCaseStep step = new TestCaseStep();
            step.setTestCase(copy);
            step.setStepNumber(s.getStepNumber());
            step.setAction(s.getAction());
            step.setTestData(s.getTestData());
            step.setExpectedOutcome(s.getExpectedOutcome());
            return step;
        }).collect(Collectors.toList());
        copy.setSteps(steps);

        return toResponse(testCaseRepository.save(copy));
    }

    @Transactional
    public void delete(Long id) {
        TestCase tc = findByIdForCurrentUser(id);
        tc.setStatus(TestCase.Status.ARCHIVED);
        testCaseRepository.save(tc);
    }

    @Transactional(readOnly = true)
    public Page<TestCaseResponse> search(int page, int size, String q, String type, String priority) {
        Long userId = getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        TestCase.TestType typeEnum = (type != null && !type.isBlank()) ? TestCase.TestType.valueOf(type) : null;
        TestCase.Priority priorityEnum = (priority != null && !priority.isBlank()) ? TestCase.Priority.valueOf(priority) : null;
        return testCaseRepository.searchAndFilter(userId, q, typeEnum, priorityEnum, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public TestCaseResponse getById(Long id) {
        return toResponse(findByIdForCurrentUser(id));
    }

    private String getSystemPrompt() {
        return """
                You are a senior QA engineer. Generate professional manual test cases.
                Respond ONLY with valid JSON array. Each test case must have:
                {
                  "title": "...",
                  "description": "...",
                  "preconditions": "...",
                  "steps": [{"action": "...", "testData": "...", "expectedOutcome": "..."}],
                  "expectedResult": "...",
                  "priority": "HIGH|MEDIUM|LOW|CRITICAL",
                  "severity": "BLOCKER|CRITICAL|MAJOR|MINOR|TRIVIAL",
                  "category": "...",
                  "type": "FUNCTIONAL|NEGATIVE|BOUNDARY|SECURITY|ACCESSIBILITY|COMPATIBILITY|USABILITY|REGRESSION",
                  "estimatedTimeMinutes": 5
                }
                """;
    }

    private String buildGenerationPrompt(String content, List<String> types, List<ExtractedFeature> features) {
        StringBuilder sb = new StringBuilder();
        sb.append("Generate comprehensive test cases for the following requirement.\n");
        if (types != null && !types.isEmpty()) {
            sb.append("Focus on these test types: ").append(String.join(", ", types)).append("\n");
        }
        sb.append("\nRequirement:\n").append(content);
        if (!features.isEmpty()) {
            sb.append("\n\nExtracted Features:\n");
            features.forEach(f -> sb.append("- [").append(f.getFeatureType()).append("] ").append(f.getTitle()).append("\n"));
        }
        sb.append("\n\nGenerate at least 10 comprehensive test cases covering all scenarios.");
        return sb.toString();
    }

    private List<TestCase> parseTestCases(String json, User user, Requirement req, TestScenario scenario) {
        List<TestCase> cases = new ArrayList<>();
        try {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            JsonNode array = objectMapper.readTree(json);
            if (!array.isArray()) {
                // Try wrapping
                var wrapped = objectMapper.readTree("{\"cases\":" + json + "}");
                array = wrapped.path("cases");
            }
            int counter = 0;
            for (JsonNode node : array) {
                TestCase tc = TestCase.builder()
                        .user(user)
                        .requirement(req)
                        .scenario(scenario)
                        .testCaseIdDisplay(generateTestCaseId(user.getId()) + "_" + (++counter))
                        .title(node.path("title").asText("Test Case " + counter))
                        .description(node.path("description").asText(""))
                        .preconditions(node.path("preconditions").asText(""))
                        .expectedResult(node.path("expectedResult").asText(""))
                        .priority(parsePriority(node.path("priority").asText("MEDIUM")))
                        .severity(parseSeverity(node.path("severity").asText("MAJOR")))
                        .category(node.path("category").asText("General"))
                        .type(parseType(node.path("type").asText("FUNCTIONAL")))
                        .estimatedTimeMinutes(node.path("estimatedTimeMinutes").asInt(5))
                        .build();

                List<TestCaseStep> steps = new ArrayList<>();
                JsonNode stepsNode = node.path("steps");
                if (stepsNode.isArray()) {
                    int stepNum = 1;
                    for (JsonNode stepNode : stepsNode) {
                        TestCaseStep step = new TestCaseStep();
                        step.setTestCase(tc);
                        step.setStepNumber(stepNum++);
                        step.setAction(stepNode.path("action").asText(""));
                        step.setTestData(stepNode.path("testData").asText(""));
                        step.setExpectedOutcome(stepNode.path("expectedOutcome").asText(""));
                        steps.add(step);
                    }
                }
                tc.setSteps(steps);
                cases.add(tc);
            }
        } catch (Exception e) {
            log.error("Failed to parse test cases: {}", e.getMessage());
        }
        return cases;
    }

    private TestCase buildFromRequest(TestCaseRequest req, User user) {
        TestCase tc = TestCase.builder()
                .user(user)
                .title(req.getTitle())
                .description(req.getDescription())
                .preconditions(req.getPreconditions())
                .expectedResult(req.getExpectedResult())
                .priority(TestCase.Priority.valueOf(req.getPriority()))
                .severity(TestCase.Severity.valueOf(req.getSeverity()))
                .category(req.getCategory())
                .type(TestCase.TestType.valueOf(req.getType()))
                .estimatedTimeMinutes(req.getEstimatedTimeMinutes())
                .build();

        if (req.getRequirementId() != null) {
            tc.setRequirement(requirementRepository.findById(req.getRequirementId()).orElse(null));
        }

        if (req.getSteps() != null) {
            List<TestCaseStep> steps = new ArrayList<>();
            int stepNum = 1;
            for (var s : req.getSteps()) {
                TestCaseStep step = new TestCaseStep();
                step.setTestCase(tc);
                step.setStepNumber(stepNum++);
                step.setAction(s.getAction());
                step.setTestData(s.getTestData());
                step.setExpectedOutcome(s.getExpectedOutcome());
                steps.add(step);
            }
            tc.setSteps(steps);
        }
        return tc;
    }

    private String generateTestCaseId(Long userId) {
        Optional<String> lastId = testCaseRepository.findMaxTestCaseId(userId);
        int nextNum = 1;
        if (lastId.isPresent()) {
            try {
                String num = lastId.get().replaceAll("[^0-9]", "");
                nextNum = Integer.parseInt(num) + 1;
            } catch (NumberFormatException ignored) {}
        }
        return String.format("TC-%04d", nextNum);
    }

    public TestCaseResponse toResponse(TestCase tc) {
        return TestCaseResponse.builder()
                .id(tc.getId())
                .testCaseIdDisplay(tc.getTestCaseIdDisplay())
                .title(tc.getTitle())
                .description(tc.getDescription())
                .preconditions(tc.getPreconditions())
                .expectedResult(tc.getExpectedResult())
                .priority(tc.getPriority().name())
                .severity(tc.getSeverity().name())
                .category(tc.getCategory())
                .type(tc.getType().name())
                .estimatedTimeMinutes(tc.getEstimatedTimeMinutes())
                .version(tc.getVersion())
                .status(tc.getStatus().name())
                .requirementId(tc.getRequirement() != null ? tc.getRequirement().getId() : null)
                .steps(tc.getSteps().stream().map(s -> StepResponse.builder()
                        .id(s.getId())
                        .stepNumber(s.getStepNumber())
                        .action(s.getAction())
                        .testData(s.getTestData())
                        .expectedOutcome(s.getExpectedOutcome())
                        .build()).collect(Collectors.toList()))
                .createdAt(tc.getCreatedAt())
                .updatedAt(tc.getUpdatedAt())
                .build();
    }

    private TestCase findByIdForCurrentUser(Long id) {
        Long userId = getCurrentUserId();
        return testCaseRepository.findById(id)
                .filter(tc -> tc.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Test case not found: " + id));
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Long getCurrentUserId() {
        return getCurrentUser().getId();
    }

    private TestCase.Priority parsePriority(String s) {
        try { return TestCase.Priority.valueOf(s.toUpperCase()); } catch (Exception e) { return TestCase.Priority.MEDIUM; }
    }
    private TestCase.Severity parseSeverity(String s) {
        try { return TestCase.Severity.valueOf(s.toUpperCase()); } catch (Exception e) { return TestCase.Severity.MAJOR; }
    }
    private TestCase.TestType parseType(String s) {
        try { return TestCase.TestType.valueOf(s.toUpperCase()); } catch (Exception e) { return TestCase.TestType.FUNCTIONAL; }
    }
}
