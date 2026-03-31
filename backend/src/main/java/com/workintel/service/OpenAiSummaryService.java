package com.workintel.service;

import com.workintel.config.WorkIntelProperties;
import com.workintel.domain.entity.WorkLog;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class OpenAiSummaryService {

    private static final String TEAM_SYSTEM =
            """
            You are an engineering manager assistant. Given structured work logs for one day, produce:
            1) Key achievements (bullet list)
            2) Delays and blockers (bullet list, or state none)
            3) Overall summary (short paragraph)
            Use clear markdown with headings: ## Key achievements, ## Delays/blockers, ## Overall summary.
            Be factual and concise.
            """;

    private static final String EMPLOYEE_SYSTEM =
            """
            You are an engineering manager assistant. Given one employee's work logs for a day, produce:
            1) Key achievements
            2) Delays/blockers
            3) Overall summary
            Use markdown headings: ## Key achievements, ## Delays/blockers, ## Overall summary.
            """;

    private final WorkIntelProperties properties;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final FallbackSummaryService fallbackSummaryService;

    public String generateTeamSummary(List<WorkLog> logs, LocalDate date) {
        String structured = WorkLogFormatter.toStructuredInput(logs);
        String userPrompt =
                "Report date: "
                        + date
                        + "\n\nStructured work data:\n"
                        + structured;
        return invokeOrFallback(
                TEAM_SYSTEM,
                userPrompt,
                () -> fallbackSummaryService.buildTeamSummary(logs, date));
    }

    public String generateEmployeeSummary(
            List<WorkLog> logs, String employeeName, LocalDate date) {
        if (logs.isEmpty()) {
            return "No work logs for " + employeeName + " on " + date + ".";
        }
        String structured = WorkLogFormatter.toStructuredInput(logs);
        String userPrompt =
                "Employee: "
                        + employeeName
                        + "\nDate: "
                        + date
                        + "\n\n"
                        + structured;
        return invokeOrFallback(
                EMPLOYEE_SYSTEM,
                userPrompt,
                () -> "## Key achievements\n- See raw logs below\n\n## Delays/blockers\n- None noted\n\n## Overall summary\n"
                        + structured);
    }

    private String invokeOrFallback(String system, String user, java.util.function.Supplier<String> fallback) {
        String apiKey = properties.getOpenAi().getApiKey();
        if (apiKey == null || apiKey.isBlank()) {
            return fallback.get();
        }
        try {
            return callOpenAi(system, user);
        } catch (Exception e) {
            log.warn("OpenAI call failed, using fallback summary: {}", e.getMessage());
            return fallback.get();
        }
    }

    private String callOpenAi(String system, String user) throws Exception {
        String base = properties.getOpenAi().getBaseUrl().replaceAll("/$", "");
        String url = base + "/v1/chat/completions";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(properties.getOpenAi().getApiKey());

        Map<String, Object> body = new HashMap<>();
        body.put("model", properties.getOpenAi().getModel());
        body.put(
                "messages",
                List.of(
                        Map.of("role", "system", "content", system),
                        Map.of("role", "user", "content", user)));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
        JsonNode root = objectMapper.readTree(response.getBody());
        return root.path("choices")
                .path(0)
                .path("message")
                .path("content")
                .asText();
    }
}
