package com.aimanualtester.service.ai;

import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiAiService implements AiService {

    @Value("${app.gemini.api.key}")
    private String apiKey;

    @Value("${app.gemini.model}")
    private String model;

    private Client client;

    @PostConstruct
    public void init() {
        client = Client.builder()
                .apiKey(apiKey)
                .build();
    }

    @Override
    public String complete(String systemPrompt, String userMessage) {
        String prompt = systemPrompt + "\n\n" + userMessage;

        try {
            GenerateContentResponse response =
                    client.models.generateContent(model, prompt, null);

            return response.text();

        } catch (Exception e) {
            log.error("Gemini API Error", e);
            throw new RuntimeException("Gemini API Error : " + e.getMessage());
        }
    }

    @Override
    public String chat(String systemPrompt, List<Map<String, String>> messages) {

        StringBuilder prompt = new StringBuilder(systemPrompt);

        for (Map<String, String> msg : messages) {
            prompt.append("\n")
                    .append(msg.get("role"))
                    .append(": ")
                    .append(msg.get("content"));
        }

        try {

            GenerateContentResponse response =
                    client.models.generateContent(model, prompt.toString(), null);

            return response.text();

        } catch (Exception e) {
            log.error("Gemini Chat Error", e);
            throw new RuntimeException("Gemini Chat Error : " + e.getMessage());
        }
    }
}