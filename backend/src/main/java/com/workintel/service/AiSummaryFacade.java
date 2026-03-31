package com.workintel.service;

import com.workintel.config.WorkIntelProperties;
import com.workintel.domain.entity.User;
import com.workintel.domain.entity.WorkLog;
import com.workintel.domain.enums.UserRole;
import com.workintel.exception.ForbiddenOperationException;
import com.workintel.exception.ResourceNotFoundException;
import com.workintel.repository.UserRepository;
import com.workintel.repository.WorkLogRepository;
import com.workintel.security.AppUserDetails;
import com.workintel.security.SecurityFacade;
import com.workintel.web.dto.ai.AiSummaryRequestDto;
import com.workintel.web.dto.ai.AiSummaryResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AiSummaryFacade {

    private final WorkLogRepository workLogRepository;
    private final UserRepository userRepository;
    private final OpenAiSummaryService openAiSummaryService;
    private final SecurityFacade securityFacade;
    private final WorkIntelProperties workIntelProperties;

    @Transactional(readOnly = true)
    public AiSummaryResponseDto teamSummary(AiSummaryRequestDto request) {
        AppUserDetails current = securityFacade.currentUser();
        if (current.getRole() != UserRole.ADMIN && current.getRole() != UserRole.MANAGER) {
            throw new ForbiddenOperationException("Only managers or admins can request team summaries");
        }
        List<WorkLog> logs =
                workLogRepository.findByActiveTrueAndLogDate(request.getDate());
        String text = openAiSummaryService.generateTeamSummary(logs, request.getDate());
        return AiSummaryResponseDto.builder()
                .summary(text)
                .generatedByAi(openAiConfigured())
                .build();
    }

    @Transactional(readOnly = true)
    public AiSummaryResponseDto employeeSummary(AiSummaryRequestDto request) {
        AppUserDetails current = securityFacade.currentUser();
        Long targetUserId;
        if (current.getRole() == UserRole.ADMIN || current.getRole() == UserRole.MANAGER) {
            targetUserId = request.getUserId();
            if (targetUserId == null) {
                throw new ForbiddenOperationException("userId is required for this operation");
            }
        } else {
            targetUserId = current.getId();
        }
        if (current.getRole() == UserRole.EMPLOYEE && !targetUserId.equals(current.getId())) {
            throw new ForbiddenOperationException("You can only summarize your own logs");
        }
        User user =
                userRepository
                        .findById(targetUserId)
                        .filter(User::getActive)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        List<WorkLog> logs =
                workLogRepository.findByActiveTrueAndUserAndLogDateBetween(
                        user, request.getDate(), request.getDate());
        String text =
                openAiSummaryService.generateEmployeeSummary(
                        logs, user.getName(), request.getDate());
        return AiSummaryResponseDto.builder()
                .summary(text)
                .generatedByAi(openAiConfigured())
                .build();
    }

    private boolean openAiConfigured() {
        String k = workIntelProperties.getOpenAi().getApiKey();
        return k != null && !k.isBlank();
    }
}
