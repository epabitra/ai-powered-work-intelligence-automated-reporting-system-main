package com.workintel.service;

import com.workintel.domain.entity.User;
import com.workintel.domain.entity.WorkLog;
import com.workintel.domain.enums.UserRole;
import com.workintel.exception.ForbiddenOperationException;
import com.workintel.exception.ResourceNotFoundException;
import com.workintel.repository.UserRepository;
import com.workintel.repository.WorkLogRepository;
import com.workintel.security.AppUserDetails;
import com.workintel.security.SecurityFacade;
import com.workintel.web.dto.worklog.WorkLogRequestDto;
import com.workintel.web.dto.worklog.WorkLogResponseDto;
import com.workintel.web.mapper.WorkLogMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class WorkLogService {

    private final WorkLogRepository workLogRepository;
    private final UserRepository userRepository;
    private final WorkLogMapper workLogMapper;
    private final SecurityFacade securityFacade;

    @Transactional(readOnly = true)
    public Page<WorkLogResponseDto> search(Long userId, LocalDate from, LocalDate to, Pageable pageable) {
        AppUserDetails current = securityFacade.currentUser();
        Long effectiveUserId = resolveScopeUserId(userId, current);
        return workLogRepository
                .search(effectiveUserId, from, to, pageable)
                .map(workLogMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public WorkLogResponseDto getById(Long id) {
        WorkLog log = getOwnedOrPrivileged(id);
        return workLogMapper.toResponse(log);
    }

    @Transactional
    public WorkLogResponseDto create(WorkLogRequestDto dto) {
        AppUserDetails current = securityFacade.currentUser();
        User owner =
                userRepository
                        .findById(current.getId())
                        .filter(User::getActive)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        WorkLog entity = workLogMapper.toEntity(dto);
        entity.setUser(owner);
        entity.setCreatedBy(current.getEmail());
        entity.setUpdatedBy(current.getEmail());
        entity.setActive(true);
        return workLogMapper.toResponse(workLogRepository.save(entity));
    }

    @Transactional
    public WorkLogResponseDto update(Long id, WorkLogRequestDto dto) {
        WorkLog existing = getOwnedOrPrivileged(id);
        AppUserDetails current = securityFacade.currentUser();
        workLogMapper.updateEntity(dto, existing);
        existing.setUpdatedBy(current.getEmail());
        return workLogMapper.toResponse(workLogRepository.save(existing));
    }

    @Transactional
    public void softDelete(Long id) {
        WorkLog existing = getOwnedOrPrivileged(id);
        AppUserDetails current = securityFacade.currentUser();
        existing.setActive(false);
        existing.setUpdatedBy(current.getEmail());
        workLogRepository.save(existing);
    }

    private WorkLog getOwnedOrPrivileged(Long id) {
        WorkLog log =
                workLogRepository
                        .findById(id)
                        .filter(WorkLog::getActive)
                        .orElseThrow(() -> new ResourceNotFoundException("Work log not found"));
        AppUserDetails current = securityFacade.currentUser();
        if (current.getRole() == UserRole.ADMIN || current.getRole() == UserRole.MANAGER) {
            return log;
        }
        if (!log.getUser().getId().equals(current.getId())) {
            throw new ForbiddenOperationException("You cannot access this work log");
        }
        return log;
    }

    private Long resolveScopeUserId(Long requestedUserId, AppUserDetails current) {
        if (current.getRole() == UserRole.ADMIN || current.getRole() == UserRole.MANAGER) {
            return requestedUserId;
        }
        if (requestedUserId != null && !requestedUserId.equals(current.getId())) {
            throw new ForbiddenOperationException("You can only view your own logs");
        }
        return current.getId();
    }
}
