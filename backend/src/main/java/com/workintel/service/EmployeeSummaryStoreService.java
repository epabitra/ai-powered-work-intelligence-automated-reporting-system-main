package com.workintel.service;

import com.workintel.domain.entity.EmployeeSummaryStore;
import com.workintel.domain.entity.User;
import com.workintel.domain.enums.UserRole;
import com.workintel.exception.ForbiddenOperationException;
import com.workintel.exception.ResourceNotFoundException;
import com.workintel.repository.EmployeeSummaryStoreRepository;
import com.workintel.repository.UserRepository;
import com.workintel.security.AppUserDetails;
import com.workintel.security.SecurityFacade;
import com.workintel.web.dto.report.EmployeeSummaryResponseDto;
import com.workintel.web.dto.report.EmployeeSummaryUpsertRequestDto;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmployeeSummaryStoreService {

    private final EmployeeSummaryStoreRepository repository;
    private final UserRepository userRepository;
    private final SecurityFacade securityFacade;

    @Transactional(readOnly = true)
    public Page<EmployeeSummaryResponseDto> list(Pageable pageable) {
        AppUserDetails cur = securityFacade.currentUser();
        Page<EmployeeSummaryStore> page;
        if (cur.getRole() == UserRole.EMPLOYEE) {
            page = repository.findByUser_IdAndActiveTrueOrderBySummaryDateDesc(cur.getId(), pageable);
        } else {
            page = repository.findByActiveTrueOrderBySummaryDateDesc(pageable);
        }
        return page.map(this::toDto);
    }

    @Transactional
    public EmployeeSummaryResponseDto upsert(EmployeeSummaryUpsertRequestDto dto) {
        AppUserDetails cur = securityFacade.currentUser();
        Long targetUserId;
        if (cur.getRole() == UserRole.EMPLOYEE) {
            if (dto.getUserId() != null && !dto.getUserId().equals(cur.getId())) {
                throw new ForbiddenOperationException("You can only save summaries for yourself");
            }
            targetUserId = cur.getId();
        } else {
            if (dto.getUserId() == null) {
                throw new ForbiddenOperationException("userId is required when saving an employee summary");
            }
            targetUserId = dto.getUserId();
        }
        User user =
                userRepository
                        .findById(targetUserId)
                        .filter(User::getActive)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String actor = cur.getEmail();
        EmployeeSummaryStore row =
                repository
                        .findByUser_IdAndSummaryDateAndActiveTrue(user.getId(), dto.getSummaryDate())
                        .map(
                                existing -> {
                                    existing.setSummaryText(dto.getSummaryText());
                                    existing.setUpdatedBy(actor);
                                    return repository.save(existing);
                                })
                        .orElseGet(
                                () -> {
                                    EmployeeSummaryStore e = new EmployeeSummaryStore();
                                    e.setUser(user);
                                    e.setSummaryDate(dto.getSummaryDate());
                                    e.setSummaryText(dto.getSummaryText());
                                    e.setCreatedBy(actor);
                                    e.setUpdatedBy(actor);
                                    e.setActive(true);
                                    return repository.save(e);
                                });
        return toDto(row);
    }

    private EmployeeSummaryResponseDto toDto(EmployeeSummaryStore e) {
        return EmployeeSummaryResponseDto.builder()
                .id(e.getId())
                .uuid(e.getUuid())
                .summaryDate(e.getSummaryDate())
                .summaryText(e.getSummaryText())
                .userId(e.getUser().getId())
                .userName(e.getUser().getName())
                .build();
    }
}
