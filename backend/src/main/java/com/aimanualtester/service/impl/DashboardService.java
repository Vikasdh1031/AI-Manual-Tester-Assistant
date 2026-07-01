package com.aimanualtester.service.impl;

import com.aimanualtester.dto.response.DashboardResponse;
import com.aimanualtester.entity.User;
import com.aimanualtester.exception.ResourceNotFoundException;
import com.aimanualtester.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final RequirementRepository requirementRepository;
    private final TestCaseRepository testCaseRepository;
    private final TestExecutionRepository testExecutionRepository;
    private final BugReportRepository bugReportRepository;
    private final TestCaseService testCaseService;
    private final BugReportService bugReportService;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        User user = getCurrentUser();
        Long userId = user.getId();

        long totalReqs = requirementRepository.countByUserId(userId);
        long totalTestCases = testCaseRepository.countByUserId(userId);
        long totalExecutions = testExecutionRepository.countByUserId(userId);
        long totalBugs = bugReportRepository.countByUserId(userId);
        long openBugs = bugReportRepository.countByUserIdAndStatus(userId, com.aimanualtester.entity.BugReport.Status.OPEN);
        Long totalPassed = testExecutionRepository.sumPassedByUserId(userId);
        Long totalFailed = testExecutionRepository.sumFailedByUserId(userId);

        var recentExecutions = testExecutionRepository.findTop5ByUserIdOrderByStartedAtDesc(userId).stream()
                .map(te -> DashboardResponse.RecentExecution.builder()
                        .id(te.getId())
                        .title(te.getTitle())
                        .status(te.getStatus().name())
                        .passed(te.getPassed())
                        .failed(te.getFailed())
                        .totalCases(te.getTotalCases())
                        .startedAt(te.getStartedAt())
                        .build())
                .toList();

        var recentBugs = bugReportRepository.findTop5ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(b -> DashboardResponse.RecentBug.builder()
                        .id(b.getId())
                        .bugIdDisplay(b.getBugIdDisplay())
                        .title(b.getTitle())
                        .severity(b.getSeverity().name())
                        .status(b.getStatus().name())
                        .createdAt(b.getCreatedAt())
                        .build())
                .toList();

        return DashboardResponse.builder()
                .totalRequirements(totalReqs)
                .totalTestCases(totalTestCases)
                .totalExecutions(totalExecutions)
                .totalBugs(totalBugs)
                .openBugs(openBugs)
                .totalPassed(totalPassed != null ? totalPassed : 0)
                .totalFailed(totalFailed != null ? totalFailed : 0)
                .recentExecutions(recentExecutions)
                .recentBugs(recentBugs)
                .build();
    }

    private User getCurrentUser() {
        return userRepository.findByUsername(
                SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
