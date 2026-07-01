package com.aimanualtester.service.impl;

import com.aimanualtester.dto.request.*;
import com.aimanualtester.dto.response.*;
import com.aimanualtester.entity.*;
import com.aimanualtester.exception.ResourceNotFoundException;
import com.aimanualtester.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TestExecutionService {

    private final TestExecutionRepository executionRepository;
    private final TestExecutionResultRepository resultRepository;
    private final TestCaseRepository testCaseRepository;
    private final UserRepository userRepository;

    @Transactional
    public TestExecutionResponse create(TestExecutionRequest request) {
        User user = getCurrentUser();
        TestExecution execution = TestExecution.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .environment(request.getEnvironment())
                .browser(request.getBrowser())
                .os(request.getOs())
                .buildVersion(request.getBuildVersion())
                .build();

        // Add test cases
        List<TestCase> cases = testCaseRepository.findAllById(request.getTestCaseIds());
        execution.setTotalCases(cases.size());
        execution.setNotExecuted(cases.size());

        List<TestExecutionResult> results = cases.stream().map(tc -> {
            TestExecutionResult result = new TestExecutionResult();
            result.setExecution(execution);
            result.setTestCase(tc);
            result.setStatus(TestExecutionResult.Status.NOT_EXECUTED);
            return result;
        }).collect(Collectors.toList());
        execution.setResults(results);

        return toResponse(executionRepository.save(execution));
    }

    @Transactional
    public TestExecutionResultResponse updateResult(Long executionId, Long resultId, UpdateResultRequest request) {
        TestExecution execution = findExecutionForUser(executionId);
        TestExecutionResult result = resultRepository.findById(resultId)
                .filter(r -> r.getExecution().getId().equals(executionId))
                .orElseThrow(() -> new ResourceNotFoundException("Result not found: " + resultId));

        TestExecutionResult.Status oldStatus = result.getStatus();
        result.setStatus(TestExecutionResult.Status.valueOf(request.getStatus()));
        result.setNotes(request.getNotes());
        result.setActualResult(request.getActualResult());
        result.setExecutionTimeSeconds(request.getExecutionTimeSeconds());
        result = resultRepository.save(result);

        // Recount stats
        updateExecutionStats(execution);

        return toResultResponse(result);
    }

    @Transactional
    public TestExecutionResponse completeExecution(Long executionId) {
        TestExecution execution = findExecutionForUser(executionId);
        execution.setStatus(TestExecution.Status.COMPLETED);
        execution.setCompletedAt(LocalDateTime.now());
        return toResponse(executionRepository.save(execution));
    }

    @Transactional(readOnly = true)
    public Page<TestExecutionResponse> getAll(int page, int size) {
        Long userId = getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by("startedAt").descending());
        return executionRepository.findByUserIdOrderByStartedAtDesc(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public TestExecutionResponse getById(Long id) {
        return toResponse(findExecutionForUser(id));
    }

    private void updateExecutionStats(TestExecution execution) {
        List<TestExecutionResult> results = resultRepository.findByExecutionId(execution.getId());
        int passed = 0, failed = 0, blocked = 0, notExec = 0;
        for (TestExecutionResult r : results) {
            switch (r.getStatus()) {
                case PASS -> passed++;
                case FAIL -> failed++;
                case BLOCKED -> blocked++;
                case NOT_EXECUTED -> notExec++;
            }
        }
        execution.setPassed(passed);
        execution.setFailed(failed);
        execution.setBlocked(blocked);
        execution.setNotExecuted(notExec);
        executionRepository.save(execution);
    }

    private TestExecution findExecutionForUser(Long id) {
        Long userId = getCurrentUserId();
        return executionRepository.findById(id)
                .filter(e -> e.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Execution not found: " + id));
    }

    private TestExecutionResponse toResponse(TestExecution e) {
        return TestExecutionResponse.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .environment(e.getEnvironment())
                .browser(e.getBrowser())
                .os(e.getOs())
                .buildVersion(e.getBuildVersion())
                .status(e.getStatus().name())
                .totalCases(e.getTotalCases())
                .passed(e.getPassed())
                .failed(e.getFailed())
                .blocked(e.getBlocked())
                .notExecuted(e.getNotExecuted())
                .startedAt(e.getStartedAt())
                .completedAt(e.getCompletedAt())
                .results(e.getResults().stream().map(this::toResultResponse).collect(Collectors.toList()))
                .build();
    }

    private TestExecutionResultResponse toResultResponse(TestExecutionResult r) {
        return TestExecutionResultResponse.builder()
                .id(r.getId())
                .testCaseId(r.getTestCase().getId())
                .testCaseIdDisplay(r.getTestCase().getTestCaseIdDisplay())
                .testCaseTitle(r.getTestCase().getTitle())
                .status(r.getStatus().name())
                .notes(r.getNotes())
                .actualResult(r.getActualResult())
                .executionTimeSeconds(r.getExecutionTimeSeconds())
                .executedAt(r.getExecutedAt())
                .build();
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
