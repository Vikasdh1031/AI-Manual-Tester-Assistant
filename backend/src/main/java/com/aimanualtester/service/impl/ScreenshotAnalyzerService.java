package com.aimanualtester.service.impl;

import com.aimanualtester.dto.response.ScreenshotAnalysisResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.genai.Client;
import com.google.genai.types.Content;
import com.google.genai.types.GenerateContentConfig;
import com.google.genai.types.GenerateContentResponse;
import com.google.genai.types.Part;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ScreenshotAnalyzerService {

    @Value("${app.gemini.api.key}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-2.0-flash}")
    private String modelName;

    private final ObjectMapper objectMapper;

    public ScreenshotAnalysisResponse analyze(MultipartFile screenshot, String context) {
        try {
            byte[] imageBytes = screenshot.getBytes();
            String mimeType = screenshot.getContentType() != null ? screenshot.getContentType() : "image/png";

            String prompt = buildAnalysisPrompt(context);
            String aiResponse = callVisionApi(imageBytes, mimeType, prompt);

            return parseAnalysisResponse(aiResponse);
        } catch (Exception e) {
            log.error("Screenshot analysis failed: {}", e.getMessage());
            return ScreenshotAnalysisResponse.builder()
                    .issues(List.of())
                    .bugDraft(ScreenshotAnalysisResponse.BugDraft.builder()
                            .title("Screenshot Analysis Failed")
                            .description("Could not analyze the screenshot: " + e.getMessage())
                            .build())
                    .summary("Analysis failed")
                    .build();
        }
    }

    private String callVisionApi(byte[] imageBytes, String mimeType, String prompt) throws Exception {
        Client client = Client.builder()
                .apiKey(apiKey)
                .build();

        Content content = Content.fromParts(
                Part.fromText(prompt),
                Part.fromBytes(imageBytes, mimeType)
        );

        GenerateContentConfig config = GenerateContentConfig.builder()
                .maxOutputTokens(2000)
                .build();

        GenerateContentResponse response = client.models.generateContent(
                modelName,
                content,
                config
        );

        String text = response.text();
        if (text == null) {
            throw new IllegalStateException("Empty response from Gemini Vision API");
        }
        return text;
    }

    private String buildAnalysisPrompt(String context) {
        String basePrompt = """
                Analyze this UI screenshot for quality assurance purposes. Identify:
                1. UI/UX issues (layout problems, alignment issues, overlapping elements)
                2. Accessibility issues (color contrast, missing labels, small touch targets)
                3. Visual bugs (broken images, missing icons, truncated text)
                4. Potential hidden or non-functional elements
                5. Any other quality issues visible in the screenshot
                
                Respond ONLY with valid JSON:
                {
                  "summary": "Brief overall assessment",
                  "issues": [
                    {
                      "type": "LAYOUT|ACCESSIBILITY|VISUAL|FUNCTIONAL|USABILITY",
                      "title": "Issue title",
                      "description": "Detailed description",
                      "severity": "CRITICAL|MAJOR|MINOR|TRIVIAL",
                      "location": "Where in the screenshot"
                    }
                  ],
                  "bugDraft": {
                    "title": "Main bug title if critical issue found",
                    "description": "Bug description",
                    "stepsToReproduce": "Steps to reproduce",
                    "expectedBehavior": "Expected",
                    "actualBehavior": "Actual",
                    "severity": "BLOCKER|CRITICAL|MAJOR|MINOR|TRIVIAL",
                    "priority": "CRITICAL|HIGH|MEDIUM|LOW"
                  }
                }
                """;

        if (context != null && !context.isBlank()) {
            return "Context: " + context + "\n\n" + basePrompt;
        }
        return basePrompt;
    }

    private ScreenshotAnalysisResponse parseAnalysisResponse(String json) {
        try {
            json = json.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            var node = objectMapper.readTree(json);

            List<ScreenshotAnalysisResponse.Issue> issues = new ArrayList<>();
            node.path("issues").forEach(issueNode ->
                    issues.add(ScreenshotAnalysisResponse.Issue.builder()
                            .type(issueNode.path("type").asText())
                            .title(issueNode.path("title").asText())
                            .description(issueNode.path("description").asText())
                            .severity(issueNode.path("severity").asText("MINOR"))
                            .location(issueNode.path("location").asText(""))
                            .build())
            );

            var bugDraftNode = node.path("bugDraft");
            ScreenshotAnalysisResponse.BugDraft bugDraft = ScreenshotAnalysisResponse.BugDraft.builder()
                    .title(bugDraftNode.path("title").asText(""))
                    .description(bugDraftNode.path("description").asText(""))
                    .stepsToReproduce(bugDraftNode.path("stepsToReproduce").asText(""))
                    .expectedBehavior(bugDraftNode.path("expectedBehavior").asText(""))
                    .actualBehavior(bugDraftNode.path("actualBehavior").asText(""))
                    .severity(bugDraftNode.path("severity").asText("MAJOR"))
                    .priority(bugDraftNode.path("priority").asText("HIGH"))
                    .build();

            return ScreenshotAnalysisResponse.builder()
                    .summary(node.path("summary").asText(""))
                    .issues(issues)
                    .bugDraft(bugDraft)
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse screenshot analysis: {}", e.getMessage());
            return ScreenshotAnalysisResponse.builder()
                    .summary("Analysis complete but response parsing failed")
                    .issues(List.of())
                    .bugDraft(ScreenshotAnalysisResponse.BugDraft.builder()
                            .title("UI Issue Detected")
                            .description(json)
                            .build())
                    .build();
        }
    }
}