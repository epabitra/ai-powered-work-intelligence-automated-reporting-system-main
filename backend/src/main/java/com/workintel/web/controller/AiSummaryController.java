package com.workintel.web.controller;

import com.workintel.service.AiSummaryFacade;
import com.workintel.web.dto.ai.AiSummaryRequestDto;
import com.workintel.web.dto.ai.AiSummaryResponseDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static com.workintel.common.constants.ApiConstants.AI;

@RestController
@RequestMapping(AI + "/summaries")
@RequiredArgsConstructor
public class AiSummaryController {

    private final AiSummaryFacade aiSummaryFacade;

    @PostMapping("/team")
    public ResponseEntity<AiSummaryResponseDto> team(@Valid @RequestBody AiSummaryRequestDto request) {
        return ResponseEntity.ok(aiSummaryFacade.teamSummary(request));
    }

    @PostMapping("/employee")
    public ResponseEntity<AiSummaryResponseDto> employee(@Valid @RequestBody AiSummaryRequestDto request) {
        return ResponseEntity.ok(aiSummaryFacade.employeeSummary(request));
    }
}
