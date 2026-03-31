package com.workintel.service;

import com.workintel.domain.enums.UserRole;
import com.workintel.repository.WorkLogRepository;
import com.workintel.security.AppUserDetails;
import com.workintel.security.SecurityFacade;
import com.workintel.web.dto.dashboard.DashboardStatsDto;
import com.workintel.web.dto.dashboard.ProductivityTrendPointDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.workintel.domain.enums.WorkLogStatus;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final int DEFAULT_TREND_DAYS = 14;

    private final WorkLogRepository workLogRepository;
    private final SecurityFacade securityFacade;

    @Transactional(readOnly = true)
    public DashboardStatsDto stats(LocalDate from, LocalDate to) {
        AppUserDetails current = securityFacade.currentUser();
        LocalDate end = to != null ? to : LocalDate.now();
        LocalDate start = from != null ? from : end.minusDays(DEFAULT_TREND_DAYS - 1L);

        Long scopedUserId =
                (current.getRole() == UserRole.ADMIN || current.getRole() == UserRole.MANAGER)
                        ? null
                        : current.getId();

        BigDecimal totalHours =
                workLogRepository.sumHoursInRange(start, end, scopedUserId);

        long done =
                workLogRepository.countByStatusAndRange(
                        WorkLogStatus.DONE, start, end, scopedUserId);
        long inProgress =
                workLogRepository.countByStatusAndRange(
                        WorkLogStatus.IN_PROGRESS, start, end, scopedUserId);
        long blocked =
                workLogRepository.countByStatusAndRange(
                        WorkLogStatus.BLOCKED, start, end, scopedUserId);

        List<ProductivityTrendPointDto> trend = buildTrend(start, end, scopedUserId);

        return DashboardStatsDto.builder()
                .totalHours(totalHours)
                .tasksCompleted(done)
                .tasksInProgress(inProgress)
                .tasksBlocked(blocked)
                .productivityTrend(trend)
                .build();
    }

    private List<ProductivityTrendPointDto> buildTrend(
            LocalDate start, LocalDate end, Long scopedUserId) {
        List<Object[]> rows =
                scopedUserId == null
                        ? workLogRepository.aggregateHoursByDayAll(start, end)
                        : workLogRepository.aggregateHoursByDayForUser(scopedUserId, start, end);
        Map<LocalDate, BigDecimal> byDay =
                rows.stream()
                        .collect(
                                Collectors.toMap(
                                        r -> (LocalDate) r[0],
                                        r -> (BigDecimal) r[1],
                                        BigDecimal::add));

        List<ProductivityTrendPointDto> points = new ArrayList<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            BigDecimal hours = byDay.getOrDefault(d, BigDecimal.ZERO);
            points.add(
                    ProductivityTrendPointDto.builder().date(d).hours(hours).build());
        }
        return points;
    }
}
