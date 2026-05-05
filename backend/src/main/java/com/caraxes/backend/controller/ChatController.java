package com.caraxes.backend.controller;

import com.caraxes.backend.dto.ChatRequest;
import com.caraxes.backend.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<?> chat(@RequestBody ChatRequest req) {
        if (req.getMessage() == null || req.getMessage().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message is required"));
        }

        String reply = chatService.chat(req.getMessage(), req.getHistory());
        return ResponseEntity.ok(Map.of("reply", reply));
    }
}
