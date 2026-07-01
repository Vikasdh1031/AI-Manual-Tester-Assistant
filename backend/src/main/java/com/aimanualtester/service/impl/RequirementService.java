package com.aimanualtester.service.impl;

import com.aimanualtester.dto.request.RequirementRequest;
import com.aimanualtester.dto.response.*;
import com.aimanualtester.entity.*;
import com.aimanualtester.exception.ResourceNotFoundException;
import com.aimanualtester.repository.*;
import com.aimanualtester.service.ai.AiService;
import com.aimanualtester.util.FileParserUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RequirementService {

    private final RequirementRepository requirementRepository;
    private final UserRepository userRepository;
    private final AiService aiService;
    private final FileParserUtil fileParserUtil;
    private final ObjectMapper objectMapper;

    @Value("${app.upload.dir:./uploads}")
    private String uploadDirectory;

    @Transactional
    public RequirementResponse createFromText(RequirementRequest request) {
        User user = getCurrentUser();
        Requirement req = Requirement.builder()
                .user(user)
                .title(request.getTitle())
                .rawContent(request.getContent())
                .contentType(Requirement.ContentType.TEXT)
                .status(Requirement.Status.PENDING)
                .build();
        req = requirementRepository.save(req);
        return analyzeAndSave(req);
    }

    @Transactional
    public RequirementResponse createFromFile(String title, MultipartFile file) throws IOException {
        User user = getCurrentUser();

        String content = fileParserUtil.extractText(file);
        String ext = getExtension(file.getOriginalFilename());
        Requirement.ContentType contentType = "pdf".equalsIgnoreCase(ext)
                ? Requirement.ContentType.PDF : Requirement.ContentType.DOCX;

        // Save file
        Path uploadPath = Paths.get(uploadDirectory, "requirements");
        Files.createDirectories(uploadPath);
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        file.transferTo(filePath);

        Requirement req = Requirement.builder()
                .user(user)
                .title(title)
                .rawContent(content)
                .contentType(contentType)
                .originalFilename(file.getOriginalFilename())
                .filePath(filePath.toString())
                .status(Requirement.Status.PENDING)
                .build();
        req = requirementRepository.save(req);
        return analyzeAndSave(req);
    }

    private RequirementResponse analyzeAndSave(Requirement req) {
        try {
            String prompt = buildAnalysisPrompt(req.getRawContent());
            String aiResponse = aiService.complete(getSystemPrompt(), prompt);
            List<ExtractedFeature> features = parseFeatures(aiResponse, req);
            req.getExtractedFeatures().clear();
            req.getExtractedFeatures().addAll(features);
            req.setStatus(Requirement.Status.ANALYZED);
        } catch (Exception e) {
            log.error("AI analysis failed for requirement {}: {}", req.getId(), e.getMessage());
            req.setStatus(Requirement.Status.FAILED);
        }
        req = requirementRepository.save(req);
        return toResponse(req);
    }

    private String getSystemPrompt() {
        return """
                You are an expert QA analyst. Analyze the given requirement and extract structured information.
                Respond ONLY with valid JSON in this exact format:
                {
                  "features": [{"title": "...", "description": "...", "priority": "HIGH|MEDIUM|LOW"}],
                  "businessRules": [{"title": "...", "description": "...", "priority": "HIGH|MEDIUM|LOW"}],
                  "validationPoints": [{"title": "...", "description": "...", "priority": "HIGH|MEDIUM|LOW"}],
                  "dependencies": [{"title": "...", "description": "...", "priority": "HIGH|MEDIUM|LOW"}],
                  "risks": [{"title": "...", "description": "...", "priority": "HIGH|MEDIUM|LOW"}],
                  "acceptanceCriteria": [{"title": "...", "description": "...", "priority": "HIGH|MEDIUM|LOW"}]
                }
                """;
    }

    private String buildAnalysisPrompt(String content) {
        return "Analyze this requirement and extract all features, business rules, validation points, dependencies, risks, and acceptance criteria:\n\n" + content;
    }

    private List<ExtractedFeature> parseFeatures(String json, Requirement req) {
        List<ExtractedFeature> features = new ArrayList<>();
        try {
            // Strip markdown code blocks if present
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            var node = objectMapper.readTree(json);

            Map<String, ExtractedFeature.FeatureType> typeMap = Map.of(
                    "features", ExtractedFeature.FeatureType.FEATURE,
                    "businessRules", ExtractedFeature.FeatureType.BUSINESS_RULE,
                    "validationPoints", ExtractedFeature.FeatureType.VALIDATION_POINT,
                    "dependencies", ExtractedFeature.FeatureType.DEPENDENCY,
                    "risks", ExtractedFeature.FeatureType.RISK,
                    "acceptanceCriteria", ExtractedFeature.FeatureType.ACCEPTANCE_CRITERIA
            );

            int order = 0;
            for (Map.Entry<String, ExtractedFeature.FeatureType> entry : typeMap.entrySet()) {
                var arr = node.path(entry.getKey());
                if (arr.isArray()) {
                    for (var item : arr) {
                        features.add(ExtractedFeature.builder()
                                .requirement(req)
                                .featureType(entry.getValue())
                                .title(item.path("title").asText("Untitled"))
                                .description(item.path("description").asText(""))
                                .priority(ExtractedFeature.Priority.valueOf(
                                        item.path("priority").asText("MEDIUM")))
                                .orderIndex(order++)
                                .build());
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to parse AI features response: {}", e.getMessage());
        }
        return features;
    }

    @Transactional(readOnly = true)
    public Page<RequirementResponse> getAll(int page, int size, String query) {
        Long userId = getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Requirement> requirements = (query != null && !query.isBlank())
                ? requirementRepository.searchByTitle(userId, query, pageable)
                : requirementRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return requirements.map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public RequirementResponse getById(Long id) {
        return toResponse(findByIdForCurrentUser(id));
    }

    @Transactional
    public void delete(Long id) {
        Requirement req = findByIdForCurrentUser(id);
        requirementRepository.delete(req);
    }

    private Requirement findByIdForCurrentUser(Long id) {
        Long userId = getCurrentUserId();
        return requirementRepository.findById(id)
                .filter(r -> r.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found: " + id));
    }

    private RequirementResponse toResponse(Requirement req) {
        return RequirementResponse.builder()
                .id(req.getId())
                .title(req.getTitle())
                .rawContent(req.getRawContent())
                .contentType(req.getContentType().name())
                .originalFilename(req.getOriginalFilename())
                .status(req.getStatus().name())
                .extractedFeatures(req.getExtractedFeatures().stream()
                        .map(f -> ExtractedFeatureResponse.builder()
                                .id(f.getId())
                                .featureType(f.getFeatureType().name())
                                .title(f.getTitle())
                                .description(f.getDescription())
                                .priority(f.getPriority().name())
                                .orderIndex(f.getOrderIndex())
                                .build())
                        .collect(Collectors.toList()))
                .createdAt(req.getCreatedAt())
                .updatedAt(req.getUpdatedAt())
                .build();
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Long getCurrentUserId() {
        return getCurrentUser().getId();
    }

    private String getExtension(String filename) {
        if (filename == null) return "";
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot + 1).toLowerCase() : "";
    }
}
