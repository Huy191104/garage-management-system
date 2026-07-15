package com.garage.management.controller;

import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.ChatRequest;
import com.garage.management.dto.ChatResponse;
import com.garage.management.service.AiChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/chat")
@RequiredArgsConstructor
public class AiChatController {

    private final AiChatService aiChatService;

    @PostMapping
    public ApiResponse<ChatResponse> chat(@RequestBody ChatRequest request) {
        return ApiResponse.<ChatResponse>builder()
                .success(true)
                .message("Phản hồi chatbot thành công")
                .data(aiChatService.getReply(request))
                .build();
    }
}
