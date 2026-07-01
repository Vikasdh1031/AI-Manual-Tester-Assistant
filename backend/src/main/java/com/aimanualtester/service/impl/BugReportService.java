package com.aimanualtester.service.impl;

import com.aimanualtester.dto.request.BugReportRequest;
import com.aimanualtester.dto.response.BugReportResponse;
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

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class BugReportService {

    private final BugReportRepository bugReportRepository;
    private final UserRepository userRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public BugReportResponse generateWithAi(BugReportRequest request) {
        User user = getCurrentUser();
        String aiResponse = aiService.complete(getSystemPrompt(), buildPrompt(request));
        BugReport bug = parseAiResponse(aiResponse, request, user);
        bug.setBugIdDisplay(generateBugId(user.getId()));
        bug.setAiGenerated(true);
        return toResponse(bugReportRepository.save(bug));
    }

    @Transactional
    public BugReportResponse create(BugReportRequest request) {
        User user = getCurrentUser();
        BugReport bug = buildFromRequest(request, user);
        bug.setBugIdDisplay(generateBugId(user.getId()));
        return toResponse(bugReportRepository.save(bug));
    }

    @Transactional
    public BugReportResponse update(Long id, BugReportRequest request) {
        BugReport bug = findByIdForCurrentUser(id);
        bug.setTitle(request.getTitle() != null ? request.getTitle() : bug.getTitle());
        bug.setDescription(request.getDescription() != null ? request.getDescription() : bug.getDescription());
        bug.setStepsToReproduce(request.getStepsToReproduce());
        bug.setExpectedBehavior(request.getExpectedBehavior());
        bug.setActualBehavior(request.getActualBehavior());
        if (request.getSeverity() != null)
            bug.setSeverity(BugReport.Severity.valueOf(request.getSeverity()));
        if (request.getPriority() != null)
            bug.setPriority(BugReport.Priority.valueOf(request.getPriority()));
        if (request.getStatus() != null)
            bug.setStatus(BugReport.Status.valueOf(request.getStatus()));
        bug.setEnvironment(request.getEnvironment());
        bug.setBrowser(request.getBrowser());
        bug.setOs(request.getOs());
        bug.setBuildVersion(request.getBuildVersion());
        return toResponse(bugReportRepository.save(bug));
    }

    @Transactional
    public void delete(Long id) {
        bugReportRepository.delete(findByIdForCurrentUser(id));
    }

    @Transactional(readOnly = true)
    public Page<BugReportResponse> search(int page, int size, String q, String status, String severity) {
        Long userId = getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        BugReport.Status statusEnum = (status != null && !status.isBlank()) ? BugReport.Status.valueOf(status) : null;
        BugReport.Severity severityEnum = (severity != null && !severity.isBlank()) ? BugReport.Severity.valueOf(severity) : null;
        return bugReportRepository.searchAndFilter(userId, q, statusEnum, severityEnum, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public BugReportResponse getById(Long id) {
        return toResponse(findByIdForCurrentUser(id));
    }

    private String getSystemPrompt() {
        return """
                You are an expert QA engineer. Generate a professional bug report from the provided description.
                Respond ONLY with valid JSON:
                {
                  "title": "...",
                  "description": "...",
                  "stepsToReproduce": "1. Step one\\n2. Step two\\n3. Step three",
                  "expectedBehavior": "...",
                  "actualBehavior": "...",
                  "severity": "BLOCKER|CRITICAL|MAJOR|MINOR|TRIVIAL",
                  "priority": "CRITICAL|HIGH|MEDIUM|LOW",
                  "suggestedRootCause": "..."
                }
                """;
    }

    private String buildPrompt(BugReportRequest request) {
        StringBuilder sb = new StringBuilder("Generate a bug report from this description:\n\n");
        sb.append("Short description: ").append(request.getUserShortDescription()).append("\n");
        if (request.getUserLogs() != null && !request.getUserLogs().isBlank()) {
            sb.append("Logs/Error output: ").append(request.getUserLogs()).append("\n");
        }
        if (request.getEnvironment() != null) sb.append("Environment: ").append(request.getEnvironment()).append("\n");
        if (request.getBrowser() != null) sb.append("Browser: ").append(request.getBrowser()).append("\n");
        if (request.getOs() != null) sb.append("OS: ").append(request.getOs()).append("\n");
        return sb.toString();
    }

    private BugReport parseAiResponse(String json, BugReportRequest request, User user) {
        try {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            JsonNode node = objectMapper.readTree(json);
            BugReport bug = new BugReport();
            bug.setUser(user);
            bug.setTitle(node.path("title").asText("Bug Report"));
            bug.setDescription(node.path("description").asText(""));
            bug.setStepsToReproduce(node.path("stepsToReproduce").asText(""));
            bug.setExpectedBehavior(node.path("expectedBehavior").asText(""));
            bug.setActualBehavior(node.path("actualBehavior").asText(""));
            bug.setSuggestedRootCause(node.path("suggestedRootCause").asText(""));
            try { bug.setSeverity(BugReport.Severity.valueOf(node.path("severity").asText("MAJOR"))); }
            catch (Exception e) { bug.setSeverity(BugReport.Severity.MAJOR); }
            try { bug.setPriority(BugReport.Priority.valueOf(node.path("priority").asText("HIGH"))); }
            catch (Exception e) { bug.setPriority(BugReport.Priority.HIGH); }
            bug.setEnvironment(request.getEnvironment());
            bug.setBrowser(request.getBrowser());
            bug.setOs(request.getOs());
            bug.setBuildVersion(request.getBuildVersion());
            bug.setUserShortDescription(request.getUserShortDescription());
            bug.setUserLogs(request.getUserLogs());
            return bug;
        } catch (Exception e) {
            log.error("Failed to parse bug report AI response: {}", e.getMessage());
            BugReport bug = buildFromRequest(request, user);
            bug.setTitle(request.getUserShortDescription());
            return bug;
        }
    }

    private BugReport buildFromRequest(BugReportRequest request, User user) {
        BugReport bug = new BugReport();
        bug.setUser(user);
        bug.setTitle(request.getTitle() != null ? request.getTitle() : request.getUserShortDescription());
        bug.setDescription(request.getDescription() != null ? request.getDescription() : "");
        bug.setStepsToReproduce(request.getStepsToReproduce());
        bug.setExpectedBehavior(request.getExpectedBehavior());
        bug.setActualBehavior(request.getActualBehavior());
        bug.setSeverity(request.getSeverity() != null ? BugReport.Severity.valueOf(request.getSeverity()) : BugReport.Severity.MAJOR);
        bug.setPriority(request.getPriority() != null ? BugReport.Priority.valueOf(request.getPriority()) : BugReport.Priority.HIGH);
        bug.setEnvironment(request.getEnvironment());
        bug.setBrowser(request.getBrowser());
        bug.setOs(request.getOs());
        bug.setBuildVersion(request.getBuildVersion());
        bug.setUserShortDescription(request.getUserShortDescription());
        bug.setUserLogs(request.getUserLogs());
        return bug;
    }

    private String generateBugId(Long userId) {
        Optional<String> lastId = bugReportRepository.findMaxBugId(userId);
        int nextNum = 1;
        if (lastId.isPresent()) {
            try {
                nextNum = Integer.parseInt(lastId.get().replaceAll("[^0-9]", "")) + 1;
            } catch (NumberFormatException ignored) {}
        }
        return String.format("BUG-%04d", nextNum);
    }

    public BugReportResponse toResponse(BugReport bug) {
        return BugReportResponse.builder()
                .id(bug.getId())
                .bugIdDisplay(bug.getBugIdDisplay())
                .title(bug.getTitle())
                .description(bug.getDescription())
                .stepsToReproduce(bug.getStepsToReproduce())
                .expectedBehavior(bug.getExpectedBehavior())
                .actualBehavior(bug.getActualBehavior())
                .severity(bug.getSeverity().name())
                .priority(bug.getPriority().name())
                .status(bug.getStatus().name())
                .environment(bug.getEnvironment())
                .browser(bug.getBrowser())
                .os(bug.getOs())
                .buildVersion(bug.getBuildVersion())
                .suggestedRootCause(bug.getSuggestedRootCause())
                .aiGenerated(bug.isAiGenerated())
                .createdAt(bug.getCreatedAt())
                .updatedAt(bug.getUpdatedAt())
                .build();
    }

    private BugReport findByIdForCurrentUser(Long id) {
        Long userId = getCurrentUserId();
        return bugReportRepository.findById(id)
                .filter(b -> b.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Bug report not found: " + id));
    }

    private User getCurrentUser() {
        return userRepository.findByUsername(
                SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Long getCurrentUserId() {
        return getCurrentUser().getId();
    }
}
