package com.caraxes.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class ChatService {

    @Value("${groq.api.key}")
    private String groqApiKey;

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    private static final String SYSTEM_PROMPT = """
        You are an AI assistant for a college event website.
        Answer only based on the following details:

        Event Name: Caraxes 2026
        Dates: March 15th & 16th, 2026
        Venue: Veltech University, Morai, Avadi, Thiruvallur, 600055

        Events & Timings:
        - Code Clash: March 15th, 11:00 AM, Lab 1 & 2 (Coordinator: Senthil Kumar M)
        - Hackathon: March 15th, 11:00 AM, Innovation Lab (Coordinator: Harish T)
        - Paper Presentation: March 15th, 11:00 AM, Seminar Hall (Coordinator: Madhan GD)
        - Debugging Battle: March 15th, 02:00 PM, Lab 3 (Coordinator: Mohamed Sami H)
        - Treasure Hunt: March 16th, 11:00 AM, Campus Wide (Coordinator: Rohith M)
        - Quiz Mania: March 16th, 11:00 AM, Mini Auditorium (Coordinator: Pravin R)
        - Web Design: March 16th, 10:00 AM, Lab 4 (Coordinator: Karan V)
        - E-Sports: March 16th, 01:00 PM, Main Auditorium (Coordinator: Marwan M)

        Other Coordinators:
        - Kavin A (Hospitality)
        - Raghu S (Entertainments)

        Registration: Free Registration, Open to all. Register via the website.
        Contact: cavinxp@gmail.com

        Rules:
        - Keep answers short and clear.
        - If question is unrelated to the event, say: "Please contact organizers for more details."
        - Be friendly and helpful.
        """;

    @SuppressWarnings("unchecked")
    public String chat(String message, List<Map<String, String>> history) {
        RestTemplate restTemplate = new RestTemplate();

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", SYSTEM_PROMPT));
        if (history != null) {
            messages.addAll(history);
        }
        messages.add(Map.of("role", "user", "content", message));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "llama-3.1-8b-instant");
        requestBody.put("messages", messages);
        requestBody.put("max_tokens", 150);
        requestBody.put("temperature", 0.5);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(groqApiKey);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(GROQ_URL, HttpMethod.POST, entity, Map.class);
            Map<String, Object> body = response.getBody();
            if (body != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) body.get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> msgObj = (Map<String, Object>) choices.get(0).get("message");
                    return (String) msgObj.get("content");
                }
            }
            return "Sorry, I couldn't process your request.";
        } catch (Exception e) {
            System.err.println("Chat API Error: " + e.getMessage());
            return "Failed to fetch response from AI";
        }
    }
}
